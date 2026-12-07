// @vitest-environment jsdom
import "../../tests/support/dom-storage";
import { act, useState } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";
import { useSettings } from "../state/settings";
import { useEnglishText } from "./EnglishText";
import { en } from "../lib/english";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const flush = () => act(async () => { await new Promise(r => setTimeout(r, 0)); });

let setLabel: (s: string) => void = () => {};
function Screen() {
  useEnglishText();
  const [label, set] = useState("Practise 친구");
  setLabel = set;
  return <div><button aria-label="Recognise it">{label}</button><p>Your favourite colours</p></div>;
}

const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
afterEach(async () => { await act(async () => root.render(null)); useSettings.setState({ englishVariant: "us" }); });

it("shows every string in US spelling by default, labels included (BAD-630)", async () => {
  useSettings.setState({ englishVariant: "us" });
  await act(async () => root.render(<Screen />));
  await flush();
  expect(host.textContent).toBe("Practice 친구Your favorite colors");
  expect(host.querySelector("button")!.getAttribute("aria-label")).toBe("Recognize it");
  expect(en("Practise these again")).toBe("Practice these again");
});

it("keeps converting text React writes later", async () => {
  await act(async () => root.render(<Screen />));
  await act(async () => setLabel("Practise 사과"));
  await flush();
  expect(host.querySelector("button")!.textContent).toBe("Practice 사과");
});

it("switches to UK and back without losing the British verb", async () => {
  await act(async () => root.render(<Screen />));
  await flush();
  await act(async () => useSettings.setState({ englishVariant: "uk" }));
  await flush();
  expect(host.textContent).toBe("Practise 친구Your favourite colours");
  expect(en("Start practice")).toBe("Start practice");
  await act(async () => useSettings.setState({ englishVariant: "us" }));
  await flush();
  expect(host.textContent).toBe("Practice 친구Your favorite colors");
});
