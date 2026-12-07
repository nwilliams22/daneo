# Answer sound effects

## Source and licence of record

Synthesised by `scripts/synth-sfx.py` in this repository; original work;
released under CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/).

No samples, recordings or third-party sounds are used. Every sound is built
from sine partials with exponential decays, and the script uses no randomness,
so it reproduces these files byte for byte.

## Regenerate and verify

```sh
python3 scripts/synth-sfx.py          # writes public/sfx/*.wav
python3 scripts/check-sfx.py [PNG_DIR] # checks levels, length, clicks; PNGs if matplotlib is installed
```

Both scripts need only the Python 3 standard library.

## Files

All files are 16-bit PCM, mono, 44100 Hz WAV.

| id | duration (ms) | peak (dBFS) | sample rate (Hz) | use |
| --- | --- | --- | --- | --- |
| `correct` | 360 | -3.0 | 44100 | right answer: rolled D major triad (D5, F#5, A5) on a soft mallet |
| `incorrect` | 320 | -6.0 | 44100 | wrong answer: two muted low tones falling a major third (A3, F3) |
| `complete` | 1450 | -3.0 | 44100 | lesson complete: C5-E5-G5-C6 arpeggio with a shimmer tail |
| `streak` | 420 | -6.0 | 44100 | streak / perfect lesson: four quick high pentatonic sparkles (G6, A6, D7, E7) |
