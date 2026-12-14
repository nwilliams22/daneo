// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
vi.mock("./androidTts", () => ({ isAndroidTTS: () => false }));
afterEach(() => { vi.resetModules(); vi.unstubAllGlobals(); });

it("retains browser Korean speech and cancellation on desktop", async () => {
  const voice = { name: "Korean", lang: "ko-KR", localService: true };
  const synth = { getVoices: () => [voice], addEventListener: vi.fn(), cancel: vi.fn(), speak: vi.fn() };
  vi.stubGlobal("speechSynthesis", synth);
  vi.stubGlobal("SpeechSynthesisUtterance", class { text: string; constructor(text: string) { this.text = text; } });
  const { ttsStore, speakKorean, stopSpeaking } = await import("./tts");
  const unsubscribe = ttsStore.subscribe(vi.fn());
  expect(ttsStore.getSnapshot()).toEqual({ status: "ready", voice, voices: [{ name: "Korean", network: false }] });
  speakKorean("저", 0.8);
  expect(synth.speak).toHaveBeenCalledWith(expect.objectContaining({ text: "저", voice, lang: "ko-KR", rate: 0.8 }));
  stopSpeaking();
  expect(synth.cancel).toHaveBeenCalledTimes(2);
  unsubscribe();
});
