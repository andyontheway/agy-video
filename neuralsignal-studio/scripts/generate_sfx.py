#!/usr/bin/env python3
"""
Generate 12 clean synthetic SFX WAV files (44.1kHz, 16-bit mono)
using Python standard library only (wave, math, struct, random).

Usage:
    python3 scripts/generate_sfx.py              # skip non-empty existing files
    python3 scripts/generate_sfx.py --overwrite  # regenerate all 12 files
"""

from __future__ import annotations

import argparse
import math
import random
import struct
import wave
from pathlib import Path
from typing import Callable

SAMPLE_RATE = 44100
DEFAULT_OUT_DIR = Path(__file__).resolve().parent.parent / "remotion-engine" / "public" / "sfx"


def clamp16(x: float) -> int:
    v = int(round(x * 32767.0))
    return max(-32768, min(32767, v))


def apply_fade(samples: list[float], fade_in_sec: float = 0.008, fade_out_sec: float = 0.025) -> list[float]:
    n = len(samples)
    fi = min(n // 2, int(fade_in_sec * SAMPLE_RATE))
    fo = min(n // 2, int(fade_out_sec * SAMPLE_RATE))
    out = list(samples)
    for i in range(fi):
        out[i] *= i / max(1, fi)
    for i in range(fo):
        idx = n - 1 - i
        out[idx] *= i / max(1, fo)
    return out


def write_mono_wav(path: Path, samples: list[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    faded = apply_fade(samples)
    raw = struct.pack(f"<{len(faded)}h", *(clamp16(s) for s in faded))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(raw)


def gen_whoosh() -> list[float]:
    dur = 0.45
    n = int(dur * SAMPLE_RATE)
    rng = random.Random(101)
    lp1 = lp2 = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        u = i / max(1, n - 1)
        env = math.sin(math.pi * u) ** 1.5
        cutoff = 0.02 + 0.19 * math.sin(math.pi * u)
        w = rng.uniform(-1.0, 1.0)
        lp1 += cutoff * (w - lp1)
        lp2 += (cutoff * 0.7) * (lp1 - lp2)
        sub = 0.22 * math.sin(2.0 * math.pi * (95.0 - 40.0 * u) * t)
        out.append((lp2 * 1.5 + sub) * env * 0.55)
    return out


def gen_swoosh_fast() -> list[float]:
    dur = 0.22
    n = int(dur * SAMPLE_RATE)
    rng = random.Random(102)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        u = i / max(1, n - 1)
        env = math.sin(math.pi * u) ** 1.2
        cutoff = 0.05 + 0.35 * (math.sin(math.pi * u) ** 1.4)
        w = rng.uniform(-1.0, 1.0)
        lp += cutoff * (w - lp)
        sweep = 0.25 * math.sin(2.0 * math.pi * (420.0 - 260.0 * u) * t)
        out.append((lp * 1.3 + sweep) * env * 0.58)
    return out


def gen_impact() -> list[float]:
    dur = 0.55
    n = int(dur * SAMPLE_RATE)
    rng = random.Random(103)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        freq = 140.0 * math.exp(-t * 8.5) + 42.0
        body = math.sin(2.0 * math.pi * freq * t) * math.exp(-t * 5.2)
        punch = math.sin(2.0 * math.pi * 220.0 * t) * math.exp(-t * 28.0)
        lp += 0.12 * (rng.uniform(-1.0, 1.0) - lp)
        thump_noise = lp * math.exp(-t * 18.0) * 0.35
        out.append((body * 0.72 + punch * 0.35 + thump_noise) * 0.75)
    return out


def gen_pop() -> list[float]:
    dur = 0.12
    n = int(dur * SAMPLE_RATE)
    out: list[float] = []
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        u = i / max(1, n - 1)
        freq = 320.0 + 520.0 * math.exp(-t * 35.0)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        env = math.exp(-t * 32.0) * min(1.0, u / 0.05)
        out.append(math.sin(phase) * env * 0.7)
    return out


def gen_chime() -> list[float]:
    dur = 1.25
    n = int(dur * SAMPLE_RATE)
    partials = [
        (587.33, 0.35, 2.8),
        (880.00, 0.26, 3.3),
        (1108.73, 0.20, 3.8),
        (1318.51, 0.15, 4.2),
        (1479.98, 0.11, 4.8),
    ]
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        attack = min(1.0, t / 0.01)
        val = sum(amp * attack * math.exp(-t * dec) * math.sin(2.0 * math.pi * f * t) for f, amp, dec in partials)
        out.append(val * 0.58)
    return out


def gen_click() -> list[float]:
    dur = 0.055
    n = int(dur * SAMPLE_RATE)
    rng = random.Random(106)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 110.0)
        tone = (
            0.55 * math.sin(2.0 * math.pi * 1850.0 * t)
            + 0.30 * math.sin(2.0 * math.pi * 3100.0 * t)
            + 0.20 * rng.uniform(-1.0, 1.0) * math.exp(-t * 220.0)
        )
        out.append(tone * env * 0.65)
    return out


def gen_rise() -> list[float]:
    dur = 0.65
    n = int(dur * SAMPLE_RATE)
    out: list[float] = []
    phase = 0.0
    for i in range(n):
        u = i / max(1, n - 1)
        freq = 220.0 * (2.0 ** (u * 2.1))
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        env = math.sin(math.pi * u) ** 0.75 * (0.4 + 0.6 * u)
        sig = 0.65 * math.sin(phase) + 0.25 * math.sin(2.0 * phase)
        out.append(sig * env * 0.5)
    return out


def gen_glitch() -> list[float]:
    dur = 0.28
    n = int(dur * SAMPLE_RATE)
    rng = random.Random(108)
    out: list[float] = []
    slice_len = int(0.018 * SAMPLE_RATE)
    freq = 640.0
    gate = 1.0
    for i in range(n):
        if i % slice_len == 0:
            freq = rng.choice([280.0, 520.0, 880.0, 1340.0, 2100.0])
            gate = rng.choice([0.2, 0.9, 1.0, 0.0, 0.85])
        t = i / SAMPLE_RATE
        u = i / max(1, n - 1)
        sq = 1.0 if math.sin(2.0 * math.pi * freq * t) >= 0 else -1.0
        nz = rng.uniform(-0.5, 0.5)
        env = gate * (1.0 - 0.6 * u)
        out.append((sq * 0.55 + nz * 0.45) * env * 0.42)
    return out


def gen_error() -> list[float]:
    dur = 0.36
    n = int(dur * SAMPLE_RATE)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        # Two low descending muted buzzes
        if t < 0.16:
            lt = t
            f = 195.0
        elif t < 0.19:
            out.append(0.0)
            continue
        else:
            lt = t - 0.19
            f = 148.0
        env = math.exp(-lt * 10.0) * min(1.0, lt / 0.008)
        sig = 0.65 * math.sin(2.0 * math.pi * f * lt) + 0.28 * math.sin(2.0 * math.pi * f * 1.498 * lt)
        out.append(sig * env * 0.55)
    return out


def gen_success() -> list[float]:
    dur = 0.48
    n = int(dur * SAMPLE_RATE)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        # Two rising bright notes: C5 (523.25Hz) -> G5 (783.99Hz)
        v1 = 0.0
        v2 = 0.0
        if t >= 0.0:
            env1 = min(1.0, t / 0.008) * math.exp(-t * 8.5)
            v1 = (0.7 * math.sin(2.0 * math.pi * 523.25 * t) + 0.25 * math.sin(2.0 * math.pi * 1046.5 * t)) * env1
        if t >= 0.11:
            t2 = t - 0.11
            env2 = min(1.0, t2 / 0.008) * math.exp(-t2 * 5.8)
            v2 = (0.75 * math.sin(2.0 * math.pi * 783.99 * t2) + 0.25 * math.sin(2.0 * math.pi * 1567.98 * t2)) * env2
        out.append((v1 + v2) * 0.52)
    return out


def gen_typing() -> list[float]:
    dur = 0.34
    n = int(dur * SAMPLE_RATE)
    rng = random.Random(111)
    hits = [0.01, 0.075, 0.135, 0.205, 0.26]
    buf = [0.0] * n
    for idx, hit in enumerate(hits):
        start = int(hit * SAMPLE_RATE)
        base_f = 1350.0 + idx * 140.0
        click_n = int(0.035 * SAMPLE_RATE)
        for j in range(click_n):
            if start + j >= n:
                break
            lt = j / SAMPLE_RATE
            env = math.exp(-lt * 140.0)
            s = (0.55 * math.sin(2.0 * math.pi * base_f * lt) + 0.45 * rng.uniform(-1.0, 1.0) * math.exp(-lt * 220.0)) * env
            buf[start + j] += s * 0.55
    return buf


def gen_notification() -> list[float]:
    dur = 0.45
    n = int(dur * SAMPLE_RATE)
    out: list[float] = []
    for i in range(n):
        t = i / SAMPLE_RATE
        attack = min(1.0, t / 0.006)
        env = attack * math.exp(-t * 7.5)
        sig = (
            0.70 * math.sin(2.0 * math.pi * 1046.50 * t)
            + 0.22 * math.sin(2.0 * math.pi * 2093.00 * t)
            + 0.12 * math.sin(2.0 * math.pi * 1567.98 * t)
        )
        out.append(sig * env * 0.56)
    return out


GENERATORS: dict[str, Callable[[], list[float]]] = {
    "whoosh.wav": gen_whoosh,
    "swoosh_fast.wav": gen_swoosh_fast,
    "impact.wav": gen_impact,
    "pop.wav": gen_pop,
    "chime.wav": gen_chime,
    "click.wav": gen_click,
    "rise.wav": gen_rise,
    "glitch.wav": gen_glitch,
    "error.wav": gen_error,
    "success.wav": gen_success,
    "typing.wav": gen_typing,
    "notification.wav": gen_notification,
}


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 12 clean synthetic WAV SFX assets")
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR, help="Output SFX directory")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing non-empty WAV files")
    args = parser.parse_args()

    out_dir: Path = args.out_dir
    out_dir.mkdir(parents=True, exist_ok=True)

    created = 0
    skipped = 0
    for filename, fn in GENERATORS.items():
        target = out_dir / filename
        if not args.overwrite and target.exists() and target.stat().st_size > 0:
            print(f"  [SKIP] {filename} ({target.stat().st_size} bytes)")
            skipped += 1
            continue
        samples = fn()
        write_mono_wav(target, samples)
        print(f"  [GEN]  {filename} ({target.stat().st_size} bytes)")
        created += 1

    print(f"\nDone: {created} generated, {skipped} preserved in {out_dir}")


if __name__ == "__main__":
    main()
