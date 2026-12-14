import { invoke, isTauri } from "@tauri-apps/api/core";

export const isAndroidTTS = () => isTauri() && /Android/i.test(navigator.userAgent);
export const androidTts = {
  status: (voice: string | null = null) => invoke<{
    status: "ready" | "no-voice";
    voiceName: string | null;
    /** Installed Korean voices, best first (BAD-843). Older builds omit it. */
    voices?: { name: string; quality?: number; network: boolean }[];
  }>("korean_tts_status", { voice }),
  speak: (text: string, rate: number, voice: string | null = null) =>
    invoke<void>("korean_tts_speak", { text, rate, voice }),
  installVoice: () => invoke<void>("korean_tts_install_voice"),
  stop: () => invoke<void>("korean_tts_stop"),
};
