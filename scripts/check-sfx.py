#!/usr/bin/env python3
"""Verify the answer sound effects in public/sfx/.

Standard library only. For each WAV prints id, duration, sample rate, peak and
RMS level, and checks: duration range, 16-bit mono, sensible sample rate, peak
near its target, no clipped samples, and quiet first/last 2 ms (no clicks).
Exits non-zero if any check fails.

Usage:
    python3 scripts/check-sfx.py [PNG_DIR]

If PNG_DIR is given and matplotlib is importable, a waveform PNG per sound is
written there; otherwise plotting is skipped silently.
"""

import math
import os
import struct
import sys
import wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX_DIR = os.path.join(ROOT, "public", "sfx")

# id: (min ms, max ms, target peak dBFS)
SPECS = {
    "correct": (250, 400, -3.0),
    "incorrect": (250, 400, -6.0),
    "complete": (1000, 1600, -3.0),
    "streak": (300, 500, -6.0),
}
PEAK_TOLERANCE_DB = 0.5
EDGE_MS = 2.0
HEAD_MAX_DBFS = -20.0   # first 2 ms: still inside the fade-in, well below peak
TAIL_MAX_DBFS = -50.0   # last 2 ms: effectively silent
EDGE_SAMPLE_MAX = 64    # first/last sample magnitude (of 32767)
MAX_BYTES = {"complete": 200_000}
DEFAULT_MAX_BYTES = 150_000


def dbfs(x):
    return 20.0 * math.log10(x) if x > 0 else float("-inf")


def read(path):
    with wave.open(path, "rb") as w:
        ch, width, sr, n = (w.getnchannels(), w.getsampwidth(),
                            w.getframerate(), w.getnframes())
        raw = w.readframes(n)
    samples = list(struct.unpack("<%dh" % (len(raw) // 2), raw)) if width == 2 else []
    return ch, width, sr, samples


def main(argv):
    png_dir = argv[1] if len(argv) > 1 else None
    failures = []
    rms_by_id = {}
    loaded = {}
    print("%-10s %8s %7s %9s %9s %9s %9s %8s  %s" % (
        "id", "dur_ms", "rate", "peak_dB", "rms_dB", "head_dB", "tail_dB",
        "bytes", "result"))
    for sid, (lo, hi, target) in SPECS.items():
        path = os.path.join(SFX_DIR, sid + ".wav")
        errs = []
        if not os.path.exists(path):
            print("%-10s MISSING %s" % (sid, path))
            failures.append(sid + ": missing")
            continue
        ch, width, sr, s = read(path)
        size = os.path.getsize(path)
        if ch != 1:
            errs.append("not mono (%d ch)" % ch)
        if width != 2:
            errs.append("not 16-bit (%d bytes/sample)" % width)
        if sr not in (22050, 44100, 48000):
            errs.append("unexpected sample rate %d" % sr)
        if not s:
            errs.append("no samples")
            failures.extend("%s: %s" % (sid, e) for e in errs)
            continue
        dur_ms = len(s) * 1000.0 / sr
        peak = max(abs(x) for x in s) / 32768.0
        rms = math.sqrt(sum(x * x for x in s) / len(s)) / 32768.0
        edge = max(1, int(sr * EDGE_MS / 1000.0))
        head = max(abs(x) for x in s[:edge]) / 32768.0
        tail = max(abs(x) for x in s[-edge:]) / 32768.0
        clipped = sum(1 for x in s if x >= 32767 or x <= -32768)
        rms_by_id[sid] = rms
        loaded[sid] = (sr, s)

        if not lo <= dur_ms <= hi:
            errs.append("duration %.0f ms outside %d-%d" % (dur_ms, lo, hi))
        if abs(dbfs(peak) - target) > PEAK_TOLERANCE_DB:
            errs.append("peak %.2f dBFS not within %.1f dB of %.1f" % (
                dbfs(peak), PEAK_TOLERANCE_DB, target))
        if clipped:
            errs.append("%d clipped samples" % clipped)
        if dbfs(head) > HEAD_MAX_DBFS:
            errs.append("first %g ms peak %.1f dBFS > %.0f" % (
                EDGE_MS, dbfs(head), HEAD_MAX_DBFS))
        if dbfs(tail) > TAIL_MAX_DBFS:
            errs.append("last %g ms peak %.1f dBFS > %.0f" % (
                EDGE_MS, dbfs(tail), TAIL_MAX_DBFS))
        if abs(s[0]) > EDGE_SAMPLE_MAX or abs(s[-1]) > EDGE_SAMPLE_MAX:
            errs.append("edge sample not near zero (%d, %d)" % (s[0], s[-1]))
        limit = MAX_BYTES.get(sid, DEFAULT_MAX_BYTES)
        if size > limit:
            errs.append("file %d bytes > %d" % (size, limit))

        print("%-10s %8.0f %7d %9.2f %9.2f %9.1f %9.1f %8d  %s" % (
            sid, dur_ms, sr, dbfs(peak), dbfs(rms), dbfs(head), dbfs(tail),
            size, "OK" if not errs else "FAIL"))
        for e in errs:
            print("    - " + e)
        failures.extend("%s: %s" % (sid, e) for e in errs)

    if "streak" in rms_by_id and "correct" in rms_by_id:
        if rms_by_id["streak"] >= rms_by_id["correct"]:
            failures.append("streak RMS is not quieter than correct")
            print("FAIL: streak RMS is not quieter than correct")
        else:
            print("streak RMS is %.1f dB below correct" % (
                dbfs(rms_by_id["correct"]) - dbfs(rms_by_id["streak"])))

    if png_dir:
        try:
            import matplotlib
            matplotlib.use("Agg")
            import matplotlib.pyplot as plt
        except Exception:
            plt = None
        if plt is not None:
            os.makedirs(png_dir, exist_ok=True)
            for sid, (sr, s) in loaded.items():
                fig, ax = plt.subplots(figsize=(8, 2.2))
                ax.plot([i * 1000.0 / sr for i in range(len(s))],
                        [x / 32768.0 for x in s], linewidth=0.5)
                ax.set_ylim(-1, 1)
                ax.set_xlabel("ms")
                ax.set_title(sid)
                fig.tight_layout()
                out = os.path.join(png_dir, sid + ".png")
                fig.savefig(out, dpi=100)
                plt.close(fig)
                print("waveform: " + out)

    if failures:
        print("\n%d failure(s)" % len(failures))
        return 1
    print("\nall sfx checks passed")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
