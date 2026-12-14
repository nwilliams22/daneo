# Agent instructions — Daneo

Read `CLAUDE.md` for this repository's conventions, build and test commands.


## Owner-approved automation policy

Set by the repository owner (nwilliams22) on 2026-09-27 and recorded here on 2026-11-10 so that
repository-scoped tooling sees it directly. This is an explicit, standing repository opt-in.

- **This repository opts into the Beads _Team-maintainer_ profile.** Agents working for the owner's
  Paperclip studio may commit, run quality gates, close beads, `bd dolt push`, and `git push` to
  `main` as part of finishing a task, **without asking first**. No per-push approval card is needed.
- Before every push: scan `git diff origin/main..HEAD` for credentials, then confirm the remote ref
  moved. After every push: confirm the GitHub Actions run for that commit concluded `success`.
- **Still requires the owner's explicit approval:** opening, updating or merging a pull request;
  tags and releases; force-pushes; deleting remote refs; adding remotes; changing visibility.
- Never commit a credential, token or personal data, and never commit or stash another agent's
  uncommitted changes.

## Android lane: build from `main`

Decided 2026-12-14 (BAD-849), after the owner's phone ran code that `android`
no longer matched: **the `android` branch is retired.** Android work lands on
`main` like every other change, and every APK, debug or signed, is built from a
`main` commit. Name that commit in the APK's file name and in the delivery
comment. `origin/android` was fast-forwarded to `main` one last time and is
frozen. Do not commit to it, build from it, or bring it up to date. Deleting the
remote ref is the owner's call.

The Android workflows (`android-emulator.yml`, `android-native.yml`,
`android-reminders.yml`) run on every push to `main`. A red Android job on
`main` is a red `main`.

Every signed APK for the owner's phone must have a higher Android
`versionCode` than the one they have installed, and it must be signed with the
release key below, so it installs as an update and keeps their progress. Tauri
derives the `versionCode` from `version` as major×1,000,000 + minor×1,000 +
patch. Bump the patch in `package.json`, `package-lock.json`,
`src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` and `src-tauri/Cargo.lock`
in the same commit as the build. Check the APK with
`aapt2 dump badging <apk> | head -1`. History: 0.1.0 (code 1000) through
f82b35c, then 0.1.1 (code 1001) from BAD-849.

Before delivering one, check the upgrade on the QA emulator. Build the
installed version for x86_64 with the release key, and the new one too. Then run
`scripts/android-journey.sh` twice against the same booted emulator: first the
old APK with `ANDROID_JOURNEY_MODULE=scripts/android-upgrade-before.mjs`, then
the new APK with `ANDROID_KEEP_DATA=1 ANDROID_EXPECT_TEXT=Today
ANDROID_JOURNEY_MODULE=scripts/android-upgrade-after.mjs`. The env vars each
module needs are listed in its header. **Without `ANDROID_KEEP_DATA=1` the
harness runs `pm clear`, which wipes the learner's progress before the check
looks at it.**

## Android emulator verification

`.github/workflows/android-emulator.yml` builds a debug x86_64
APK and runs the first-screen journey on an API 35 Google APIs emulator. Download
`android-journey-<commit>` from that run for the APK, SHA-256, `first-screen.png`,
CDP text/viewport snapshot, install/launch output and `logcat.txt`. Failure artifacts
are uploaded too. `build-kind.txt` identifies the Daneo build; a missing native
scaffold fails the build rather than substituting a fixture.

Local prerequisites: Node from `.nvmrc`, JDK 21, Android command-line tools and
`ANDROID_HOME`, plus read/write access to `/dev/kvm` (a new login after the host
administrator adds the user to `kvm`). Install and create a dedicated test AVD once:

```sh
export ANDROID_HOME=/opt/android-sdk # or your writable SDK directory
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
sdkmanager 'emulator' 'platform-tools' 'system-images;android-35;google_apis;x86_64'
echo no | avdmanager create avd -n daneo-qa-api35 -k 'system-images;android-35;google_apis;x86_64' -d pixel_2
```

On `paperclip-vm`, the SDK is `/opt/android-sdk` (`~/android-sdk` points there).
The installed packages are `emulator` and
`system-images;android-35;google_apis;x86_64`; the AVD is `daneo-qa-api35`.
The current command-line tools create AVDs under the XDG directory, so set
`ANDROID_AVD_HOME` for both creation and execution:

```sh
export ANDROID_AVD_HOME="$HOME/.config/.android/avd"
emulator -accel-check # must report KVM installed and usable
```

Run with host device access: a restricted command sandbox can hide `/dev/kvm`
even when the host account belongs to `kvm`. Keep `-accel on`; do not substitute
software CPU emulation. SwiftShader graphics do not mean CPU acceleration is off.

Build with `npm run tauri -- android build --debug --apk --target x86_64`, then one
command starts the headless emulator, installs and launches the APK, checks the
onboarding text through CDP, captures evidence, and stops the emulator:

```sh
bash scripts/android-journey.sh /absolute/path/to/app-x86_64-debug.apk /tmp/daneo-android-evidence daneo-qa-api35
```

**Only one Android emulator may run on `paperclip-vm` at a time** (owner, 2026-12-14,
after two concurrent emulators plus native builds ran the VM out of memory). Before
starting one, check `pgrep -af qemu-system-x86_64-headless`; if one is running, wait
for it or reuse it. Do not run an emulator alongside a heavy native build
(llama.cpp, `cargo build --release`, `tauri build`); do them one after the other.

Use only disposable test emulators: **the runner clears the package's app data**.
It refuses physical-device serials. Local runs reserve emulator ports 5580/5581
(override with `ANDROID_EMULATOR_PORT`); they refuse an existing listener/device.
The adb CDP forward uses a dynamically allocated host port rather than claiming
9222. Boot and CDP waits are bounded; EXIT/INT/TERM clean up the forward, logcat,
and any emulator started by this script. If no adb server was running before
your session, stop the server you started with `adb kill-server` after the journey.
Do not kill a pre-existing shared adb server.

For an emulator owned by a CI harness, omit the AVD argument and explicitly set
`ANDROID_SERIAL=emulator-5554`; that harness owns emulator shutdown. The workflow
uses `reactivecircus/android-emulator-runner`, which stops its emulator on exit.
`ANDROID_PACKAGE` overrides `app.daneo.desktop`; `ANDROID_EXPECT_TEXT` overrides
the first-screen assertion. `ANDROID_JOURNEY_MODULE=/absolute/path/journey.mjs`
loads an optional `export default async ({send, evaluate, output})` function after
the first-screen check. Use CDP `Input.dispatchTouchEvent` for real taps and
`evaluate` for DOM assertions; do not seed application progress as feature proof.
Attach evidence to the task before temporary files are swept. Release APKs without
WebView debugging cannot use this CDP lane; do not enable debugging in releases
merely to make this script pass.

## Android release signing

The release key is `/home/paperclip/.secrets/daneo-android/release.jks` (mode 0600).
The sibling `keystore.properties` supplies `storeFile`, `storePassword`, `keyAlias`
and `keyPassword`; never copy either file into this repository. Gradle defaults
to that directory under the build user's home; `DANEO_ANDROID_KEYSTORE_PROPERTIES`
can select another external properties file. Keep a secure backup of the key:
losing it prevents updates from installing over the existing app.

Build with `npm run tauri -- android build --apk --target aarch64 x86_64` after
setting `ANDROID_HOME`, `NDK_HOME` and `JAVA_HOME`. Without the external properties
file, Gradle produces unsigned release artifacts; verify the delivered APK with
`apksigner verify --verbose --print-certs` before distribution. Debug builds use
the standard debug key and need no release credentials.

## English spelling (US / UK)

Settings → English picks US (the default) or UK spelling for every English
string. `src/components/EnglishText.tsx` rewrites text nodes and
`aria-label`/`placeholder`/`title`/`alt` as React writes them, through
`toEnglish()` in `src/lib/english.ts`. **Write new UI strings in British
spelling** ("Practise these again"): British keeps the practise/practice
verb/noun split, so British → US is lossless and US → British is not. Strings
that never reach the DOM (notifications, `window.confirm`) must call `en()`.

## Answer sounds

`public/sfx/*.wav` are synthesised by `scripts/synth-sfx.py` (CC0, see
`public/sfx/README.md`; check with `python3 scripts/check-sfx.py`). They play
through `src/audio/sfx.ts`, which sequences them with Korean speech and logs
`[DaneoSFX] start|ended id=… durationMs=…` plus `window.__daneoSfxLog` for
CDP journeys (`scripts/android-lesson-polish-journey.mjs`).
