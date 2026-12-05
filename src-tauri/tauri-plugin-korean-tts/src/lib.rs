pub mod commands;
// Android system Korean speech.
use tauri::{
    plugin::{Builder, PluginHandle, TauriPlugin},
    Manager, Runtime,
};

pub struct AndroidNative<R: Runtime>(pub PluginHandle<R>);

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    Builder::new("korean-tts")
        .setup(|app, api| {
            app.manage(AndroidNative(
                api.register_android_plugin("app.daneo.speech", "SpeechPlugin")?,
            ));
            Ok(())
        })
        .build()
}
