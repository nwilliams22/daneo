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

Android launcher assets use the desktop source, `src-tauri/icons/icon.png`.
Run `npm run tauri -- icon src-tauri/icons/icon.png --output /tmp/daneo-icons`,
then copy the generated `android/mipmap-*` directories and
`android/values/ic_launcher_background.xml` into
`src-tauri/gen/android/app/src/main/res/`. Copy the generated adaptive
`mipmap-anydpi-v26/ic_launcher.xml` to `ic_launcher_round.xml` in that directory
as well. The manifest selects both standard and round launcher resources.

Keep `app.daneo.desktop` for compatibility with existing sideloads. Renaming
the application ID installs a separate app with separate data; it does not update
the installed Daneo app.
