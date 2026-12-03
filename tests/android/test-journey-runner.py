"""Failure-path checks for the runner; real emulator acceptance belongs to CI."""
import os
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]


class RunnerFailureTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.sdk = self.root / 'sdk'
        (self.sdk / 'platform-tools').mkdir(parents=True)
        self.calls = self.root / 'calls'
        adb = self.sdk / 'platform-tools/adb'
        adb.write_text('''#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$ADB_CALLS"
shift 2
case "$*" in
  'shell getprop sys.boot_completed') echo 1 ;;
  'shell getprop') echo '[ro.product.cpu.abi]: [x86_64]' ;;
  'install -r '*) echo 'Failure [INSTALL_FAILED_INVALID_APK]' >&2; exit 1 ;;
  'exec-out screencap -p') printf 'failure screen' ;;
  'logcat -v threadtime') echo 'test logcat' ;;
esac
''')
        adb.chmod(0o755)
        self.apk = self.root / 'test.apk'
        self.apk.touch()
        self.output = self.root / 'evidence'

    def run_runner(self, serial):
        env = dict(os.environ, ANDROID_HOME=str(self.sdk),
                   ANDROID_SERIAL=serial, ADB_CALLS=str(self.calls))
        return subprocess.run(['bash', str(ROOT / 'scripts/android-journey.sh'),
                               str(self.apk), str(self.output)], env=env,
                              capture_output=True, text=True, timeout=10)

    def test_refuses_physical_device_before_adb(self):
        result = self.run_runner('personal-phone')
        self.assertEqual(result.returncode, 2, result.stderr)
        self.assertFalse(self.calls.exists())

    def test_failed_install_preserves_exit_and_evidence_without_killing_ci_device(self):
        result = self.run_runner('emulator-5554')
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual((self.output / 'exit-code.txt').read_text().strip(), '1')
        self.assertTrue((self.output / 'logcat.txt').exists())
        self.assertTrue((self.output / 'failure-screen.png').exists())
        calls = self.calls.read_text()
        self.assertNotIn('emu kill', calls)
        self.assertNotIn('shell pm clear', calls)
        self.assertNotIn('shell am start', calls)


if __name__ == '__main__':
    unittest.main()
