import { androidTts, isAndroidTTS } from "./androidTts";
import { sfxQuietIn, trackSpeech } from "./sfx";

// Korean speechSynthesis voice discovery — module-level singleton so any
// number of AudioButtons share one voiceschanged listener. "no-voice" is a
// designed state (common on Linux without speech-dispatcher voices), not an
// error.

export type TTSStatus = "loading" | "ready" | "no-voice" | "unsupported";

export interface TTSSnapshot {
  status: TTSStatus;
  voice: SpeechSynthesisVoice | null;
  voiceName?: string | null;
  error?: string;
}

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
  const ko = voices.filter((v) => v.lang.toLowerCase().startsWith("ko"));
  const best = ko.find((v) => v.localService) ?? ko[0] ?? null;
  update({ status: best ? "ready" : "no-voice", voice: best });
}

let androidSpeechRequest = 0;
let androidRefresh: Promise<boolean> | null = null;
function refreshAndroid(): Promise<boolean> {
  if (androidRefresh) return androidRefresh;
  androidRefresh = androidTts.status().then((result) => {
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
      try { const spoken = androidTts.speak(text, rate); trackSpeech(spoken); await spoken; }
      catch {
        if (request !== androidSpeechRequest) return;
        await refreshAndroid();
        if (request !== androidSpeechRequest) return;
        update({ ...snapshot, error: "Korean speech failed. Check Android text-to-speech voice data, then try again." });
      }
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
