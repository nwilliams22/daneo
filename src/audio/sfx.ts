import { useSettings } from "../state/settings";
import { invoke } from "@tauri-apps/api/core";
import { isAndroidTTS } from "./androidTts";

/** Answer and lesson sounds (BAD-630). The assets are synthesised by
 *  scripts/synth-sfx.py (CC0, see public/sfx/README.md).
 *
 *  Played through Web Audio, which on Android is the media stream, so the
 *  phone's media volume applies. Korean speech is never drowned out:
 *  - a sound waits for a word that is being spoken to finish (capped), and
 *  - speech asked for while a sound plays starts when the sound ends
 *    (tts.ts asks `sfxQuietIn()`).
 *
 *  Agents cannot hear, so every playback is logged: `[DaneoSFX] start` when a
 *  buffer source actually starts and `[DaneoSFX] ended` from its `onended`
 *  event, each with the asset id and decoded duration. The same events are
 *  kept in `window.__daneoSfxLog` for CDP checks. */
export type SfxId = "correct" | "incorrect" | "complete" | "streak";
export const SFX_IDS: SfxId[] = ["correct", "incorrect", "complete", "streak"];

type LogEntry = { event: "start" | "ended" | "skipped" | "error"; id: SfxId; durationMs?: number; at: number; reason?: string };
declare global { interface Window { __daneoSfxLog?: LogEntry[] } }

let context: AudioContext | null = null;
const buffers = new Map<SfxId, Promise<AudioBuffer | null>>();
let quietAt = 0;
let speech: Promise<unknown> | null = null;

function log(entry: Omit<LogEntry, "at">) {
  const row = { ...entry, at: Date.now() };
  (window.__daneoSfxLog ??= []).push(row);
  if (window.__daneoSfxLog.length > 200) window.__daneoSfxLog.shift();
  const line = `${row.event} id=${row.id}${row.durationMs !== undefined ? ` durationMs=${row.durationMs}` : ""}${row.reason ? ` reason=${row.reason}` : ""}`;
  console.info(`[DaneoSFX] ${line}`);
  // On Android the same line goes to logcat (tag DaneoSFX), like DaneoTTS.
  if (isAndroidTTS()) void invoke("sfx_log", { line }).catch(() => {});
}

function audio(): AudioContext | null {
  if (context) return context;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

function load(id: SfxId): Promise<AudioBuffer | null> {
  let pending = buffers.get(id);
  if (!pending) {
    const ctx = audio();
    pending = !ctx ? Promise.resolve(null) : fetch(`${import.meta.env.BASE_URL}sfx/${id}.wav`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.arrayBuffer(); })
      .then(data => ctx.decodeAudioData(data))
      .catch(e => { log({ event: "error", id, reason: String(e) }); buffers.delete(id); return null; });
    buffers.set(id, pending);
  }
  return pending;
}

/** Decode the sounds ahead of the first answer so the first one is not late.
 *  Also resumes the context; call it from a tap. */
export function preloadSfx() {
  if (!(useSettings.getState().soundEffects ?? true)) return;
  void audio()?.resume().catch(() => {});
  SFX_IDS.forEach(id => void load(id));
}

/** Milliseconds until the current sound has finished (0 when quiet). */
export function sfxQuietIn(): number { return Math.max(0, quietAt - performance.now()); }

/** tts.ts reports each utterance so a sound can wait for it to finish. */
export function trackSpeech(done: Promise<unknown>) {
  const mine = Promise.resolve(done).catch(() => {}).finally(() => { if (speech === mine) speech = null; });
  speech = mine;
}

const SPEECH_WAIT_CAP_MS = 2500;

export async function playSfx(id: SfxId): Promise<void> {
  if (!(useSettings.getState().soundEffects ?? true)) { log({ event: "skipped", id, reason: "setting-off" }); return; }
  const ctx = audio();
  if (!ctx) { log({ event: "skipped", id, reason: "no-webaudio" }); return; }
  if (ctx.state === "suspended") await ctx.resume().catch(() => {});
  if (speech) await Promise.race([speech, new Promise(r => setTimeout(r, SPEECH_WAIT_CAP_MS))]);
  const buffer = await load(id);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  const durationMs = Math.round(buffer.duration * 1000);
  quietAt = Math.max(quietAt, performance.now() + durationMs);
  source.onended = () => log({ event: "ended", id, durationMs });
  source.start();
  log({ event: "start", id, durationMs });
}
