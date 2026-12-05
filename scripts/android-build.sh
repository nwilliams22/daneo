#!/usr/bin/env bash
set -euo pipefail
export ANDROID_HOME="${ANDROID_HOME:-$HOME/android-sdk}"
export NDK_HOME="${NDK_HOME:-$ANDROID_HOME/ndk/27.2.12479018}"
# Only the two supported ABIs; callers can select one for faster local builds.
if [ "$#" -eq 0 ]; then
  set -- --target aarch64 x86_64
fi
exec npm run tauri -- android build --debug --apk "$@"
