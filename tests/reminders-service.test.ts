// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { db } from "../src/db/db";
const native = vi.hoisted(() => ({ invoke: vi.fn(), isTauri: vi.fn(() => true) }));
vi.mock("@tauri-apps/api/core", () => native);
import { configureReminders, refreshReminders, useReminders } from "../src/features/reminders/service";

beforeEach(async () => {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Android");
  await db.drillResults.clear();
  await db.srsCards.clear();
  native.invoke.mockReset();
  native.isTauri.mockReturnValue(true);
  useReminders.setState({ status: null, error: null });
});
afterEach(() => vi.restoreAllMocks());
const status = { enabled: true, time: "23:59", allowed: true, asked: true, tapped: false };

it("sends cancellation after the first committed answer even if it was wrong", async () => {
  await db.drillResults.add({ kind: "confusable", itemId: "a", correct: false, at: Date.now() });
  native.invoke.mockImplementation(async (command) => command === "reminder_status" ? status : {});
  await refreshReminders();
  const payload = native.invoke.mock.calls.find(([command]) => command === "reminder_sync")![1];
  expect(payload.reminders).toHaveLength(6);
  expect(payload.practicedDays).toHaveLength(1);
  expect(payload.reminders.every((row: {day: string}) => row.day !== payload.practicedDays[0])).toBe(true);
});
it("never schedules when Android denies permission", async () => {
  const denied = { ...status, enabled: false, allowed: false };
  native.invoke.mockImplementation(async (command) => command === "reminder_sync" ? {} : denied);
  await configureReminders(true, "19:00");
  expect(useReminders.getState().status?.enabled).toBe(false);
  expect(native.invoke).toHaveBeenCalledWith("reminder_sync", { reminders: [], practicedDays: [] });
});
it("serializes refreshes so an older read cannot re-arm after disabling", async () => {
  let current = status;
  native.invoke.mockImplementation(async (command) => {
    if (command === "reminder_configure") current = { ...status, enabled: false };
    return command === "reminder_sync" ? {} : current;
  });
  await Promise.all([refreshReminders(), configureReminders(false, "19:00")]);
  const syncs = native.invoke.mock.calls.filter(([command]) => command === "reminder_sync");
  expect(syncs[0][1].reminders.length).toBeGreaterThan(0);
  expect(syncs[1][1].reminders).toEqual([]);
});
it("surfaces a native failure instead of showing successful scheduling", async () => {
  native.invoke.mockRejectedValue(new Error("native error"));
  await refreshReminders();
  expect(useReminders.getState().error).toContain("Could not update");
});
it("does not invoke Android commands on desktop", async () => {
  native.isTauri.mockReturnValue(false);
  await refreshReminders();
  expect(native.invoke).not.toHaveBeenCalled();
});
