import { describe, expect, it } from "vitest";
import { toEnglish } from "./english";

const us = (s: string) => toEnglish(s, "us");
const uk = (s: string) => toEnglish(s, "uk");

describe("toEnglish (BAD-630)", () => {
  it("turns British UI strings into US spelling", () => {
    expect(us("Ready to practise")).toBe("Ready to practice");
    expect(us("Practise these again at the end.")).toBe("Practice these again at the end.");
    expect(us("Recognise the syllables")).toBe("Recognize the syllables");
    expect(us("Practised, practising, practises")).toBe("Practiced, practicing, practices");
    expect(us("my favourite colours")).toBe("my favorite colors");
    expect(us("the centre was centred")).toBe("the center was centered");
    expect(us("a cancelled programme in the theatre")).toBe("a canceled program in the theater");
    expect(us("Romanisation is visualised; neighbourhood behaviour")).toBe("Romanization is visualized; neighborhood behavior");
    expect(us("RECOGNISE")).toBe("RECOGNIZE");
  });

  it("leaves words that are the same in both alone", () => {
    for (const same of ["exercise", "surprise", "advise", "emphasis", "realistic", "organism",
      "optimism", "practical", "practice", "programmer", "analyses", "story", "check", "mum"]) {
      expect(us(same)).toBe(same);
    }
    expect(us("친구 means friend.")).toBe("친구 means friend.");
  });

  it("is idempotent", () => {
    const once = us("Practise your favourite colours in the centre");
    expect(us(once)).toBe(once);
    const ukOnce = uk("Recognize the colors");
    expect(uk(ukOnce)).toBe(ukOnce);
  });

  it("turns US content into British only where British has one form", () => {
    expect(uk("Recognize the syllables")).toBe("Recognise the syllables");
    expect(uk("my favorite color")).toBe("my favourite colour");
    expect(uk("the center was centered")).toBe("the centre was centred");
    // Noun/verb pairs and words with other British meanings are never guessed.
    expect(uk("Start practice")).toBe("Start practice");
    expect(uk("a driver's license")).toBe("a driver's license");
    expect(uk("check the tire")).toBe("check the tire");
    expect(uk("a computer program")).toBe("a computer program");
  });

  it("keeps British text unchanged for the UK setting", () => {
    const text = "Practise the colours you recognised in the centre.";
    expect(uk(text)).toBe(text);
  });
});
