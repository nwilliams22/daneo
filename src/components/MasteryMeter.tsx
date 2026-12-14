import { LEVEL_NAMES, MASTERED } from "../lib/mastery";

/**
 * Daneo's mastery level indicator (BAD-854): four steps that fill as an item
 * grows, and a square seal, like a name stamp, once it is mastered. The level
 * reads from the number of filled steps and the seal's shape, and the name is
 * written beside it or announced, so it never depends on colour alone.
 */
export default function MasteryMeter({ level, label = true, size = "md", className = "" }: {
  level: number;
  /** Write the level's name beside the steps. Off in tight rows; it is still
   *  the accessible name either way. */
  label?: boolean;
  size?: "sm" | "md";
  className?: string;
}) {
  const name = LEVEL_NAMES[Math.max(0, Math.min(MASTERED, level))]!;
  const h = size === "sm" ? [6, 9, 12, 15] : [8, 12, 16, 20];
  const w = size === "sm" ? 4 : 5;
  return <span role="img" aria-label={`Mastery: ${name}, level ${Math.min(level, MASTERED)} of ${MASTERED}`}
    title={`${name} · ${Math.min(level, MASTERED)} of ${MASTERED}`}
    className={`mastery-meter inline-flex items-center gap-1.5 ${className}`} data-level={level}>
    {level >= MASTERED
      ? <span aria-hidden className={`mastery-seal inline-flex items-center justify-center rounded-[4px] border-2 border-clay font-bold text-clay ${size === "sm" ? "h-[15px] w-[15px] text-[10px]" : "h-5 w-5 text-xs"}`}>✓</span>
      : <span aria-hidden className="inline-flex items-end gap-[2px]">
        {h.map((px, i) => <span key={i} style={{ height: px, width: w }}
          className={`rounded-[1.5px] ${i < level ? "bg-teal" : "border border-muted/60 bg-transparent"}`} />)}
      </span>}
    {label && <span aria-hidden className={`font-semibold ${size === "sm" ? "text-[11px]" : "text-xs"} ${level >= MASTERED ? "text-clay" : "text-muted"}`}>{name}</span>}
  </span>;
}
