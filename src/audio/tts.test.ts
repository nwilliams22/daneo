// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
const native = vi.hoisted(() => ({ status: vi.fn(), speak: vi.fn(), stop: vi.fn() }));
vi.mock("./androidTts", () => ({ isAndroidTTS: () => true, androidTts: native }));
afterEach(() => { vi.resetModules(); vi.resetAllMocks(); });

it("discovers Android Korean speech without WebView speechSynthesis and reports a playback failure", async () => {
  native.status.mockResolvedValue({ status: "ready", voiceName: "Korean" });
  native.speak.mockRejectedValue(new Error("Missing voice data"));
  const { ttsStore, speakKorean } = await import("./tts");
  const unsubscribe = ttsStore.subscribe(vi.fn());
  await vi.waitFor(() => expect(ttsStore.getSnapshot().status).toBe("ready"));
  speakKorean("물", 0.8);
  expect(native.speak).toHaveBeenCalledWith("물", 0.8);
  await vi.waitFor(() => expect(ttsStore.getSnapshot().error).toContain("Korean speech failed"));
  expect(ttsStore.getSnapshot().status).toBe("no-voice");
  unsubscribe();
});

it("rechecks installed voice data when the unavailable control is retried", async () => {
  native.status.mockResolvedValueOnce({ status: "no-voice", voiceName: null })
    .mockResolvedValueOnce({ status: "ready", voiceName: "Korean" });
  const { ttsStore, speakKorean } = await import("./tts");
  const unsubscribe = ttsStore.subscribe(vi.fn());
  await vi.waitFor(() => expect(ttsStore.getSnapshot().status).toBe("no-voice"));
  speakKorean("물", 1);
  await vi.waitFor(() => expect(ttsStore.getSnapshot().status).toBe("ready"));
  expect(native.speak).not.toHaveBeenCalled();
  unsubscribe();
});
