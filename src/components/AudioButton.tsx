import { isAndroidTTS } from "../audio/androidTts";
import { useRef } from "react";
import { useKoreanTTS } from "../audio/useKoreanTTS";

/** A second tap within this long replays the same text slowly (BAD-843). */
export const SLOW_REPLAY_WINDOW_MS = 8000;

/** Read Korean aloud; Android keeps unavailable audio as a compact retry icon.
 *  Tapping again soon after plays it slowly, then normal, and so on. */
export default function AudioButton({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const { status, enabled, speak, error } = useKoreanTTS();
  const last = useRef<{ text: string; at: number; slow: boolean } | null>(null);
  if (!enabled) return null;
  const android = isAndroidTTS();
  const muted = android && status !== "ready";
  if (!android && status !== "ready") return null;

  return (
    <button
      type="button"
      aria-label={muted ? `Retry Korean audio for ${text}` : `Play ${text}`}
      title={error ?? (muted ? (status === "loading" ? "Preparing Korean audio" : "Korean audio unavailable. See Settings for voice help.") : "Play. Tap again to hear it slowly.")}
      onClick={(e) => {
        e.stopPropagation();
        const now = Date.now();
        const prev = last.current;
        const slow = !!prev && prev.text === text && now - prev.at < SLOW_REPLAY_WINDOW_MS && !prev.slow;
        last.current = { text, at: now, slow };
        speak(text, { slow });
      }}
      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-line hover:text-ink ${className}`}
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        {muted ? <path d="m16 9 6 6m0-6-6 6" /> : <>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </>}
      </svg>
    </button>
  );
}
