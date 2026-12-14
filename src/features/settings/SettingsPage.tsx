import { androidTts, isAndroidTTS } from "../../audio/androidTts";
import ReminderSettings from "./ReminderSettings";
import { lazy, Suspense, useState } from "react";
import PageHeader from "../../components/PageHeader";
import { useSettings } from "../../state/settings";
import { useKoreanTTS } from "../../audio/useKoreanTTS";
import type { KoreanVoice } from "../../audio/tts";
import ExportImport from "./ExportImport";
import ResetProgress from "./ResetProgress";
import Switch from "../../components/Switch";
import type { PersistedSettings } from "../../types";

const ModelPanel = import.meta.env.DEV
  ? lazy(() => import("./ModelPanel"))
  : null;

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="settings-row flex items-center justify-between gap-4 border-b border-line px-4 py-3.5 last:border-b-0">
      <div>
        <div className="text-sm font-semibold">{label}</div>
        {hint && <div className="mt-0.5 text-xs text-muted">{hint}</div>}
      </div>
      {children}
    </div>
  );
}

/** The examples name the other variant's spellings on purpose, so they are
 *  exempt from the app-wide US/UK rewrite; without that, US mode showed
 *  "UK (practice, color)" and UK mode "US (practice, colour)" (BAD-844). */
export function EnglishVariantHint() {
  return (
    <>
      Spelling for the app's English: US (<span data-english-raw="">practice, color</span>) or
      UK (<span data-english-raw="">practise, colour</span>).
    </>
  );
}

const THEMES: { value: PersistedSettings["theme"]; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/** Short words are where voices differ most (BAD-843: the final ㄹ of 일). */
const VOICE_SAMPLE = "일, 이, 삼. 물, 말. 서울";

/** Android names voices like "ko-kr-x-ism-local"; show "Voice ism (offline)". */
function voiceLabel(v: KoreanVoice, i: number): string {
  const android = /^ko-kr-x-([a-z]+)-(local|network)$/i.exec(v.name);
  const base = android ? `Voice ${android[1]}` : v.name;
  return `${base}${v.network ? " (needs internet)" : android ? " (offline)" : ""}${i === 0 ? " · default" : ""}`;
}

function AudioStatus() {
  const { status, voiceName, voices, speak } = useKoreanTTS();
  const setKoreanVoice = useSettings((s) => s.setKoreanVoice);
  const [installError, setInstallError] = useState("");

  if (status === "ready") {
    return (
      <div className="flex flex-wrap items-center justify-end gap-2">
        {voices.length > 1 ? (
          <select
            aria-label="Korean voice"
            value={voices.some((v) => v.name === voiceName) ? voiceName ?? "" : ""}
            onChange={(e) => setKoreanVoice(e.target.value || null)}
            className="max-w-52 rounded-xl bg-fill px-2.5 py-2 text-[13px] font-semibold text-ink"
          >
            {voices.map((v, i) => (
              <option key={v.name} value={v.name}>{voiceLabel(v, i)}</option>
            ))}
          </select>
        ) : (
          <span className="max-w-40 truncate text-xs text-muted">{voiceName}</span>
        )}
        <button
          onClick={() => speak(VOICE_SAMPLE)}
          className="rounded-xl bg-fill px-3.5 py-2 text-[13px] font-semibold text-muted transition-colors hover:text-ink"
        >
          Test
        </button>
      </div>
    );
  }
  if (status === "loading") return <span className="text-xs text-muted">Preparing Korean audio…</span>;
  if (isAndroidTTS()) return (
    <div className="max-w-64 text-xs leading-snug text-muted">
      <p>{status === "no-voice" ? "No Korean voice installed." : "Android speech is unavailable."}</p>
      <p>Settings → System → Languages → Text-to-speech output → Speech Services by Google → Install voice data → Korean</p>
      <button type="button" className="mt-2 rounded-xl bg-fill px-3 py-2" onClick={() => {
        setInstallError("");
        void androidTts.installVoice().catch(() => setInstallError("Open Android Settings and follow the steps above."));
      }}>Install Korean voice data</button>
      {installError && <p role="status">{installError}</p>}
    </div>
  );
  return (
    <span className="max-w-52 text-right text-xs leading-snug text-clay">
      {status === "unsupported"
        ? "Speech synthesis isn't available here."
        : "No Korean voice found on this system. On Linux, install speech-dispatcher with a Korean-capable voice."}
    </span>
  );
}

export default function SettingsPage() {
  const s = useSettings();

  return (
    <div>
      <a href="#/explore" className="phone-explore text-teal underline">Explore saved discoveries</a>
      <PageHeader eyebrow="단어 · Settings" title="Settings" />
      <ReminderSettings />

      {/* Two columns on a wide window (BAD-281): how the app behaves on the
          left, what happens to your data on the right. */}
      <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-2">
        <div>
          <div className="rounded-panel bg-card shadow-panel">
            <Row label="Daily XP goal" hint="Choose your daily lesson goal.">
              <div role="group" aria-label="Daily XP goal" className="flex shrink-0 gap-1">
                {([20, 50, 100] as const).map(goal => <button key={goal}
                  aria-label={`${goal} XP daily goal`} aria-pressed={(s.dailyGoal ?? 50) === goal}
                  onClick={() => s.setDailyGoal(goal)}
                  className={`min-h-12 min-w-12 rounded-xl px-2 text-sm font-semibold ${(s.dailyGoal ?? 50) === goal ? "bg-accent-wash text-teal" : "bg-fill text-muted"}`}>
                  {goal}
                </button>)}
              </div>
            </Row>
            <Row
              label="Romanization"
              hint="Training wheels — hide it once the Hangul clicks."
            >
              <Switch
                on={s.romanizationVisible}
                onChange={s.setRomanizationVisible}
                label="Show romanization"
              />
            </Row>

            <Row
              label="Theme"
              hint="Daneo opens dark. “System” follows your desktop instead."
            >
              <div className="flex gap-1 rounded-xl bg-fill p-1">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => s.setTheme(t.value)}
                    className={`rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                      s.theme === t.value
                        ? "bg-accent-wash text-teal"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </Row>

            <Row
              label="English"
              hint={<EnglishVariantHint />}
            >
              <div className="flex gap-1 rounded-xl bg-fill p-1" role="group" aria-label="English spelling">
                {(["us", "uk"] as const).map((v) => (
                  <button
                    key={v}
                    aria-pressed={(s.englishVariant ?? "us") === v}
                    onClick={() => s.setEnglishVariant(v)}
                    className={`rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                      (s.englishVariant ?? "us") === v
                        ? "bg-accent-wash text-teal"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {v === "us" ? "US" : "UK"}
                  </button>
                ))}
              </div>
            </Row>

            <Row
              label="Audio"
              hint="Korean pronunciation via your system's speech voices."
            >
              <Switch
                on={s.audioEnabled}
                onChange={s.setAudioEnabled}
                label="Enable audio"
              />
            </Row>

            <Row
              label="Sound effects"
              hint="Short sounds for right and wrong answers and a finished lesson. Uses media volume."
            >
              <Switch
                on={s.soundEffects ?? true}
                onChange={s.setSoundEffects}
                label="Sound effects"
              />
            </Row>

            <Row label="Korean voice" hint="Used by the play buttons. Tap a play button twice to hear it slowly.">
              <AudioStatus />
            </Row>

            <Row label="Speech rate" hint="0.9 is a comfortable learner pace.">
              <div className="flex items-center gap-2.5">
                <input
                  type="range"
                  min={0.5}
                  max={1.2}
                  step={0.05}
                  value={s.speechRate}
                  onChange={(e) => s.setSpeechRate(Number(e.target.value))}
                  className="w-28 accent-(--teal)"
                  aria-label="Speech rate"
                />
                <span className="w-8 text-right text-xs font-semibold text-muted">
                  {s.speechRate.toFixed(2)}
                </span>
              </div>
            </Row>

            <Row
              label="Onboarding"
              hint="Reopen the start options, including the placement quiz (letters → words → sentences)."
            >
              <button
                onClick={s.resetOnboarding}
                className="shrink-0 rounded-xl bg-fill px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink"
              >
                Run again
              </button>
            </Row>
          </div>

          {ModelPanel && <Suspense fallback={null}><ModelPanel /></Suspense>}
        </div>

        <div className="rounded-panel bg-card shadow-panel lg:border-l lg:border-line lg:pl-4">
          <ExportImport />
          {/* Directly under Backup on purpose: the export is the only way back. */}
          <div className="border-t border-line">
            <ResetProgress />
          </div>
        </div>
      </div>
    </div>
  );
}
