//! Android-only bridge. Reminder state belongs to the native scheduler so reboot
//! and APK replacement do not depend on the WebView being alive.
use serde_json::{json, Value};
use tauri::{plugin::{Builder, PluginHandle, TauriPlugin}, Manager, Runtime, State};

pub struct Reminders<R: Runtime>(PluginHandle<R>);

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    Builder::new("practice-reminders")
        .setup(|app, api| {
            let handle = api.register_android_plugin("app.daneo.desktop", "ReminderPlugin")?;
            app.manage(Reminders(handle));
            Ok(())
        })
        .build()
}

#[tauri::command]
pub async fn reminder_status(state: State<'_, Reminders<tauri::Wry>>) -> Result<Value, String> {
    state.0.run_mobile_plugin("status", json!({})).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn reminder_configure(
    state: State<'_, Reminders<tauri::Wry>>, enabled: bool, time: String, asked: bool,
) -> Result<Value, String> {
    state.0.run_mobile_plugin("configure", json!({"enabled": enabled, "time": time, "asked": asked}))
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn reminder_sync(
    state: State<'_, Reminders<tauri::Wry>>, reminders: Value, practiced_days: Vec<String>,
) -> Result<Value, String> {
    state.0.run_mobile_plugin("sync", json!({"reminders": reminders, "practicedDays": practiced_days}))
        .map_err(|e| e.to_string())
}
