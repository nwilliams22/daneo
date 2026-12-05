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
  await vi.waitFor(() => expect(native.speak).toHaveBeenCalledWith("물", 0.8));
  await vi.waitFor(() => expect(ttsStore.getSnapshot().error).toContain("Korean speech failed"));
  expect(ttsStore.getSnapshot().status).toBe("ready");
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
  expect(native.speak).toHaveBeenCalledWith("물", 1);
  unsubscribe();
});

it("waits for engine initialization and plays the first tap", async () => {
  let resolve!: (result: { status: string; voiceName: string }) => void;
  native.status.mockReturnValue(new Promise((done) => { resolve = done; }));
  native.speak.mockResolvedValue(undefined);
  const { ttsStore, speakKorean } = await import("./tts");
  const unsubscribe = ttsStore.subscribe(vi.fn());
  speakKorean("물", 1);
  expect(ttsStore.getSnapshot().status).toBe("loading");
  expect(native.speak).not.toHaveBeenCalled();
  resolve({ status: "ready", voiceName: "Korean" });
  await vi.waitFor(() => expect(native.speak).toHaveBeenCalledWith("물", 1));
  expect(native.status).toHaveBeenCalledTimes(1);
  unsubscribe();
});

it("does not label an initialization failure as missing voice data", async () => {
  native.status.mockRejectedValueOnce(new Error("Init timeout"))
    .mockResolvedValueOnce({ status: "ready", voiceName: "Korean" });
  native.speak.mockResolvedValue(undefined);
  const { ttsStore, speakKorean } = await import("./tts");
  const unsubscribe = ttsStore.subscribe(vi.fn());
  await vi.waitFor(() => expect(ttsStore.getSnapshot().status).toBe("unsupported"));
  speakKorean("물", 1);
  await vi.waitFor(() => expect(native.speak).toHaveBeenCalledWith("물", 1));
  unsubscribe();
});

it("cancels a play tap that is still waiting for initialization", async () => {
  let resolve!: (result: { status: string; voiceName: string }) => void;
  native.status.mockReturnValue(new Promise((done) => { resolve = done; }));
  native.stop.mockResolvedValue(undefined);
  const { ttsStore, speakKorean, stopSpeaking } = await import("./tts");
  const unsubscribe = ttsStore.subscribe(vi.fn());
  speakKorean("물", 1);
  stopSpeaking();
  resolve({ status: "ready", voiceName: "Korean" });
  await vi.waitFor(() => expect(ttsStore.getSnapshot().status).toBe("ready"));
  expect(native.speak).not.toHaveBeenCalled();
  unsubscribe();
});

it("keeps missing Korean voices unavailable without attempting playback", async () => {
  native.status.mockResolvedValue({ status: "no-voice", voiceName: null });
  const { ttsStore, speakKorean } = await import("./tts");
  const unsubscribe = ttsStore.subscribe(vi.fn());
  await vi.waitFor(() => expect(ttsStore.getSnapshot().status).toBe("no-voice"));
  speakKorean("저", 1);
  await vi.waitFor(() => expect(native.status).toHaveBeenCalledTimes(2));
  expect(native.speak).not.toHaveBeenCalled();
  unsubscribe();
});
