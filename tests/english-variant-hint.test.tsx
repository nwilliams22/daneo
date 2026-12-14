// @vitest-environment jsdom
import "fake-indexeddb/auto";
import "./support/dom-storage";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { useEnglishText } from "../src/components/EnglishText";
import { EnglishVariantHint } from "../src/features/settings/SettingsPage";
import { useSettings } from "../src/state/settings";

// BAD-844: the English setting's hint names both variants' spellings, so the
// app-wide US/UK rewrite must leave its examples alone.

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn(), isTauri: vi.fn(() => false) }));
vi.mock("../src/audio/useKoreanTTS", () => ({
  useKoreanTTS: () => ({ status: "unsupported", speak: vi.fn(), stop: vi.fn() }),
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const flush = () => act(async () => { await new Promise(r => setTimeout(r, 0)); });

function Screen() {
  useEnglishText();
  return <div><span><EnglishVariantHint /></span><p>Practise your colours</p></div>;
}

const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
afterEach(async () => { await act(async () => root.render(null)); useSettings.setState({ englishVariant: "us" }); });

const HINT = "Spelling for the app's English: US (practice, color) or UK (practise, colour).";

it.each(["us", "uk"] as const)("shows US and UK examples in their own spelling with %s selected", async variant => {
  useSettings.setState({ englishVariant: variant });
  await act(async () => root.render(<Screen />));
  await flush();
  expect(host.querySelector("span")!.textContent).toBe(HINT);
  expect(host.textContent).toBe(HINT + (variant === "us" ? "Practice your colors" : "Practise your colours"));
});

it("keeps both examples right when the setting is switched", async () => {
  await act(async () => root.render(<Screen />));
  await flush();
  await act(async () => useSettings.setState({ englishVariant: "uk" }));
  await flush();
  await act(async () => useSettings.setState({ englishVariant: "us" }));
  await flush();
  expect(host.textContent).toBe(HINT + "Practice your colors");
});
