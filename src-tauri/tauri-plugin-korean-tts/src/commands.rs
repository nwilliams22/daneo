use super::AndroidNative;
use serde_json::{json, Value};
use tauri::State;

#[tauri::command]
pub async fn korean_tts_status(
    state: State<'_, AndroidNative<tauri::Wry>>,
) -> Result<Value, String> {
    state
        .0
        .run_mobile_plugin_async("ttsStatus", json!({}))
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn korean_tts_speak(
    state: State<'_, AndroidNative<tauri::Wry>>,
    text: String,
    rate: f32,
) -> Result<Value, String> {
    state
        .0
        .run_mobile_plugin_async("speak", json!({"text": text, "rate": rate}))
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn korean_tts_stop(state: State<'_, AndroidNative<tauri::Wry>>) -> Result<Value, String> {
    state
        .0
        .run_mobile_plugin_async("stop", json!({}))
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn korean_tts_install_voice(
    state: State<'_, AndroidNative<tauri::Wry>>,
) -> Result<Value, String> {
    state
        .0
        .run_mobile_plugin_async("installVoice", json!({}))
        .await
        .map_err(|e| e.to_string())
}
