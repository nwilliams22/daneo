import { useState } from "react";
import { configureReminders, isAndroid, refreshReminders, useReminders } from "../reminders/service";

export default function ReminderSettings({ onboarding = false }: { onboarding?: boolean }) {
  const { status, error } = useReminders();
  const [busy, setBusy] = useState(false);
  if (!isAndroid()) return null;
  const change = async (enabled: boolean, time: string) => {
    setBusy(true);
    try { await configureReminders(enabled, time, !onboarding); } finally { setBusy(false); }
  };
  return (
    <section className="rounded-panel bg-card shadow-panel px-4 py-5" aria-label="Daily practice reminders">
      <h2 className="text-base font-semibold">{onboarding ? "Remind me to practise daily?" : "Daily practice reminder"}</h2>
      <p className="mt-2 text-sm text-muted">A local reminder with your reviews due. Answer anything today and we skip today's reminder. Delivery may be up to an hour late, or longer when Android restricts background activity.</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <label className="text-sm">Remind me at
          <input aria-label="Reminder time" type="time" value={status?.time ?? "19:00"} disabled={busy || !status}
            onChange={(event) => { if (event.target.validity.valid && event.target.value) void change(status?.enabled ?? false, event.target.value); }}
            className="ml-3 rounded-lg border border-line bg-paper p-2 text-ink" />
        </label>
        <button role="switch" aria-label="Daily practice reminder" aria-checked={status?.enabled ?? false}
          disabled={busy || !status} onClick={() => void change(!status?.enabled, status?.time ?? "19:00")}
          className="rounded-xl border border-line px-4 py-2 text-sm font-semibold">
          {status?.enabled ? "On" : "Off"}
        </button>
      </div>
      {status && !status.allowed && <p className="mt-3 text-sm text-clay">Notifications are off. Turn on the switch to allow reminders. If Android does not ask, open Android Settings → Apps → Daneo → Notifications and allow them, then return here and turn reminders on.</p>}
      {error && <p role="alert" className="mt-3 text-sm text-clay">{error} <button className="underline" onClick={() => void refreshReminders()}>Retry</button></p>}
    </section>
  );
}
