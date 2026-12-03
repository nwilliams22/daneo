import { useState, type ReactNode } from "react";
import ReminderSettings from "../settings/ReminderSettings";
import { configureReminders, isAndroid, useReminders } from "./service";

/** Mounted after placement completes, regardless of which placement path won.
 * The prompt is separate from the phone-layout-owned onboarding page. */
export default function ReminderOnboarding({ children }: { children: ReactNode }) {
  const { status, error } = useReminders();
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!isAndroid() || finished || status?.asked) return children;
  const complete = async () => {
    setBusy(true);
    await configureReminders(status?.enabled ?? false, status?.time ?? "19:00");
    setBusy(false);
    if (!useReminders.getState().error) setFinished(true);
  };
  return <div className="mx-auto max-w-md px-4 py-8">
    <ReminderSettings onboarding />
    <button disabled={!status || busy} className="mt-5 w-full rounded-xl bg-teal px-4 py-3 font-semibold text-on-accent" onClick={() => void complete()}>
      {status?.enabled ? "Continue" : "Not now — start learning"}
    </button>
    {!status && !error && <p role="status">Loading reminder settings…</p>}
  </div>;
}
