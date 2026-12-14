import { invoke, isTauri } from "@tauri-apps/api/core";
import { create } from "zustand";
import { liveQuery } from "dexie";
import { db } from "../../db/db";
import { localDay, planReminders, reminderTapTarget } from "../../lib/reminders";
import { en } from "../../lib/english";

export const isAndroid = () => isTauri() && /Android/i.test(navigator.userAgent);
interface ReminderStatus {
  enabled: boolean;
  time: string;
  asked: boolean;
  allowed: boolean;
  tapped: boolean;
}
interface ReminderState {
  status: ReminderStatus | null;
  error: string | null;
}
export const useReminders = create<ReminderState>(() => ({ status: null, error: null }));
// All replacements are serialized: an older snapshot must not re-arm today's
// alarm after an answer, or re-enable reminders after the switch is turned off.
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(operation: () => Promise<T>): Promise<T> {
  const result = queue.then(operation);
  queue = result.catch(() => undefined);
  return result;
}
async function sync() {
  const status = await invoke<ReminderStatus>("reminder_status");
  const [cards, answers] = await Promise.all([db.srsCards.toArray(), db.drillResults.toArray()]);
  await invoke("reminder_sync", {
    reminders: status.enabled ? planReminders(status.time, cards, answers).map(r => ({ ...r, body: en(r.body) })) : [],
    practicedDays: [...new Set(answers.map((answer) => localDay(answer.at)))],
  });
  useReminders.setState({ status, error: null });
  if (status.tapped) window.location.hash = reminderTapTarget(cards);
}
export function refreshReminders() {
  if (!isAndroid()) return Promise.resolve();
  return enqueue(sync).catch(() => {
    useReminders.setState({ error: "Could not update reminders. Open Settings to try again." });
  });
}
export function configureReminders(enabled: boolean, time: string, asked = true) {
  return enqueue(async () => {
    const status = await invoke<ReminderStatus>("reminder_configure", { enabled, time, asked });
    useReminders.setState({ status, error: null });
    await sync();
  }).catch(() => {
    useReminders.setState({ error: "Could not save the reminder. Please try again." });
  });
}
/** Reset uses the same queue as refreshes so an old snapshot cannot re-arm alarms. */
export function resetReminders() {
  if (!isAndroid()) return Promise.resolve();
  return enqueue(async () => {
    const status = await invoke<ReminderStatus>("reminder_configure", {
      enabled: false, time: "19:00", asked: false,
    });
    useReminders.setState({ status, error: null });
  });
}
export function startReminders() {
  if (!isAndroid()) return () => {};
  const subscription = liveQuery(async () => {
    await db.drillResults.count();
    await db.srsCards.toArray();
  }).subscribe({ next: () => { void refreshReminders(); }, error: () => {
    useReminders.setState({ error: "Could not read practice progress for reminders." });
  } });
  const resume = () => { if (!document.hidden) void refreshReminders(); };
  const tapped = () => {
    void db.srsCards.toArray().then((cards) => { window.location.hash = reminderTapTarget(cards); });
    void refreshReminders();
  };
  window.addEventListener("daneo-reminder-tap", tapped);
  document.addEventListener("visibilitychange", resume);
  window.addEventListener("focus", resume);
  // Refresh across midnight while the app stays open, and consume notification
  // taps even when the activity was already visible.
  const timer = window.setInterval(resume, 60_000);
  void refreshReminders();
  return () => {
    subscription.unsubscribe();
    window.removeEventListener("daneo-reminder-tap", tapped);
    document.removeEventListener("visibilitychange", resume);
    window.removeEventListener("focus", resume);
    window.clearInterval(timer);
  };
}
