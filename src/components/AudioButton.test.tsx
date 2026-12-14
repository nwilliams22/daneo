// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";

const speak = vi.hoisted(() => vi.fn());
vi.mock("../audio/useKoreanTTS", () => ({
  useKoreanTTS: () => ({ status: "ready", enabled: true, speak, voiceName: "Korean", voices: [], stop: vi.fn() }),
}));
vi.mock("../audio/androidTts", () => ({ isAndroidTTS: () => false }));
import AudioButton, { SLOW_REPLAY_WINDOW_MS } from "./AudioButton";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
afterEach(async () => { await act(async () => root.render(null)); speak.mockReset(); vi.useRealTimers(); });
const tap = () => act(async () => { host.querySelector("button")!.click(); });

it("plays a second tap on the same word slowly, then normal again (BAD-843)", async () => {
  await act(async () => root.render(<AudioButton text="일" />));
  expect(host.querySelector("button")!.getAttribute("aria-label")).toBe("Play 일");
  await tap(); await tap(); await tap();
  expect(speak.mock.calls).toEqual([["일", { slow: false }], ["일", { slow: true }], ["일", { slow: false }]]);
});

it("plays normally again once the replay window has passed", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  await act(async () => root.render(<AudioButton text="이" />));
  await tap();
  vi.setSystemTime(Date.now() + SLOW_REPLAY_WINDOW_MS + 1);
  await tap();
  expect(speak.mock.calls).toEqual([["이", { slow: false }], ["이", { slow: false }]]);
});
