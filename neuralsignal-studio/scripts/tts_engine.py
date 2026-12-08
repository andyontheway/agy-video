#!/usr/bin/env python3
"""Hybrid TTS Engine for NeuralSignal Studio.

Features:
- Persistent scene-level disk cache (`neuralsignal-studio/cache/tts/<sha256>.mp3` + `.json`)
  keyed by `(engine, voice_id, tone_preset, rate_pct, normalized_text)`.
- Concurrent Edge-TTS (`asyncio.Semaphore(3)`) ALWAYS called at `rate='+0%'`, `pitch='+0Hz'`
  to avoid Microsoft Edge `NoAudioReceived` rejections on non-zero SSML rate/pitch.
- Local ffmpeg `atempo` speed adjustment and `VoiceTonePreset` EQ/dynamics shaping
  (`natural`, `podcast_warm`, `energetic`, `crisp`).
- Local offline Piper Neural TTS (`piper-tts` + `onnxruntime`) both as primary voices
  (`piper:vi_VN-vais1000-medium`, etc.) and as automatic neural fallback before macOS `say`.
- Supports batch episode/scenes JSON, `--preview`, `--prewarm-only`, and `--cache-status`.
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import wave
from pathlib import Path
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
STUDIO_DIR = SCRIPT_DIR.parent
DEFAULT_CACHE_DIR = STUDIO_DIR / "cache" / "tts"
DEFAULT_MODELS_DIR = STUDIO_DIR / "models" / "piper"

PIPER_FALLBACK_VI = "vi_VN-vais1000-medium"
PIPER_FALLBACK_VI_MALE = "vi_VN-vivos-x_low"
PIPER_FALLBACK_VI_MALE_SPK_ID = 8  # VIVOSSPK21 (~135Hz male)
PIPER_FALLBACK_EN = "en_US-lessac-medium"

MALE_VOICE_HINTS = (
    "NamMinh",
    "Andrew",
    "Brian",
    "William",
    "Remy",
    "Hyunsu",
    "ryan",
)

VALID_TONES = {"natural", "podcast_warm", "energetic", "crisp"}


def normalize_text(text: str) -> str:
    return " ".join(text.strip().split())


def parse_rate_pct(rate_val: Any) -> int:
    if isinstance(rate_val, (int, float)):
        return int(round(float(rate_val)))
    s = str(rate_val or "+0%").strip().replace("%", "").replace("+", "")
    try:
        return int(round(float(s)))
    except ValueError:
        return 0


def resolve_engine_and_voice(voice_id: str) -> tuple[str, str]:
    v = (voice_id or "vi-VN-NamMinhNeural").strip()
    if v.startswith("piper:"):
        return "piper", v[len("piper:") :]
    return "edge", v


def make_cache_key(
    engine: str,
    voice_id: str,
    tone_preset: str,
    rate_pct: int,
    text: str,
) -> str:
    norm = normalize_text(text)
    payload = f"{engine}|{voice_id}|{tone_preset}|{rate_pct}|{norm}"
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def build_atempo_filters(tempo: float) -> list[str]:
    """Build chained atempo filters supporting any tempo in [0.25, 4.0]."""
    t = max(0.5, min(2.5, tempo))
    if abs(t - 1.0) <= 0.02:
        return []
    filters: list[str] = []
    while t > 2.0:
        filters.append("atempo=2.0")
        t /= 2.0
    while t < 0.5:
        filters.append("atempo=0.5")
        t /= 0.5
    filters.append(f"atempo={t:.4f}")
    return filters


def build_audio_filter(rate_pct: int, tone: str) -> str:
    tempo = max(0.5, min(2.2, 1.0 + rate_pct / 100.0))
    chain: list[str] = ["aformat=sample_rates=44100:channel_layouts=stereo"]
    chain.extend(build_atempo_filters(tempo))

    if tone == "podcast_warm":
        chain.extend(
            [
                "equalizer=f=180:t=q:w=1.2:g=3.0",
                "equalizer=f=4500:t=q:w=1.5:g=-1.5",
                "acompressor=threshold=-18dB:ratio=2.5:attack=10:release=100",
            ]
        )
    elif tone == "energetic":
        chain.extend(
            [
                "equalizer=f=250:t=q:w=1.2:g=1.5",
                "equalizer=f=3200:t=q:w=1.2:g=3.2",
                "acompressor=threshold=-16dB:ratio=3.0:attack=5:release=80",
            ]
        )
    elif tone == "crisp":
        chain.extend(
            [
                "highpass=f=90",
                "equalizer=f=2800:t=q:w=1.3:g=3.5",
                "equalizer=f=6000:t=q:w=1.5:g=2.0",
            ]
        )

    chain.append("loudnorm=I=-16:TP=-1.5:LRA=11")
    chain.append("aresample=44100")
    chain.append("aformat=sample_rates=44100:channel_layouts=stereo")
    return ",".join(chain)


def probe_duration(path: Path) -> float:
    r = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(r.stdout.strip())


def postprocess_to_mp3(raw_path: Path, out_mp3: Path, rate_pct: int, tone: str) -> float:
    afilt = build_audio_filter(rate_pct, tone)
    tmp_mp3 = out_mp3.with_suffix(".tmp.mp3")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(raw_path),
            "-filter:a",
            afilt,
            "-codec:a",
            "libmp3lame",
            "-q:a",
            "2",
            str(tmp_mp3),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.PIPE,
    )
    tmp_mp3.replace(out_mp3)
    return probe_duration(out_mp3)


class PiperSynthesizer:
    """Lazy-loading in-process Piper voice cache."""

    def __init__(self, models_dir: Path) -> None:
        self.models_dir = models_dir
        self._voices: dict[str, Any] = {}

    def is_available(self, model_name: str) -> bool:
        onnx_path = self.models_dir / f"{model_name}.onnx"
        return onnx_path.exists()

    def _get_voice(self, model_name: str) -> Any:
        if model_name not in self._voices:
            from piper import PiperVoice  # type: ignore

            onnx_path = self.models_dir / f"{model_name}.onnx"
            if not onnx_path.exists():
                raise FileNotFoundError(f"Missing Piper model: {onnx_path}")
            self._voices[model_name] = PiperVoice.load(str(onnx_path))
        return self._voices[model_name]

    def synthesize_wav(
        self,
        text: str,
        model_name: str,
        wav_path: Path,
        speaker_id: int | None = None,
    ) -> None:
        voice = self._get_voice(model_name)
        syn_cfg = None
        if speaker_id is not None:
            from piper.config import SynthesisConfig  # type: ignore

            syn_cfg = SynthesisConfig(speaker_id=speaker_id)
        with wave.open(str(wav_path), "wb") as wf:
            voice.synthesize_wav(text, wf, syn_config=syn_cfg)


def split_edge_chunks(text: str, max_chars: int = 210) -> list[str]:
    """Split long narration at punctuation boundaries so Edge-TTS avoids WS timeouts."""
    norm = normalize_text(text)
    if len(norm) <= max_chars:
        return [norm]
    parts = [p.strip() for p in re.split(r"(?<=[.!?;:])\s+", norm) if p.strip()]
    chunks: list[str] = []
    buf = ""
    for part in parts:
        if buf and len(buf) + 1 + len(part) > max_chars:
            chunks.append(buf)
            buf = part
        elif not buf and len(part) > max_chars:
            # Further split very long single sentences at commas/dashes
            subparts = [sp.strip() for sp in re.split(r"(?<=[,—–])\s+", part) if sp.strip()]
            subbuf = ""
            for sp in subparts:
                if subbuf and len(subbuf) + 1 + len(sp) > max_chars:
                    chunks.append(subbuf)
                    subbuf = sp
                else:
                    subbuf = f"{subbuf} {sp}".strip() if subbuf else sp
            if subbuf:
                buf = subbuf
        else:
            buf = f"{buf} {part}".strip() if buf else part
    if buf:
        chunks.append(buf)
    return chunks or [norm]


async def synth_edge_single(text: str, voice: str, out_mp3: Path, max_attempts: int = 6) -> bool:
    import edge_tts  # type: ignore

    for attempt in range(max_attempts):
        try:
            # Always use neutral rate & pitch on Edge SSML to prevent NoAudioReceived
            comm = edge_tts.Communicate(
                text=text, voice=voice, rate="+0%", pitch="+0Hz"
            )
            await asyncio.wait_for(comm.save(str(out_mp3)), timeout=35.0)
            if out_mp3.exists() and out_mp3.stat().st_size > 200:
                return True
        except Exception as exc:
            print(
                f"edge-tts ({voice}) thử {attempt + 1}/{max_attempts}: {exc}",
                flush=True,
            )
            await asyncio.sleep(min(5.0, 1.0 + attempt * 0.9))
    return False


async def synth_edge_raw(text: str, voice: str, out_mp3: Path, max_attempts: int = 6) -> bool:
    chunks = split_edge_chunks(text, max_chars=210)
    if len(chunks) <= 1:
        return await synth_edge_single(text, voice, out_mp3, max_attempts=max_attempts)

    chunk_files: list[Path] = []
    try:
        for ci, chunk in enumerate(chunks):
            cpath = out_mp3.with_name(f"{out_mp3.stem}_part{ci}{out_mp3.suffix}")
            if ci > 0:
                await asyncio.sleep(0.35)
            ok = await synth_edge_single(chunk, voice, cpath, max_attempts=max_attempts)
            if not ok:
                return False
            chunk_files.append(cpath)

        inputs: list[str] = []
        for cf in chunk_files:
            inputs.extend(["-i", str(cf)])
        concat_in = "".join(f"[{i}:a]" for i in range(len(chunk_files)))
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                *inputs,
                "-filter_complex",
                f"{concat_in}concat=n={len(chunk_files)}:v=0:a=1[outa]",
                "-map",
                "[outa]",
                "-codec:a",
                "libmp3lame",
                "-q:a",
                "2",
                str(out_mp3),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )
        return out_mp3.exists() and out_mp3.stat().st_size > 200
    finally:
        for cf in chunk_files:
            cf.unlink(missing_ok=True)


def synth_macos_say_raw(text: str, voice_id: str, out_aiff: Path) -> None:
    is_vi = "vi-VN" in voice_id or "vi_VN" in voice_id or any(ord(c) > 127 for c in text)
    mac_voice = "Linh" if is_vi else "Samantha"
    subprocess.run(
        ["/usr/bin/say", "-v", mac_voice, "-o", str(out_aiff), text],
        check=True,
    )


def is_male_voice(voice_id: str) -> bool:
    return any(h in voice_id for h in MALE_VOICE_HINTS)


def pick_piper_fallback(text: str, requested_voice: str) -> tuple[str, int | None]:
    if requested_voice.startswith("en_US") or requested_voice.startswith("en-US"):
        # Multilingual voices still speak Vietnamese text when text contains non-ASCII
        if all(ord(c) < 128 for c in text):
            return PIPER_FALLBACK_EN, None
    if is_male_voice(requested_voice):
        return PIPER_FALLBACK_VI_MALE, PIPER_FALLBACK_VI_MALE_SPK_ID
    return PIPER_FALLBACK_VI, None


def load_scenes_from_input(
    input_path: Path,
    default_voice: str | None,
    default_rate: str | None,
    default_tone: str | None,
) -> tuple[list[dict[str, Any]], str, int, str]:
    raw = json.loads(input_path.read_text(encoding="utf-8"))

    if isinstance(raw, list):
        rate_pct = parse_rate_pct(default_rate or "+0%")
        tone = (default_tone or "natural").strip().lower()
        if tone not in VALID_TONES:
            tone = "natural"
        fallback_voice = default_voice or "vi-VN-NamMinhNeural"
        scenes = []
        for idx, item in enumerate(raw):
            txt = normalize_text(str(item.get("text") or item.get("voiceover") or ""))
            if not txt:
                continue
            scenes.append(
                {
                    "index": int(item.get("index", idx)),
                    "text": txt,
                    "voice": str(item.get("voice") or fallback_voice),
                    "tone": str(item.get("tone") or tone),
                    "rate_pct": parse_rate_pct(
                        item.get("rate_pct", item.get("rate", rate_pct))
                    ),
                }
            )
        return scenes, fallback_voice, rate_pct, tone

    if isinstance(raw, dict):
        audio_cfg = raw.get("audio") or {}
        ep_voice = str(
            default_voice
            or audio_cfg.get("voice_id")
            or "vi-VN-NamMinhNeural"
        )
        ep_rate = parse_rate_pct(
            default_rate if default_rate is not None else audio_cfg.get("voice_rate", "+60%")
        )
        ep_tone = str(
            default_tone or audio_cfg.get("voice_tone") or "natural"
        ).strip().lower()
        if ep_tone not in VALID_TONES:
            ep_tone = "natural"

        scenes = []
        for idx, s in enumerate(raw.get("scenes") or []):
            txt = normalize_text(str(s.get("voiceover") or ""))
            if not txt:
                continue
            v = str(s.get("voice_override") or ep_voice)
            scenes.append(
                {
                    "index": idx,
                    "text": txt,
                    "voice": v,
                    "tone": ep_tone,
                    "rate_pct": ep_rate,
                }
            )
        return scenes, ep_voice, ep_rate, ep_tone

    raise ValueError(f"Unsupported JSON format in {input_path}")


def read_cached_scene(cache_dir: Path, key: str) -> tuple[Path, float] | None:
    mp3_path = cache_dir / f"{key}.mp3"
    meta_path = cache_dir / f"{key}.json"
    if not mp3_path.exists() or mp3_path.stat().st_size < 200:
        return None
    if meta_path.exists():
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            if str(meta.get("engine", "")).startswith("piper-fallback:"):
                return None
            dur = float(meta["duration_sec"])
            if dur > 0:
                return mp3_path, dur
        except Exception:
            pass
    try:
        dur = probe_duration(mp3_path)
        meta_path.write_text(
            json.dumps({"duration_sec": dur}, indent=2), encoding="utf-8"
        )
        return mp3_path, dur
    except Exception:
        return None


def write_cache_meta(
    cache_dir: Path,
    key: str,
    duration_sec: float,
    engine: str,
    voice_id: str,
    tone: str,
    rate_pct: int,
) -> None:
    meta_path = cache_dir / f"{key}.json"
    meta = {
        "duration_sec": round(duration_sec, 4),
        "engine": engine,
        "voice_id": voice_id,
        "tone_preset": tone,
        "rate_pct": rate_pct,
    }
    meta_path.write_text(json.dumps(meta, indent=2), encoding="utf-8")


async def synthesize_scene(
    item: dict[str, Any],
    cache_dir: Path,
    piper_synth: PiperSynthesizer,
    edge_sem: asyncio.Semaphore,
    tmp_dir: Path,
    force_refresh: bool = False,
    strict_voice: bool = False,
) -> tuple[int, Path, float, bool, str]:
    idx = item["index"]
    text = item["text"]
    raw_voice = item["voice"]
    tone = item["tone"]
    rate_pct = item["rate_pct"]

    engine, voice_id = resolve_engine_and_voice(raw_voice)
    key = make_cache_key(engine, voice_id, tone, rate_pct, text)

    cached = None if force_refresh else read_cached_scene(cache_dir, key)
    if cached is not None:
        mp3_path, dur = cached
        print(f"CACHE_HIT:{idx}:{key[:12]}", flush=True)
        return idx, mp3_path, dur, True, f"{engine}:{voice_id}"

    out_mp3 = cache_dir / f"{key}.mp3"

    if engine == "piper":
        raw_wav = tmp_dir / f"piper_{idx}_{key[:8]}.wav"
        await asyncio.to_thread(piper_synth.synthesize_wav, text, voice_id, raw_wav)
        dur = await asyncio.to_thread(postprocess_to_mp3, raw_wav, out_mp3, rate_pct, tone)
        write_cache_meta(cache_dir, key, dur, "piper", voice_id, tone, rate_pct)
        print(f"SYNTH_OK:{idx}:piper:{voice_id}", flush=True)
        return idx, out_mp3, dur, False, f"piper:{voice_id}"

    # Cloud Edge-TTS serialized through edge_sem with gentle pacing to avoid 1006 throttling
    raw_edge_mp3 = tmp_dir / f"edge_{idx}_{key[:8]}.mp3"
    async with edge_sem:
        if idx > 0:
            await asyncio.sleep(0.60)
        ok = await synth_edge_raw(text, voice_id, raw_edge_mp3, max_attempts=6)

    if ok:
        dur = await asyncio.to_thread(postprocess_to_mp3, raw_edge_mp3, out_mp3, rate_pct, tone)
        write_cache_meta(cache_dir, key, dur, "edge", voice_id, tone, rate_pct)
        print(f"SYNTH_OK:{idx}:edge:{voice_id}", flush=True)
        return idx, out_mp3, dur, False, f"edge:{voice_id}"

    if strict_voice:
        raise RuntimeError(
            f"STRICT_VOICE_ERROR: Scene {idx + 1} không tải được giọng '{voice_id}' từ Edge-TTS sau nhiều lần thử (đã chặn trộn giọng khác)."
        )

    # Fallback 1 (Cloud Male Backup): if NamMinhNeural is temporarily rate-limited, try BrianMultilingualNeural
    if voice_id == "vi-VN-NamMinhNeural":
        alt_voice = "en-US-BrianMultilingualNeural"
        print(
            f"⚠️ Edge {voice_id} tạm nghẽn ở scene {idx + 1}, thử giọng nam dự phòng ({alt_voice})...",
            flush=True,
        )
        alt_mp3 = tmp_dir / f"edge_alt_{idx}.mp3"
        async with edge_sem:
            ok_alt = await synth_edge_raw(text, alt_voice, alt_mp3, max_attempts=2)
        if ok_alt:
            alt_key = make_cache_key("edge", alt_voice, tone, rate_pct, text)
            alt_cache_mp3 = cache_dir / f"{alt_key}.mp3"
            dur = await asyncio.to_thread(postprocess_to_mp3, alt_mp3, alt_cache_mp3, rate_pct, tone)
            write_cache_meta(cache_dir, alt_key, dur, "edge", alt_voice, tone, rate_pct)
            print(f"SYNTH_OK:{idx}:edge-fallback:{alt_voice}", flush=True)
            return idx, alt_cache_mp3, dur, False, f"edge-fallback:{alt_voice}"

    # Fallback 2: Local Piper Neural (offline, fast, natural; matches male/female gender) — NEVER overwrite Edge cache key
    fb_model, fb_spk = pick_piper_fallback(text, voice_id)
    if piper_synth.is_available(fb_model):
        spk_tag = f"#{fb_spk}" if fb_spk is not None else ""
        print(
            f"⚠️ Edge-TTS không khả dụng ở scene {idx + 1}, tạm dùng Piper Neural ({fb_model}{spk_tag})...",
            flush=True,
        )
        fb_key = make_cache_key("piper", f"{fb_model}{spk_tag}", tone, rate_pct, text)
        fb_cached = read_cached_scene(cache_dir, fb_key)
        if fb_cached is not None:
            fb_mp3, dur = fb_cached
        else:
            fb_mp3 = cache_dir / f"{fb_key}.mp3"
            raw_wav = tmp_dir / f"piper_fb_{idx}_{fb_key[:8]}.wav"
            await asyncio.to_thread(piper_synth.synthesize_wav, text, fb_model, raw_wav, fb_spk)
            dur = await asyncio.to_thread(postprocess_to_mp3, raw_wav, fb_mp3, rate_pct, tone)
            write_cache_meta(cache_dir, fb_key, dur, "piper", f"{fb_model}{spk_tag}", tone, rate_pct)

        print(f"SYNTH_OK:{idx}:piper-fallback:{fb_model}{spk_tag}", flush=True)
        return idx, fb_mp3, dur, False, f"piper-fallback:{fb_model}{spk_tag}"

    # Fallback 2: macOS offline say (only when both Edge and Piper are unavailable)
    print(f"⚠️ Cả Edge & Piper đều lỗi, dùng macOS say ở scene {idx + 1}...", flush=True)
    raw_aiff = tmp_dir / f"say_{idx}.aiff"
    await asyncio.to_thread(synth_macos_say_raw, text, voice_id, raw_aiff)
    dur = await asyncio.to_thread(postprocess_to_mp3, raw_aiff, out_mp3, rate_pct, tone)
    print(f"SYNTH_OK:{idx}:macos-say:{voice_id}", flush=True)
    return idx, out_mp3, dur, False, "macos-say"


def concat_scenes_ffmpeg(
    ordered_results: list[tuple[int, Path, float, bool, str]],
    output_mp3: Path,
) -> float:
    output_mp3.parent.mkdir(parents=True, exist_ok=True)
    n = len(ordered_results)
    if n == 0:
        raise ValueError("No scenes to concatenate")

    inputs: list[str] = []
    filters: list[str] = []
    for i, (idx, path, dur, _hit, _src) in enumerate(ordered_results):
        pad = 0.60 if i == n - 1 else 0.25
        print(f"SCENE_DUR:{idx}:{dur + pad:.3f}", flush=True)
        inputs.extend(["-i", str(path)])
        filters.append(
            f"[{i}:a]aresample=44100,aformat=sample_rates=44100:channel_layouts=stereo,apad=pad_dur={pad}[a{i}]"
        )

    concat_in = "".join(f"[a{i}]" for i in range(n))
    filter_complex = ";".join(filters) + f";{concat_in}concat=n={n}:v=0:a=1[outa]"
    cmd = [
        "ffmpeg",
        "-y",
        *inputs,
        "-filter_complex",
        filter_complex,
        "-map",
        "[outa]",
        "-codec:a",
        "libmp3lame",
        "-q:a",
        "2",
        str(output_mp3),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    return probe_duration(output_mp3)


async def run_batch(args: argparse.Namespace) -> int:
    t0 = time.perf_counter()
    cache_dir = Path(args.cache_dir).resolve()
    models_dir = Path(args.models_dir).resolve()
    cache_dir.mkdir(parents=True, exist_ok=True)

    input_path = Path(args.input).resolve()
    scenes, _, _, _ = load_scenes_from_input(
        input_path, args.voice, args.rate, args.tone
    )
    if not scenes:
        print("❌ No non-empty scenes found in input.", file=sys.stderr)
        return 1

    # Check cache status first
    hits = 0
    for item in scenes:
        engine, voice_id = resolve_engine_and_voice(item["voice"])
        key = make_cache_key(engine, voice_id, item["tone"], item["rate_pct"], item["text"])
        if read_cached_scene(cache_dir, key) is not None:
            hits += 1
    print(f"CACHE_STATUS:{hits}/{len(scenes)}", flush=True)

    if args.cache_status:
        return 0

    piper_synth = PiperSynthesizer(models_dir)
    edge_sem = asyncio.Semaphore(max(1, args.concurrency))

    with tempfile.TemporaryDirectory(prefix="ns_tts_") as td:
        tmp_dir = Path(td)
        tasks = [
            synthesize_scene(
                item,
                cache_dir,
                piper_synth,
                edge_sem,
                tmp_dir,
                force_refresh=args.force_refresh,
                strict_voice=args.strict_voice,
            )
            for item in scenes
        ]
        try:
            results = await asyncio.gather(*tasks)
        except RuntimeError as exc:
            print(f"❌ {exc}", file=sys.stderr, flush=True)
            return 2

    results_by_order = sorted(results, key=lambda r: [s["index"] for s in scenes].index(r[0]))
    hit_count = sum(1 for r in results_by_order if r[3])

    if args.prewarm_only:
        dt = time.perf_counter() - t0
        print(
            f"PREWARM_DONE:{hit_count}/{len(scenes)}:{len(scenes) - hit_count}:{dt:.3f}",
            flush=True,
        )
        return 0

    if not args.output:
        print("❌ --output is required unless --prewarm-only or --cache-status is set.", file=sys.stderr)
        return 1

    output_mp3 = Path(args.output).resolve()
    total_dur = concat_scenes_ffmpeg(results_by_order, output_mp3)
    dt = time.perf_counter() - t0
    print(f"CACHE_SUMMARY:{hit_count}/{len(scenes)}:{dt:.3f}", flush=True)
    print(f"TOTAL_DUR:{total_dur:.3f}", flush=True)
    return 0


async def run_preview(args: argparse.Namespace) -> int:
    cache_dir = Path(args.cache_dir).resolve()
    models_dir = Path(args.models_dir).resolve()
    cache_dir.mkdir(parents=True, exist_ok=True)

    voice = args.voice or "vi-VN-NamMinhNeural"
    tone = (args.tone or "natural").strip().lower()
    if tone not in VALID_TONES:
        tone = "natural"
    rate_pct = parse_rate_pct(args.rate or "+0%")

    text = args.text
    if not text and args.input:
        scenes, _, _, _ = load_scenes_from_input(Path(args.input), voice, args.rate, tone)
        if scenes:
            text = scenes[0]["text"]
    if not text:
        engine, v_id = resolve_engine_and_voice(voice)
        if v_id.startswith("en_US") or v_id.startswith("en-US"):
            text = "Hello! This is a voice preview sample from Neural Signal Studio."
        else:
            text = "Xin chào! Đây là giọng đọc thử nghiệm từ Neural Signal Studio."

    item = {
        "index": 0,
        "text": normalize_text(text),
        "voice": voice,
        "tone": tone,
        "rate_pct": rate_pct,
    }
    piper_synth = PiperSynthesizer(models_dir)
    edge_sem = asyncio.Semaphore(1)

    with tempfile.TemporaryDirectory(prefix="ns_tts_preview_") as td:
        _, mp3_path, dur, _hit, src = await synthesize_scene(
            item,
            cache_dir,
            piper_synth,
            edge_sem,
            Path(td),
            force_refresh=args.force_refresh,
        )

    if args.output:
        out_path = Path(args.output).resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)
        if out_path != mp3_path:
            out_path.write_bytes(mp3_path.read_bytes())
        final_path = out_path
    else:
        final_path = mp3_path

    print(f"PREVIEW_OUT:{final_path}", flush=True)
    print(f"PREVIEW_DUR:{dur:.3f}:{src}", flush=True)
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="NeuralSignal Studio Hybrid TTS Engine")
    p.add_argument("--input", "-i", help="Path to episode JSON or scenes list JSON")
    p.add_argument("--output", "-o", help="Output MP3 file path")
    p.add_argument("--voice", "-v", help="Override voice ID (Edge ShortName or piper:<model>)")
    p.add_argument("--rate", "-r", help="Voice rate percentage (e.g. +60%% or 60)")
    p.add_argument(
        "--tone",
        "-t",
        choices=sorted(VALID_TONES),
        help="Voice tone preset (natural, podcast_warm, energetic, crisp)",
    )
    p.add_argument("--text", help="Text for --preview mode")
    p.add_argument("--preview", action="store_true", help="Synthesize a single preview sample")
    p.add_argument(
        "--prewarm-only",
        action="store_true",
        help="Populate scene disk cache without concatenating final output",
    )
    p.add_argument(
        "--cache-status",
        action="store_true",
        help="Report cache hits for --input without synthesizing",
    )
    p.add_argument(
        "--force-refresh",
        action="store_true",
        help="Ignore existing cache and re-download/synthesize fresh audio",
    )
    p.add_argument(
        "--strict-voice",
        action="store_true",
        help="Fail instead of mixing fallback voices if Edge-TTS fails on a scene",
    )
    p.add_argument("--concurrency", type=int, default=1, help="Max concurrent Edge-TTS requests")
    p.add_argument("--cache-dir", default=str(DEFAULT_CACHE_DIR), help="Disk cache directory")
    p.add_argument("--models-dir", default=str(DEFAULT_MODELS_DIR), help="Piper models directory")
    return p


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()

    if args.preview:
        return asyncio.run(run_preview(args))

    if not args.input:
        parser.error("--input is required unless --preview is specified")

    return asyncio.run(run_batch(args))


if __name__ == "__main__":
    raise SystemExit(main())
