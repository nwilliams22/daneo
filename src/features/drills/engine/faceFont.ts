import type { FontFace, LessonFace } from "../../../types";
import type { Rng } from "../../../lib/rng";

/** Tailwind font class per content face (fonts self-hosted via @fontsource). */
export const FACE_FONT: Record<FontFace, string> = {
  gothic: "font-korean",
  myeongjo: "font-myeongjo",
  hand: "font-hand",
};

export const FACE_LABEL: Record<FontFace, string> = {
  gothic: "Gothic",
  myeongjo: "Myeongjo",
  hand: "Handwriting",
};

const FACES: FontFace[] = ["gothic", "myeongjo", "hand"];

/** The cross-font difficulty toggle (PROJECT.md §5): a random face per
 *  prompt, Gothic included so the default stays in rotation. */
export function randomFace(rng: Rng = Math.random): FontFace {
  return FACES[Math.floor(rng() * FACES.length)]!;
}

/** A random non-default face — for prompts that should always be hard. */
export function randomAltFace(rng: Rng = Math.random): FontFace {
  return rng() < 0.5 ? "myeongjo" : "hand";
}

/** Lesson lettering styles. "sign" is Noto Sans KR at weight 900, the heavy
 *  block lettering of shop signs and headlines. */
export const LESSON_FACE_FONT: Record<LessonFace, string> = {
  ...FACE_FONT,
  sign: "font-sign",
};

export const lessonFaceFont = (face?: LessonFace): string => LESSON_FACE_FONT[face ?? "gothic"];

/** Nanum Pen Script draws Hangul noticeably smaller than its em box, so a
 *  handwritten word gets the next size up to stay as legible as the others. */
export const lessonFaceSize = (face: LessonFace | undefined, size: "tile" | "prompt" | "letter"): string =>
  face === "hand"
    ? { tile: "text-[34px]", prompt: "text-[44px]", letter: "text-[32px]" }[size]
    : { tile: "text-[26px]", prompt: "text-[34px]", letter: "text-[24px]" }[size];
