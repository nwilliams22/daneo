// @vitest-environment jsdom
import "../../tests/support/dom-storage";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useSettings } from "../state/settings";

class FakeSource {
  buffer: { duration: number } | null = null;
  onended: (() => void) | null = null;
  connect = vi.fn();
  start = vi.fn(() => setTimeout(() => this.onended?.(), 5));
}
const sources: FakeSource[] = [];
class FakeContext {
  state = "running";
  destination = {};
  resume = vi.fn(() => Promise.resolve());
  decodeAudioData = vi.fn(() => Promise.resolve({ duration: 0.36 }));
  createBufferSource() { const s = new FakeSource(); sources.push(s); return s; }
}

beforeEach(() => {
  sources.length = 0;
  window.__daneoSfxLog = [];
  vi.stubGlobal("AudioContext", FakeContext);
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) })));
  useSettings.setState({ soundEffects: true });
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

it("plays a sound and logs start and ended with its id and duration (BAD-630)", async () => {
  const { playSfx } = await import("./sfx");
  await playSfx("correct");
  expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/sfx\/correct\.wav$/));
  expect(sources[0]!.start).toHaveBeenCalled();
  await vi.waitFor(() => expect(window.__daneoSfxLog!.map(e => e.event)).toEqual(["start", "ended"]));
  expect(window.__daneoSfxLog![0]).toMatchObject({ id: "correct", durationMs: 360 });
});

it("plays nothing when Sound effects is off", async () => {
  useSettings.setState({ soundEffects: false });
  const { playSfx } = await import("./sfx");
  await playSfx("incorrect");
  expect(sources).toHaveLength(0);
  expect(window.__daneoSfxLog![0]).toMatchObject({ event: "skipped", id: "incorrect", reason: "setting-off" });
});

it("waits for Korean speech to finish before playing, and reports how long it plays", async () => {
  const { playSfx, trackSpeech, sfxQuietIn } = await import("./sfx");
  let finish!: () => void;
  trackSpeech(new Promise<void>(r => { finish = r; }));
  const playing = playSfx("correct");
  await new Promise(r => setTimeout(r, 20));
  expect(sources).toHaveLength(0);
  finish();
  await playing;
  expect(sources).toHaveLength(1);
  expect(sfxQuietIn()).toBeGreaterThan(200);
  // Let the fake source end inside this test, not after teardown.
  await vi.waitFor(() => expect(window.__daneoSfxLog!.some(e => e.event === "ended")).toBe(true));
});

it("defaults Sound effects on and English to US", async () => {
  const { DEFAULT_SETTINGS } = await import("../state/settings");
  expect(DEFAULT_SETTINGS.soundEffects).toBe(true);
  expect(DEFAULT_SETTINGS.englishVariant).toBe("us");
});
