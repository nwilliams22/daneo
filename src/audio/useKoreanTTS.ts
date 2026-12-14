import { useCallback, useSyncExternalStore } from "react";
import { ttsStore, speakKorean, stopSpeaking, slowRate, type KoreanVoice, type TTSStatus } from "./tts";
import { useSettings } from "../state/settings";

const NO_VOICES: KoreanVoice[] = [];

export function useKoreanTTS(): {
  status: TTSStatus;
  enabled: boolean;
  error?: string;
  voiceName: string | null;
  voices: KoreanVoice[];
  /** `slow` plays at a learner-friendly fraction of the speech-rate setting. */
  speak: (text: string, opts?: { slow?: boolean }) => void;
  stop: () => void;
} {
  const snap = useSyncExternalStore(ttsStore.subscribe, ttsStore.getSnapshot);
  const enabled = useSettings((s) => s.audioEnabled);
  const rate = useSettings((s) => s.speechRate);

  const speak = useCallback(
    (text: string, opts?: { slow?: boolean }) =>
      speakKorean(text, opts?.slow ? slowRate(rate) : rate),
    [rate],
  );

  return {
    status: snap.status,
    enabled,
    voiceName: snap.voiceName ?? snap.voice?.name ?? null,
    voices: snap.voices ?? NO_VOICES,
    error: snap.error,
    speak,
    stop: stopSpeaking,
  };
}
