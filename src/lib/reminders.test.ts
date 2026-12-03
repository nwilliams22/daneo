import { describe, expect, it } from "vitest";
import { localDay, planReminders, validReminderTime } from "./reminders";
import type { DrillResult } from "../types";

const now = new Date(2026, 11, 3, 12).getTime();
const answer = (at: number): DrillResult => ({ kind: "confusable", itemId: "a", correct: false, at });

describe("practice reminder plan", () => {
  it("schedules seven distinct calendar days with cumulative known due counts", () => {
    const cards = [{ due: now - 1 }, { due: new Date(2026, 11, 4, 18).getTime() }];
    const rows = planReminders("19:00", cards, [], now);
    expect(rows).toHaveLength(7);
    expect(new Set(rows.map((row) => row.id)).size).toBe(7);
    expect(rows[0]).toMatchObject({ day: "2026-12-03", body: "1 review due, about 1 min" });
    expect(rows[1].body).toBe("2 reviews due, about 1 min");
    expect(rows.map((row) => new Date(row.at).getHours())).toEqual(Array(7).fill(19));
  });
  it("one incorrect answer cancels today while preserving future days", () => {
    const rows = planReminders("19:00", [], [answer(now)], now);
    expect(rows).toHaveLength(6);
    expect(rows.some((row) => row.day === localDay(now))).toBe(false);
    expect(rows[0].body).toContain("Keep your 1-day streak");
    expect(rows[1].body).not.toContain("streak");
  });
  it("yesterday's practice does not suppress today, and future streaks are not invented", () => {
    const yesterday = new Date(2026, 11, 2, 23, 59).getTime();
    const rows = planReminders("19:00", [], [answer(yesterday)], now);
    expect(rows).toHaveLength(7);
    expect(rows[0].body).toContain("Keep your 1-day streak");
    expect(rows[1].body).not.toContain("streak");
  });
  it("never schedules a time that already passed or duplicates the current minute", () => {
    expect(planReminders("12:00", [], [], now)).toHaveLength(6);
    expect(planReminders("11:59", [], [], now)[0].day).toBe("2026-12-04");
  });
  it("counts the boundary card and uses the Today review duration", () => {
    const due = new Date(2026, 11, 3, 19).getTime();
    expect(planReminders("19:00", Array.from({ length: 12 }, () => ({ due })), [], now)[0].body)
      .toBe("12 reviews due, about 3 min");
  });
  it("rejects invalid times rather than normalizing into another day", () => {
    for (const time of ["24:00", "19:60", "9:00", "", "foo"]) {
      expect(validReminderTime(time)).toBe(false);
      expect(planReminders(time, [], [], now)).toEqual([]);
    }
    expect(validReminderTime("00:00")).toBe(true);
    expect(validReminderTime("23:59")).toBe(true);
  });
  it("keeps wall-clock time across month and year boundaries", () => {
    const rows = planReminders("19:15", [], [], new Date(2026, 11, 30, 12).getTime());
    expect(rows.map((row) => row.day)).toEqual(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05"]);
    expect(rows.every((row) => new Date(row.at).getMinutes() === 15)).toBe(true);
  });
});
