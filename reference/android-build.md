# Android debug build

The Android Studio project is tracked in `src-tauri/gen/android`. Build outputs,
SDK paths, generated Tauri Gradle configuration and signing material are ignored.
The application ID remains `app.daneo.desktop`.

## Linux prerequisites

Install JDK 21, Node from `.nvmrc`, Rust stable, and Android command-line tools.
On bd-server the SDK is available at `~/android-sdk` (a link to `/opt/android-sdk`).

```sh
export ANDROID_HOME="$HOME/android-sdk"
export NDK_HOME="$ANDROID_HOME/ndk/27.2.12479018"
"$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" \
  'platforms;android-36' 'build-tools;36.0.0' 'ndk;27.2.12479018'
rustup target add aarch64-linux-android x86_64-linux-android
npm ci
npm run android:build
```

The build script supplies those environment defaults, including in non-login
agent shells; explicit environment values take precedence. bd-server's login
profile also exports them. A fresh checkout does not need `tauri android init`.

The default builds arm64 phones and x86_64 emulators into a debug APK. To build
just the emulator ABI: `npm run android:build -- --target x86_64`.
Find the APK under `src-tauri/gen/android/app/build/outputs/apk/`.
It uses Android's development signing key; release signing is separate work.

```sh
"$ANDROID_HOME/build-tools/36.0.0/aapt2" dump badging path/to/app-debug.apk
"$ANDROID_HOME/build-tools/36.0.0/apksigner" verify path/to/app-debug.apk
"$ANDROID_HOME/platform-tools/adb" install -r path/to/app-debug.apk
```

Android excludes the desktop-only experimental local-model runtime, downloads,
and commands at compile time. Desktop registration and startup stay intact.
The Linux WebKit workaround in `main.rs` remains Linux-only. This scaffold does
not establish Android feature acceptance: emulator journeys, mobile backup/TTS,
phone layout and release signing have separate acceptance work.

## Launcher artwork

The source is the desktop icon, `src-tauri/icons/icon.png`, but Android does
not use it as-is. That file is a full cream tile. As an adaptive-icon foreground
it fills the whole 108-unit layer, and the launcher mask crops 단 and its
underline. Do **not** run `tauri icon src-tauri/icons/icon.png` for Android.

Run `scripts/android-icon-layers.sh --install` instead. It:

1. Builds three layers in `src-tauri/icons/source/` from `icon.png`: a transparent
   foreground (guide lines, 단 and the teal underline, scaled so the mark's
   farthest corner is 28 units from the centre, inside the 33-unit safe-zone
   circle), a solid cream background, and a white monochrome mark for Android 13
   themed icons.
2. Runs `tauri icon src-tauri/icons/source/icon-manifest.json` into a temporary
   directory and copies every `android/mipmap-*` density into
   `src-tauri/gen/android/app/src/main/res/`, with `ic_launcher_round.xml`
   duplicated from the adaptive `ic_launcher.xml`.
3. Rebuilds the pre-Android-8 `ic_launcher.png` and `ic_launcher_round.png` from
   the same layers, because tauri crops the round one from the full tile.

The script leaves the desktop icons alone. The manifest selects both standard
and round launcher resources. The notification small icon (`drawable/ic_stat_daneo.xml`) is
separate and does not change.

Keep `app.daneo.desktop` for compatibility with existing sideloads. Renaming
the application ID installs a separate app with separate data; it does not update
the installed Daneo app.
