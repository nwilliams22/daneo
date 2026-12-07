#!/usr/bin/env python3
"""Synthesise Daneo's answer sound effects into public/sfx/<id>.wav.

Standard library only (math, struct, wave). Fully deterministic: there is no
randomness anywhere, so running it twice produces byte-identical files.

All four sounds are original designs built from sine partials with exponential
decays. They are released under CC0 1.0 (see public/sfx/README.md).

Usage:
    python3 scripts/synth-sfx.py            # writes public/sfx/*.wav
    python3 scripts/synth-sfx.py OUT_DIR    # writes to another directory
"""

import math
import os
import struct
import sys
import wave

SR = 44100
TAU = 2.0 * math.pi
NYQUIST_GUARD = 0.45 * SR  # drop any partial above ~19.8 kHz


def note_hz(name):
    """'A4' -> 440.0, 'C#5' -> 554.37 (equal temperament)."""
    letters = {"C": -9, "D": -7, "E": -5, "F": -4, "G": -2, "A": 0, "B": 2}
    semis = letters[name[0]]
    rest = name[1:]
    if rest.startswith("#"):
        semis += 1
        rest = rest[1:]
    elif rest.startswith("b"):
        semis -= 1
        rest = rest[1:]
    octave = int(rest)
    return 440.0 * 2.0 ** ((semis + 12 * (octave - 4)) / 12.0)


def blank(seconds):
    return [0.0] * int(round(seconds * SR))


def attack_gain(t, attack):
    """Raised-cosine attack: 0 at t=0, 1 at t=attack, zero slope at both ends."""
    if t >= attack:
        return 1.0
    return 0.5 - 0.5 * math.cos(math.pi * t / attack)


def add_tone(buf, start, freq, partials, attack=0.005, amp=1.0, glide=0.0,
             length=None):
    """Mix one struck tone into buf.

    partials: list of (frequency ratio, relative amplitude, decay tau seconds).
    glide: total pitch change in semitones across `length` (exponential glide),
           used for the soft downward bend of the "incorrect" tones.
    """
    n0 = int(round(start * SR))
    longest_tau = max(p[2] for p in partials)
    if length is None:
        length = min(longest_tau * 7.0, len(buf) / SR - start)
    n = min(int(length * SR), len(buf) - n0)
    n_rel = min(n, int(0.015 * SR))  # 15 ms release taper so a tone never cuts off abruptly
    for ratio, pamp, tau in partials:
        base = freq * ratio
        if base * max(1.0, 2.0 ** (glide / 12.0)) > NYQUIST_GUARD:
            continue
        phase = 0.0
        for i in range(n):
            t = i / SR
            f = base * 2.0 ** (glide * (t / length) / 12.0) if glide else base
            phase += TAU * f / SR
            env = attack_gain(t, attack) * math.exp(-t / tau)
            left = n - 1 - i
            if left < n_rel:
                env *= 0.5 - 0.5 * math.cos(math.pi * left / n_rel)
            buf[n0 + i] += amp * pamp * env * math.sin(phase)


def mallet(freq):
    """Soft wooden-mallet timbre: fundamental plus the marimba-like 3.93x and
    9.2x overtones, which die away much faster than the fundamental, and a
    faint octave for warmth."""
    return [
        (1.0, 1.00, 0.110),
        (2.0, 0.10, 0.060),
        (3.93, 0.22, 0.030),
        (9.2, 0.05, 0.012),
    ]


def apply_fades(buf, fade_in=0.004, fade_out=0.030):
    """Global raised-cosine fade-in and fade-out; the final sample is exactly 0."""
    n_in = max(1, int(fade_in * SR))
    n_out = max(1, int(fade_out * SR))
    for i in range(min(n_in, len(buf))):
        buf[i] *= 0.5 - 0.5 * math.cos(math.pi * i / n_in)
    total = len(buf)
    for i in range(min(n_out, total)):
        g = 0.5 - 0.5 * math.cos(math.pi * i / (n_out - 1 if n_out > 1 else 1))
        buf[total - 1 - i] *= g
    return buf


def normalise(buf, peak_dbfs):
    peak = max(abs(x) for x in buf) or 1.0
    target = 10.0 ** (peak_dbfs / 20.0)
    k = target / peak
    return [x * k for x in buf]


def write_wav(path, buf):
    frames = bytearray()
    for x in buf:
        s = int(round(x * 32767.0))
        s = max(-32767, min(32767, s))
        frames += struct.pack("<h", s)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(frames))


# --------------------------------------------------------------------------
# Sound designs
# --------------------------------------------------------------------------

def sfx_correct():
    """Quick rolled D major triad (D5, F#5, A5) on a soft mallet, ~360 ms.

    A three-note upward strum rather than a two-note "ding": each note enters
    40 ms after the previous one and they ring together into a chord."""
    buf = blank(0.36)
    notes = [("D5", 0.000, 0.80), ("F#5", 0.040, 0.85), ("A5", 0.080, 1.00)]
    for name, start, amp in notes:
        add_tone(buf, start, note_hz(name), mallet(note_hz(name)),
                 attack=0.005, amp=amp)
    return normalise(apply_fades(buf, 0.004, 0.040), -3.0)


def sfx_incorrect():
    """Two muted, low, descending tones (A3 then F3, a major third down),
    each with a short soft attack, a slight downward pitch bend and a quick
    exponential decay. Near-sine timbre (weak 2nd/3rd partials) so there is
    nothing buzzy about it. ~320 ms."""
    buf = blank(0.32)
    muted = [
        (1.0, 1.00, 0.070),
        (2.0, 0.18, 0.035),
        (3.0, 0.06, 0.020),
    ]
    add_tone(buf, 0.000, note_hz("A3"), muted, attack=0.008, amp=0.9,
             glide=-0.5, length=0.20)
    add_tone(buf, 0.105, note_hz("F3"), muted, attack=0.008, amp=1.0,
             glide=-0.7, length=0.21)
    return normalise(apply_fades(buf, 0.004, 0.040), -6.0)


def sfx_complete():
    """Ascending C major arpeggio C5-E5-G5-C6 (110 ms apart) on the mallet
    voice, with the top note given a longer ring, then a shimmer tail: a pair
    of slightly detuned sines on E6 and G6 (beating at ~3-4 Hz) that swell in
    and decay over about a second. ~1.45 s."""
    buf = blank(1.45)
    arp = [("C5", 0.00, 0.75), ("E5", 0.11, 0.80), ("G5", 0.22, 0.85)]
    for name, start, amp in arp:
        add_tone(buf, start, note_hz(name), mallet(note_hz(name)),
                 attack=0.005, amp=amp)
    top = note_hz("C6")
    ringing_top = [
        (1.0, 1.00, 0.320),
        (2.0, 0.08, 0.150),
        (3.93, 0.20, 0.040),
        (9.2, 0.04, 0.012),
    ]
    add_tone(buf, 0.33, top, ringing_top, attack=0.005, amp=1.0, length=1.10)
    # Shimmer: detuned pairs, slow swell (25 ms attack), long decay.
    for name, amp in (("E6", 0.16), ("G6", 0.12), ("C7", 0.07)):
        f = note_hz(name)
        for detune in (-1.8, +1.8):
            add_tone(buf, 0.36, f + detune, [(1.0, 1.0, 0.38)],
                     attack=0.060, amp=amp, length=1.08)
    return normalise(apply_fades(buf, 0.004, 0.120), -3.0)


def sfx_streak():
    """Light sparkle: four very short high sine pings on a pentatonic run
    (G6, A6, D7, E7), 45 ms apart, each with a faint chorused twin (+3 Hz)
    and a 55 ms decay. Mixed at -6 dBFS peak so it sits under `correct`.
    ~420 ms."""
    buf = blank(0.42)
    pings = [("G6", 0.000, 0.70), ("A6", 0.045, 0.75),
             ("D7", 0.090, 0.85), ("E7", 0.135, 1.00)]
    for name, start, amp in pings:
        f = note_hz(name)
        add_tone(buf, start, f, [(1.0, 1.0, 0.055), (2.0, 0.08, 0.020)],
                 attack=0.004, amp=amp)
        add_tone(buf, start + 0.003, f + 3.0, [(1.0, 0.35, 0.070)],
                 attack=0.006, amp=amp)
    return normalise(apply_fades(buf, 0.004, 0.050), -6.0)


SOUNDS = {
    "correct": sfx_correct,
    "incorrect": sfx_incorrect,
    "complete": sfx_complete,
    "streak": sfx_streak,
}


def main(argv):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out_dir = argv[1] if len(argv) > 1 else os.path.join(root, "public", "sfx")
    os.makedirs(out_dir, exist_ok=True)
    for sid, fn in SOUNDS.items():
        path = os.path.join(out_dir, sid + ".wav")
        buf = fn()
        write_wav(path, buf)
        print("wrote %s (%d ms, %d bytes)" % (
            path, round(len(buf) * 1000 / SR), os.path.getsize(path)))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
