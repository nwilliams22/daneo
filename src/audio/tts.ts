import { androidTts, isAndroidTTS } from "./androidTts";
import { sfxQuietIn, trackSpeech } from "./sfx";
import { useSettings } from "../state/settings";

// Korean speechSynthesis voice discovery — module-level singleton so any
// number of AudioButtons share one voiceschanged listener. "no-voice" is a
// designed state (common on Linux without speech-dispatcher voices), not an
// error.

export type TTSStatus = "loading" | "ready" | "no-voice" | "unsupported";

/** One installed Korean voice the learner can pick in Settings (BAD-843). */
export interface KoreanVoice {
  name: string;
  /** Needs a connection (Android network voices; remote browser voices). */
  network: boolean;
}

export interface TTSSnapshot {
  status: TTSStatus;
  voice: SpeechSynthesisVoice | null;
  voiceName?: string | null;
  /** Every installed Korean voice, best first. */
  voices?: KoreanVoice[];
  error?: string;
}

const preferredVoice = () => useSettings.getState().koreanVoice ?? null;

/** A learner who taps play again on the same word hears it slower (BAD-843):
 *  short words such as 일 are over before the final consonant registers. */
export const SLOW_FACTOR = 0.65;
export const slowRate = (rate: number) => Math.max(0.4, rate * SLOW_FACTOR);

let snapshot: TTSSnapshot = {
  status:
    isAndroidTTS() || (typeof window !== "undefined" && "speechSynthesis" in window)
      ? "loading"
      : "unsupported",
  voice: null,
};

const listeners = new Set<() => void>();
let initialized = false;

function update(next: TTSSnapshot) {
  snapshot = next;
  listeners.forEach((l) => l());
}

function pickVoice() {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return; // not populated yet — wait for voiceschanged
  const ko = voices.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("ko"));
  // Offline voices first; a picked voice that has gone falls back to the best.
  const ranked = [...ko.filter((v) => v.localService), ...ko.filter((v) => !v.localService)];
  const best = ranked.find((v) => v.name === preferredVoice()) ?? ranked[0] ?? null;
  update({
    status: best ? "ready" : "no-voice",
    voice: best,
    voices: ranked.map((v) => ({ name: v.name, network: !v.localService })),
  });
}

let androidSpeechRequest = 0;
let androidRefresh: Promise<boolean> | null = null;
function refreshAndroid(): Promise<boolean> {
  if (androidRefresh) return androidRefresh;
  androidRefresh = androidTts.status(preferredVoice()).then((result) => {
    update({ ...result, voice: null });
    return result.status === "ready";
  }).catch(() => {
    // An init failure is not evidence that Korean voice data is missing.
    update({ status: "unsupported", voice: null, error: "Android speech is unavailable. Tap to retry or check text-to-speech settings." });
    return false;
  }).finally(() => { androidRefresh = null; });
  return androidRefresh;
}

function init() {
  if (initialized || snapshot.status === "unsupported") return;
  initialized = true;
  // A new pick in Settings takes effect at once, and the Test button uses it.
  useSettings.subscribe((s, prev) => {
    if (s.koreanVoice === prev.koreanVoice) return;
    if (isAndroidTTS()) void refreshAndroid(); else pickVoice();
  });
  if (isAndroidTTS()) {
    void refreshAndroid();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") void refreshAndroid();
    });
    return;
  }
  pickVoice();
  window.speechSynthesis.addEventListener("voiceschanged", pickVoice);
  // Chromium may never fire voiceschanged when the voice list is empty
  window.setTimeout(() => {
    if (snapshot.status === "loading")
      update({ status: "no-voice", voice: null });
  }, 2000);
}

export const ttsStore = {
  subscribe(listener: () => void) {
    init();
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): TTSSnapshot {
    return snapshot;
  },
};

let browserSpeechRequest = 0;
/** Speech asked for while an answer sound plays starts when it ends (BAD-630),
 *  so the two never overlap and the word is heard clearly. */
const afterSfx = () => new Promise<void>((resolve) => {
  const wait = sfxQuietIn();
  if (wait > 0) setTimeout(resolve, wait + 60); else resolve();
});

export function speakKorean(text: string, rate: number) {
  if (isAndroidTTS()) {
    const request = ++androidSpeechRequest;
    void Promise.all([refreshAndroid(), afterSfx()]).then(async ([ready]) => {
      if (!ready || request !== androidSpeechRequest) return;
      const voice = preferredVoice();
      try { const spoken = androidTts.speak(text, rate, voice); trackSpeech(spoken); await spoken; return; }
      catch { /* fall through */ }
      // The picked voice failed (a network voice offline, say): fall back to
      // the best installed voice rather than staying silent.
      if (voice && request === androidSpeechRequest) {
        try { const spoken = androidTts.speak(text, rate, null); trackSpeech(spoken); await spoken; return; }
        catch { /* reported below */ }
      }
      if (request !== androidSpeechRequest) return;
      await refreshAndroid();
      if (request !== androidSpeechRequest) return;
      update({ ...snapshot, error: "Korean speech failed. Check Android text-to-speech voice data, then try again." });
    });
    return;
  }
  const { voice } = snapshot;
  if (!voice) return;
  const request = ++browserSpeechRequest;
  const say = () => {
    if (request !== browserSpeechRequest) return;
    // cancel() first — Chromium's queue stalls without it
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = "ko-KR";
    u.rate = rate;
    trackSpeech(new Promise<void>((resolve) => { u.onend = () => resolve(); u.onerror = () => resolve(); }));
    window.speechSynthesis.speak(u);
  };
  const wait = sfxQuietIn();
  if (wait > 0) setTimeout(say, wait + 60); else say();
}

export function stopSpeaking() {
  if (isAndroidTTS()) { androidSpeechRequest++; void androidTts.stop().catch(() => {}); return; }
  if (snapshot.status === "unsupported") return;
  browserSpeechRequest++;
  window.speechSynthesis.cancel();
}
