import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../../db/db";
import { useSettings } from "../../state/settings";
import { startOfDay } from "../../lib/today";

export default function DailyGoal() {
  const goal = useSettings(s => s.dailyGoal ?? 50);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const day = startOfDay(now);
  const events = useLiveQuery(() => db.xpEvents.where("at").aboveOrEqual(day).toArray(), [day]);
  const xp = events?.reduce((sum, e) => sum + e.amount, 0) ?? 0;
  const pct = Math.min(100, xp / goal * 100);
  return <div className="flex items-center gap-3" aria-label={`Daily goal: ${xp} of ${goal} XP`}>
    <svg viewBox="0 0 40 40" className="h-16 w-16 shrink-0 -rotate-90" aria-hidden>
      <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="3" className="text-line" />
      <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="3" pathLength="100" strokeDasharray={`${pct} 100`} className="text-jade" />
    </svg>
    <div><p className="font-semibold">{xp} / {goal} XP</p><p className="text-sm text-muted">{xp >= goal ? "Daily goal reached" : "Daily goal"}</p></div>
  </div>;
}
