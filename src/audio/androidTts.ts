import { invoke, isTauri } from "@tauri-apps/api/core";

export const isAndroidTTS = () => isTauri() && /Android/i.test(navigator.userAgent);
export const androidTts = {
  status: () => invoke<{ status: "ready" | "no-voice"; voiceName: string | null }>("korean_tts_status"),
  speak: (text: string, rate: number) => invoke<void>("korean_tts_speak", { text, rate }),
  installVoice: () => invoke<void>("korean_tts_install_voice"),
  stop: () => invoke<void>("korean_tts_stop"),
};
