#!/usr/bin/env bash
# Run only against a disposable test emulator. Never use a personal device.
set -euo pipefail
if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo 'Usage: android-journey.sh APK OUTPUT_DIR [AVD_NAME]' >&2
  echo 'With AVD_NAME: boot and stop it. Without: require ANDROID_SERIAL (CI owns shutdown).' >&2
  exit 2
fi
apk=$(realpath "$1")
mkdir -p "$2"
out=$(realpath "$2")
script_dir=$(cd "$(dirname "$0")" && pwd)
[[ -f "$apk" ]] || { echo "APK not found: $apk" >&2; exit 2; }
export PATH="${ANDROID_HOME:-/opt/android-sdk}/platform-tools:${ANDROID_HOME:-/opt/android-sdk}/emulator:$PATH"
command -v adb >/dev/null
command -v node >/dev/null
package=${ANDROID_PACKAGE:-app.daneo.desktop}
[[ "$package" =~ ^[a-zA-Z][a-zA-Z0-9_.]+$ ]] || exit 2
emulator_pid=''
forward_port=''
logcat_pid=''
device_ready=0
serial=${ANDROID_SERIAL:-}
if [[ $# == 3 ]]; then
  port=${ANDROID_EMULATOR_PORT:-5580}
  [[ "$port" =~ ^[0-9]+$ ]] && (( port >= 5554 && port <= 5682 && port % 2 == 0 )) || exit 2
  serial="emulator-$port"
fi
[[ "$serial" =~ ^emulator-[0-9]+$ ]] || { echo 'Set ANDROID_SERIAL to an explicit disposable emulator-NNNN.' >&2; exit 2; }
adb_test() { timeout 30 adb -s "$serial" "$@"; }
cleanup() {
  result=$?
  trap - EXIT
  set +e
  if (( result != 0 && device_ready == 1 )); then adb_test exec-out screencap -p > "$out/failure-screen.png"; fi
  if [[ -n "$logcat_pid" ]]; then kill "$logcat_pid"; wait "$logcat_pid"; fi
  if [[ -n "$forward_port" ]]; then adb_test forward --remove "tcp:$forward_port"; fi
  if [[ -n "$emulator_pid" ]]; then
    adb_test emu kill
    for _ in {1..15}; do kill -0 "$emulator_pid" 2>/dev/null || break; sleep 1; done
    kill "$emulator_pid" 2>/dev/null
    wait "$emulator_pid"
  fi
  printf '%s\n' "$result" > "$out/exit-code.txt"
  exit "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
if [[ $# == 3 ]]; then
  [[ -r /dev/kvm && -w /dev/kvm ]] || { echo 'KVM unavailable: use the CI workflow until host access is granted.' >&2; exit 1; }
  # Check both emulator ports before starting; never attach to somebody else’s session.
  node --input-type=module - "$port" <<'JS'
import net from 'node:net';
for (const port of [Number(process.argv[2]), Number(process.argv[2]) + 1]) {
  await new Promise((resolve, reject) => {
    const server = net.createServer().once('error', reject);
    server.listen(port, '127.0.0.1', () => server.close(resolve));
  });
}
JS
  if adb devices | awk '{print $1}' | grep -qx "$serial"; then echo "$serial already exists" >&2; exit 1; fi
  emulator -avd "$3" -port "$port" -no-window -no-audio -no-boot-anim \
    -no-snapshot -gpu swiftshader_indirect -accel on -verbose > "$out/emulator.log" 2>&1 &
  emulator_pid=$!
fi
deadline=$((SECONDS + 300))
until [[ "$(adb_test shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" == 1 ]]; do
  (( SECONDS < deadline )) || { echo 'Emulator boot timed out' >&2; exit 1; }
  if [[ -n "$emulator_pid" ]]; then kill -0 "$emulator_pid" || exit 1; fi
  sleep 2
done
device_ready=1
adb_test shell getprop > "$out/device.txt"
sha256sum "$apk" > "$out/apk-sha256.txt"
adb_test logcat -c
adb -s "$serial" logcat -v threadtime > "$out/logcat.txt" 2>&1 &
logcat_pid=$!
# A debug APK with unstripped native libraries can take minutes to push.
timeout "${ANDROID_INSTALL_TIMEOUT:-30}" adb -s "$serial" install -r "$apk" | tee "$out/install.txt"
# Fresh app state makes first-screen evidence reproducible; emulator-only guard above is mandatory.
# ANDROID_KEEP_DATA=1 keeps it, for upgrade checks that install over an earlier build.
if [[ "${ANDROID_KEEP_DATA:-}" == 1 ]]; then
  echo 'ANDROID_KEEP_DATA=1: app data kept' | tee "$out/clear.txt"
else
  adb_test shell pm clear "$package" | tee "$out/clear.txt"
fi
activity=$(adb_test shell cmd package resolve-activity --brief "$package" | tr -d '\r' | tail -1)
[[ "$activity" == "$package/"* ]] || { echo "No launcher for $package: $activity" >&2; exit 1; }
adb_test shell am start -W -n "$activity" | tee "$out/launch.txt"
deadline=$((SECONDS + 60))
until pid=$(adb_test shell pidof "$package" | tr -d '\r') && [[ "$pid" =~ ^[0-9]+$ ]] && \
  adb_test shell cat /proc/net/unix | grep -q "webview_devtools_remote_$pid"; do
  (( SECONDS < deadline )) || { echo 'Debug WebView socket did not appear' >&2; exit 1; }
  sleep 1
done
# Let adb allocate an unused host port; do not steal another session’s 9222 forward.
forward_port=$(adb_test forward tcp:0 "localabstract:webview_devtools_remote_$pid" | tr -d '\r')
ANDROID_SERIAL="$serial" node "$script_dir/android-journey.mjs" "$forward_port" "$out"
[[ -s "$out/first-screen.png" ]]
echo "Journey passed. Evidence: $out"
