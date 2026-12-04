//! Match Android system chrome to the app's resolved theme.
use tauri::{plugin::{Builder, PluginHandle, TauriPlugin}, Manager, Runtime, State};

pub struct SystemBars<R: Runtime>(pub PluginHandle<R>);

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    Builder::new("system-bars")
        .setup(|app, api| {
            app.manage(SystemBars(api.register_android_plugin("app.daneo.desktop", "SystemBarsPlugin")?));
            Ok(())
        })
        .build()
}

#[tauri::command]
pub async fn set_system_theme(state: State<'_, SystemBars<tauri::Wry>>, dark: bool) -> Result<(), String> {
    state.0.run_mobile_plugin_async("setTheme", serde_json::json!({"dark": dark}))
        .await.map_err(|e| e.to_string())
}
