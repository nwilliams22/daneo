# Native classes are loaded by name through Tauri; retain them in release APKs.
-keep class app.daneo.desktop.ReminderPlugin { *; }
-keep class app.daneo.desktop.ReminderConfig { *; }
-keep class app.daneo.desktop.ReminderBatch { *; }
-keep class app.daneo.desktop.ReminderEntry { *; }
