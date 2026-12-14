//! Android system speech and user-selected backup destinations.
use serde_json::{json, Value};
use tauri::{
    plugin::{Builder, PluginHandle, TauriPlugin},
    Manager, Runtime, State,
};

pub struct AndroidNative<R: Runtime>(pub PluginHandle<R>);

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    Builder::new("android-native")
        .setup(|app, api| {
            app.manage(AndroidNative(
                api.register_android_plugin("app.daneo.desktop", "NativePlugin")?,
            ));
            Ok(())
        })
        .build()
}

#[tauri::command]
pub async fn korean_tts_status(
    state: State<'_, AndroidNative<tauri::Wry>>,
    voice: Option<String>,
) -> Result<Value, String> {
    state
        .0
        .run_mobile_plugin_async("ttsStatus", json!({"voice": voice}))
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn korean_tts_speak(
    state: State<'_, AndroidNative<tauri::Wry>>,
    text: String,
    rate: f32,
    voice: Option<String>,
) -> Result<Value, String> {
    state
        .0
        .run_mobile_plugin_async("speak", json!({"text": text, "rate": rate, "voice": voice}))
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
pub async fn korean_tts_install_voice(state: State<'_, AndroidNative<tauri::Wry>>) -> Result<Value, String> {
    state.0.run_mobile_plugin_async("installVoice", json!({})).await.map_err(|e| e.to_string())
}

/// Answer-sound playback events (BAD-630), written to logcat under the
/// `DaneoSFX` tag next to `DaneoTTS`, so a run can prove what played.
#[tauri::command]
pub async fn sfx_log(state: State<'_, AndroidNative<tauri::Wry>>, line: String) -> Result<Value, String> {
    state.0.run_mobile_plugin_async("sfxLog", json!({"line": line})).await.map_err(|e| e.to_string())
}
