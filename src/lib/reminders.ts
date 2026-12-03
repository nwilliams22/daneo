import type { DrillResult, SrsCard } from "../types";
import { reviewMinutes, startOfDay, studyStreak } from "./today";

export interface PracticeReminder {
  id: number;
  at: number;
  day: string;
  body: string;
}

export const validReminderTime = (time: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
export function localDay(ms: number): string {
  const date = new Date(ms);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** One-shot reminders, based on known FSRS due dates, not projected answers.
 * Calendar arithmetic preserves the chosen wall-clock time across DST. */
export function planReminders(
  time: string,
  cards: Pick<SrsCard, "due">[],
  answers: DrillResult[],
  now = Date.now(),
): PracticeReminder[] {
  if (!validReminderTime(time)) return [];
  const [hour, minute] = time.split(":").map(Number);
  const activeDays = new Set(answers.map((answer) => startOfDay(answer.at)));
  const reminders: PracticeReminder[] = [];
  for (let offset = 0; offset < 7; offset++) {
    const date = new Date(now);
    date.setDate(date.getDate() + offset);
    date.setHours(hour, minute, 0, 0);
    const at = date.getTime();
    if (at <= now || activeDays.has(startOfDay(at))) continue;
    const due = cards.filter((card) => card.due <= at).length;
    const streak = studyStreak(answers, at);
    const body = due > 0
      ? `${due} ${due === 1 ? "review" : "reviews"} due, about ${reviewMinutes(due)} min`
      : streak > 0
        ? `Keep your ${streak}-day streak — practise a little today`
        : "0 reviews due — a little Korean today keeps you learning";
    reminders.push({ id: 7600 + offset, at, day: localDay(at), body });
  }
  return reminders;
}
