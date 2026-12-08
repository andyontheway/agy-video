#!/usr/bin/env python3
"""
Local-First Asset & Audio Pipeline for VideoAntigravity.
- 100% local, zero paid API keys.
- Generates Vietnamese voiceovers via edge-tts (default: vi-VN-NamMinhNeural, rate=-5%)
  with optional offline voice-cloning branches (--tts-engine f5tts / xtts).
- Synthesizes pure-Python WAV SFX (whoosh, tick, chime) and editorial ambient pad (>= 65s).
- Measures exact MP3 durations via macOS /usr/bin/afinfo (with mutagen fallback).
- Scans public/media/<episode>/ to populate the Smart Media Manifest in episode JSON.
"""

from __future__ import annotations

import argparse
import array
import asyncio
import json
import math
import os
import random
import re
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any, Optional

import edge_tts
from mutagen import File as MutagenFile

ROOT_DIR = Path(__file__).resolve().parent.parent
EPISODES_DIR = ROOT_DIR / "src" / "data" / "episodes"
PUBLIC_DIR = ROOT_DIR / "public"

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}
VIDEO_EXTS = {".mp4", ".mov", ".webm"}
SAMPLE_RATE = 44100


def clamp_int16(value: float) -> int:
    if value > 32767.0:
        return 32767
    if value < -32768.0:
        return -32768
    return int(round(value))


def write_stereo_wav(path: Path, left: list[float], right: list[float], sample_rate: int = SAMPLE_RATE) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    interleaved = array.array("h")
    for l_sample, r_sample in zip(left, right):
        interleaved.append(clamp_int16(l_sample * 32767.0))
        interleaved.append(clamp_int16(r_sample * 32767.0))

    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)  # 16-bit PCM
        wf.setframerate(sample_rate)
        wf.writeframes(interleaved.tobytes())


def synthesize_whoosh(path: Path) -> None:
    """Warm editorial transition swoosh (~0.45s)."""
    duration = 0.45
    n_samples = int(duration * SAMPLE_RATE)
    rng = random.Random(42)
    lp1 = 0.0
    lp2 = 0.0
    left: list[float] = []
    right: list[float] = []

    for i in range(n_samples):
        t = i / SAMPLE_RATE
        u = i / max(1, n_samples - 1)
        # Smooth bell envelope peaking around 42%
        env = math.sin(math.pi * u) ** 1.6
        # Time-varying low-pass cutoff creating air sweep sensation
        cutoff = 0.02 + 0.18 * math.sin(math.pi * u)
        white = rng.uniform(-1.0, 1.0)
        lp1 = lp1 + cutoff * (white - lp1)
        lp2 = lp2 + (cutoff * 0.7) * (lp1 - lp2)
        # Subtle warm low-end body
        sub = 0.22 * math.sin(2.0 * math.pi * (95.0 - 40.0 * u) * t)
        sig = (lp2 * 1.45 + sub) * env * 0.55
        # Slight stereo air spread
        pan_offset = 0.06 * math.sin(2.0 * math.pi * 2.2 * t)
        left.append(sig * (1.0 - pan_offset))
        right.append(sig * (1.0 + pan_offset))

    write_stereo_wav(path, left, right)


def synthesize_tick(path: Path) -> None:
    """Crisp UI metric tick (~0.06s)."""
    duration = 0.06
    n_samples = int(duration * SAMPLE_RATE)
    left: list[float] = []
    right: list[float] = []

    for i in range(n_samples):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 95.0)
        # Clean pitched wood/glass click + tiny transient
        tone = (
            0.65 * math.sin(2.0 * math.pi * 1650.0 * t)
            + 0.35 * math.sin(2.0 * math.pi * 2480.0 * t)
        )
        sig = tone * env * 0.55
        left.append(sig)
        right.append(sig)

    write_stereo_wav(path, left, right)


def synthesize_chime(path: Path) -> None:
    """Warm editorial Must-Try harmonic bell chime (~1.3s)."""
    duration = 1.30
    n_samples = int(duration * SAMPLE_RATE)
    # Dmaj9 warm voicing (Hz)
    partials = [
        (587.33, 0.34, 2.8),   # D5
        (880.00, 0.25, 3.3),   # A5
        (1108.73, 0.20, 3.8),  # C#6
        (1318.51, 0.16, 4.2),  # E6
        (1479.98, 0.12, 4.8),  # F#6
    ]
    left: list[float] = []
    right: list[float] = []

    for i in range(n_samples):
        t = i / SAMPLE_RATE
        attack = min(1.0, t / 0.012)
        val_l = 0.0
        val_r = 0.0
        for idx, (freq, amp, decay) in enumerate(partials):
            env = attack * math.exp(-t * decay)
            # Gentle stereo detune for warmth
            s_l = math.sin(2.0 * math.pi * (freq - 0.35 * idx) * t) * amp * env
            s_r = math.sin(2.0 * math.pi * (freq + 0.35 * idx) * t) * amp * env
            val_l += s_l
            val_r += s_r
        left.append(val_l * 0.55)
        right.append(val_r * 0.55)

    write_stereo_wav(path, left, right)


def synthesize_ambient_pad(path: Path, duration: float = 68.0) -> None:
    """
    Pure-Python warm documentary ambient pad (>= 65s).
    Slow evolving D-minor/D-add9 editorial drone with gentle harmonic swells.
    Uses 22050 Hz internally or 44100 Hz with fast math for quick generation.
    """
    sr = 44100
    n_samples = int(duration * sr)
    path.parent.mkdir(parents=True, exist_ok=True)

    # Precompute constants outside loop for speed (~1.5s for 68s audio)
    two_pi = 2.0 * math.pi
    f_root = 73.42     # D2 warm sub
    f_fifth = 110.00   # A2
    f_ninth = 164.81   # E3
    f_third = 174.61   # F3
    f_high = 220.00    # A3

    w_root = two_pi * f_root / sr
    w_fifth = two_pi * f_fifth / sr
    w_ninth = two_pi * f_ninth / sr
    w_third_l = two_pi * (f_third - 0.18) / sr
    w_third_r = two_pi * (f_third + 0.18) / sr
    w_high_l = two_pi * (f_high + 0.25) / sr
    w_high_r = two_pi * (f_high - 0.25) / sr
    w_lfo1 = two_pi * 0.065 / sr
    w_lfo2 = two_pi * 0.11 / sr

    fade_samples = int(2.5 * sr)
    sin = math.sin
    interleaved = array.array("h")

    for i in range(n_samples):
        # Fade in / fade out envelope
        env = 1.0
        if i < fade_samples:
            env = i / fade_samples
        elif i > n_samples - fade_samples:
            env = (n_samples - i) / fade_samples

        lfo1 = 0.5 + 0.5 * sin(w_lfo1 * i)
        lfo2 = 0.5 + 0.5 * sin(w_lfo2 * i)

        base = 0.34 * sin(w_root * i) + 0.24 * sin(w_fifth * i)
        mid = (0.16 + 0.08 * lfo1) * sin(w_ninth * i)

        l_sig = (base + mid + (0.13 + 0.07 * lfo2) * sin(w_third_l * i) + 0.08 * lfo1 * sin(w_high_l * i)) * env * 0.52
        r_sig = (base + mid + (0.13 + 0.07 * lfo2) * sin(w_third_r * i) + 0.08 * lfo1 * sin(w_high_r * i)) * env * 0.52

        interleaved.append(clamp_int16(l_sig * 32767.0))
        interleaved.append(clamp_int16(r_sig * 32767.0))

    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(interleaved.tobytes())


async def generate_edge_tts_audio(
    text: str,
    out_path: Path,
    voice: str = "vi-VN-NamMinhNeural",
    rate: str = "-5%",
    retries: int = 3,
) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    last_err: Optional[Exception] = None
    for attempt in range(1, retries + 1):
        try:
            communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
            await communicate.save(str(out_path))
            return
        except Exception as err:
            last_err = err
            if attempt < retries:
                await asyncio.sleep(1.0 * attempt)
    if last_err is not None:
        raise last_err


def generate_cloned_voice_audio(
    engine: str,
    text: str,
    out_path: Path,
    voice_sample: Path,
) -> None:
    """
    Offline local voice-cloning hook (F5-TTS or Coqui XTTS-v2) using public/voice_sample.wav.
    Requires optional local models/packages installed separately by user.
    """
    if not voice_sample.exists():
        raise FileNotFoundError(
            f"Voice sample not found at '{voice_sample}'. "
            "Place a clean 5-15s WAV recording at public/voice_sample.wav to use local voice cloning."
        )

    out_path.parent.mkdir(parents=True, exist_ok=True)

    if engine == "f5tts":
        # Example CLI invocation for F5-TTS local inference:
        # pip install f5-tts
        cmd = [
            sys.executable,
            "-m",
            "f5_tts.infer.infer_cli",
            "--ref_audio",
            str(voice_sample),
            "--gen_text",
            text,
            "--output_file",
            str(out_path),
        ]
        subprocess.run(cmd, check=True)
    elif engine == "xtts":
        # Example local XTTS-v2 inference (pip install TTS):
        # from TTS.api import TTS
        # tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2")
        # tts.tts_to_file(text=text, speaker_wav=str(voice_sample), language="vi", file_path=str(out_path))
        raise RuntimeError(
            "XTTS-v2 local branch selected. Install Coqui TTS (`pip install TTS`) and uncomment the XTTS inference block in scripts/generate_assets.py."
        )
    else:
        raise ValueError(f"Unsupported TTS engine: {engine}")


def measure_audio_duration_sec(audio_path: Path) -> float:
    """
    Measure exact audio duration using macOS /usr/bin/afinfo first,
    with mutagen fallback for cross-platform reliability.
    """
    afinfo_bin = Path("/usr/bin/afinfo")
    if afinfo_bin.exists():
        try:
            proc = subprocess.run(
                [str(afinfo_bin), str(audio_path)],
                capture_output=True,
                text=True,
                check=True,
            )
            match = re.search(r"estimated duration:\s*([0-9]+(?:\.[0-9]+)?)\s*sec", proc.stdout)
            if match:
                return float(match.group(1))
        except subprocess.SubprocessError:
            pass

    parsed = MutagenFile(str(audio_path))
    if parsed is not None and getattr(parsed, "info", None) is not None:
        return float(parsed.info.length)

    raise RuntimeError(f"Could not determine audio duration for {audio_path}")


def find_brand_assets(episode_id: str) -> tuple[Optional[str], Optional[str]]:
    """
    Detect logo.* -> brandLogo and banner.* -> brandBanner inside public/media/<episode_id>/.
    """
    media_dir = PUBLIC_DIR / "media" / episode_id
    if not media_dir.exists():
        return None, None

    brand_logo: Optional[str] = None
    brand_banner: Optional[str] = None

    for candidate in sorted(media_dir.iterdir()):
        if not candidate.is_file() or candidate.name.startswith("."):
            continue
        stem = candidate.stem.lower()
        ext = candidate.suffix.lower()
        if ext not in IMAGE_EXTS:
            continue
        if stem == "logo" and brand_logo is None:
            brand_logo = f"media/{episode_id}/{candidate.name}"
        elif stem == "banner" and brand_banner is None:
            brand_banner = f"media/{episode_id}/{candidate.name}"

    return brand_logo, brand_banner


def find_scene_media(episode_id: str, scene_id: str) -> Optional[dict[str, str]]:
    """
    Scan public/media/<episode_id>/ for files matching scene<id>_* or scene_<id>_*.
    Excludes brand assets (logo.* / banner.*).
    Returns {"type": "video" | "image", "src": "media/<episode_id>/<filename>"} or None.
    """
    media_dir = PUBLIC_DIR / "media" / episode_id
    if not media_dir.exists():
        return None

    prefixes = (f"scene{scene_id}_", f"scene_{scene_id}_")
    candidates = sorted(
        p for p in media_dir.iterdir()
        if p.is_file()
        and not p.name.startswith(".")
        and p.stem.lower() not in {"logo", "banner"}
        and p.name.lower().startswith(prefixes)
    )

    for candidate in candidates:
        ext = candidate.suffix.lower()
        if ext in VIDEO_EXTS:
            return {"type": "video", "src": f"media/{episode_id}/{candidate.name}"}
        if ext in IMAGE_EXTS:
            return {"type": "image", "src": f"media/{episode_id}/{candidate.name}"}

    return None


def resolve_episode_path(episode_id: str) -> Path:
    """Resolve src/data/episodes/<episode_id>.json or fallback to <episode_id>_*.json."""
    direct = EPISODES_DIR / f"{episode_id}.json"
    if direct.exists():
        return direct
    matches = sorted(EPISODES_DIR.glob(f"{episode_id}_*.json"))
    if matches:
        return matches[0]
    raise FileNotFoundError(f"Episode JSON not found for '{episode_id}' in {EPISODES_DIR}")


async def process_episode(
    episode_id: str,
    tts_engine: str,
    voice_sample: Path,
    skip_sfx: bool,
    skip_tts: bool = False,
) -> None:
    episode_path = resolve_episode_path(episode_id)

    with episode_path.open("r", encoding="utf-8") as f:
        episode: dict[str, Any] = json.load(f)

    asset_id = str(episode.get("id") or episode_id)
    fps = int(episode.get("fps", 30))
    transition_frames = int(episode.get("transitionFrames", 15))
    voice_rate = str(episode.get("voiceRate") or "-5%")

    if not skip_sfx:
        print("Synthesizing local SFX & ambient pad (pure Python WAV)...")
        synthesize_whoosh(PUBLIC_DIR / "audio" / "sfx" / "whoosh.wav")
        synthesize_tick(PUBLIC_DIR / "audio" / "sfx" / "tick.wav")
        synthesize_chime(PUBLIC_DIR / "audio" / "sfx" / "chime.wav")
        synthesize_ambient_pad(PUBLIC_DIR / "audio" / "music" / "ambient_pad.wav", duration=68.0)

    vo_dir = PUBLIC_DIR / "audio" / "vo" / asset_id
    vo_dir.mkdir(parents=True, exist_ok=True)

    # Remove stale scene_*.mp3 files not belonging to current scene IDs
    valid_audio_names = {f"scene_{scene['id']}.mp3" for scene in episode["scenes"]}
    for stale_file in vo_dir.glob("scene_*.mp3"):
        if stale_file.name not in valid_audio_names:
            stale_file.unlink()
            print(f"Removed stale VO asset: {stale_file.relative_to(ROOT_DIR)}")

    brand_logo, brand_banner = find_brand_assets(asset_id)
    episode["brandLogo"] = brand_logo
    episode["brandBanner"] = brand_banner

    print(f"Generating voiceovers for '{asset_id}' using engine='{tts_engine}' (skip_tts={skip_tts})...")
    for scene in episode["scenes"]:
        scene_id = str(scene["id"])
        narration = (scene.get("narration") or scene.get("voiceover") or "").strip()
        if not narration:
            raise ValueError(f"Scene '{scene_id}' in '{asset_id}' is missing narration/voiceover text.")
        rel_audio_src = f"audio/vo/{asset_id}/scene_{scene_id}.mp3"
        abs_audio_path = PUBLIC_DIR / rel_audio_src

        if not (skip_tts and abs_audio_path.exists()):
            if tts_engine == "edge":
                await generate_edge_tts_audio(narration, abs_audio_path, rate=voice_rate)
            else:
                generate_cloned_voice_audio(tts_engine, narration, abs_audio_path, voice_sample)

        duration_sec = measure_audio_duration_sec(abs_audio_path)
        duration_frames = math.ceil(duration_sec * fps) + transition_frames
        media_entry = find_scene_media(asset_id, scene_id)

        scene["narration"] = narration
        scene["audioSrc"] = rel_audio_src
        scene["audioDurationSec"] = round(duration_sec, 3)
        scene["durationInFrames"] = duration_frames
        scene["media"] = media_entry

    with episode_path.open("w", encoding="utf-8") as f:
        json.dump(episode, f, ensure_ascii=False, indent=2)
        f.write("\n")

    # Summary report
    scenes = episode["scenes"]
    sum_scene_frames = sum(int(s["durationInFrames"]) for s in scenes)
    overlap_frames = max(0, len(scenes) - 1) * transition_frames
    effective_frames = sum_scene_frames - overlap_frames

    print("\n--- Episode Asset Sync Summary ---")
    for s in scenes:
        media_label = s["media"]["src"] if s["media"] else "Vector/3D Fallback"
        print(
            f"  Scene {s['id']}: VO={s['audioDurationSec']:.2f}s | "
            f"Frames={s['durationInFrames']} | Media={media_label}"
        )
    print(f"  Sum of scene frames : {sum_scene_frames} ({sum_scene_frames / fps:.2f}s)")
    print(f"  Effective timeline  : {effective_frames} frames ({effective_frames / fps:.2f}s @ {fps}fps)")
    print(f"  Updated JSON        : {episode_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="VideoAntigravity local audio & media pipeline")
    parser.add_argument("--episode", default="ep01", help="Episode ID matching src/data/episodes/<id>.json")
    parser.add_argument(
        "--tts-engine",
        choices=["edge", "f5tts", "xtts"],
        default="edge",
        help="TTS backend: edge (free edge-tts) or offline voice cloning (f5tts/xtts)",
    )
    parser.add_argument(
        "--voice-sample",
        default=str(PUBLIC_DIR / "voice_sample.wav"),
        help="Reference WAV path for local voice cloning engines",
    )
    parser.add_argument("--skip-sfx", action="store_true", help="Skip regenerating SFX & ambient WAVs")
    parser.add_argument("--skip-tts", action="store_true", help="Skip regenerating existing VO MP3s (re-sync media & durations)")
    args = parser.parse_args()

    asyncio.run(
        process_episode(
            episode_id=args.episode,
            tts_engine=args.tts_engine,
            voice_sample=Path(args.voice_sample),
            skip_sfx=args.skip_sfx,
            skip_tts=args.skip_tts,
        )
    )


if __name__ == "__main__":
    main()
