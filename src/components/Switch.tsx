/** An on/off switch: a 26 × 44 px pill track with a sliding knob.
 *
 *  The visible track is an inner span, not the button itself. On the phone
 *  layout every button gets `min-height: 44px` for its tap target (index.css),
 *  and when the button *was* the track that stretched it to 44 × 44 and
 *  `rounded-full` drew a circle (BAD-613). Now the button only grows its
 *  transparent hit area; the track keeps its pill shape, centred inside it. */
export default function Switch({
  on,
  onChange,
  label,
  disabled = false,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="inline-flex shrink-0 items-center justify-center disabled:opacity-50"
    >
      <span
        aria-hidden
        className={`relative block h-6.5 w-11 rounded-full border transition-colors ${
          on ? "border-teal bg-teal" : "border-line bg-paper"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            on ? "left-5" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}
