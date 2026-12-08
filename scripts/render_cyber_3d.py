#!/usr/bin/env python3
"""
Headless Blender 3D Cyber B-Roll Generator for VideoAntigravity (EP.02).
Run via:
  blender --background --python scripts/render_cyber_3d.py

Generates two seamless looping 3D Cyber B-roll MP4 videos in public/media/ep02/:
  - scene1_cyber_brain.mp4 (Holographic wireframe AI brain + neon data rings)
  - scene3_server_core.mp4 (3D AI server monolith + rising data-packet stream)
Post-processes rendered PNG sequences via FFmpeg into clean 1080x1920 @ 30fps MP4s
looped to ~21s so Remotion <OffthreadVideo> never runs short on any scene.
"""

from __future__ import annotations

import math
import shutil
import subprocess
from pathlib import Path

import bpy

ROOT_DIR = Path(__file__).resolve().parent.parent
MEDIA_OUT_DIR = ROOT_DIR / "public" / "media" / "ep02"
TMP_RENDER_DIR = ROOT_DIR / "out" / "_blender_tmp"

WIDTH = 1080
HEIGHT = 1920
FPS = 30
LOOP_FRAMES = 90  # 3.0s seamless 360-degree loop
LOOP_COUNT = 7    # 7 * 3s = 21s final MP4


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_emission_mat(name: str, rgba: tuple[float, float, float, float], strength: float) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new(type="ShaderNodeOutputMaterial")
    emit = nodes.new(type="ShaderNodeEmission")
    emit.inputs["Color"].default_value = rgba
    emit.inputs["Strength"].default_value = strength
    links.new(emit.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_obsidian_mat(name: str) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.008, 0.012, 0.028, 1.0)
        bsdf.inputs["Metallic"].default_value = 0.85
        bsdf.inputs["Roughness"].default_value = 0.28
    return mat


def configure_world_and_render(scene: bpy.types.Scene, out_pattern: Path) -> None:
    world = bpy.data.worlds.new("CyberWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        # Linear approximation of #050811 obsidian backdrop
        bg.inputs["Color"].default_value = (0.0025, 0.004, 0.012, 1.0)
        bg.inputs["Strength"].default_value = 1.0

    scene.render.engine = "BLENDER_EEVEE"
    if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 8

    scene.render.resolution_x = WIDTH
    scene.render.resolution_y = HEIGHT
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = LOOP_FRAMES
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(out_pattern)


def add_camera_and_lights(scene: bpy.types.Scene, location: tuple[float, float, float], target_z: float = 0.0) -> None:
    cam_data = bpy.data.cameras.new("CyberCam")
    cam_data.lens = 38.0
    cam_obj = bpy.data.objects.new("CyberCam", cam_data)
    scene.collection.objects.link(cam_obj)
    cam_obj.location = location

    # Point camera toward (0, 0, target_z)
    direction_x = -location[0]
    direction_y = -location[1]
    direction_z = target_z - location[2]
    # Use track-to constraint toward an empty at target
    empty = bpy.data.objects.new("CamTarget", None)
    empty.location = (0.0, 0.0, target_z)
    scene.collection.objects.link(empty)
    track = cam_obj.constraints.new(type="TRACK_TO")
    track.target = empty
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"
    scene.camera = cam_obj

    # Subtle cyan & magenta rim lights
    for idx, (pos, color, energy) in enumerate([
        ((4.0, -3.5, 3.0), (0.0, 0.94, 1.0), 180.0),
        ((-4.0, 3.0, -2.0), (1.0, 0.0, 0.33), 140.0),
    ]):
        light_data = bpy.data.lights.new(f"RimLight_{idx}", type="POINT")
        light_data.color = color
        light_data.energy = energy
        light_obj = bpy.data.objects.new(f"RimLight_{idx}", light_data)
        light_obj.location = pos
        scene.collection.objects.link(light_obj)


def set_linear_keyframe_interpolation(obj: bpy.types.Object) -> None:
    if obj.animation_data and obj.animation_data.action:
        for fcurve in getattr(obj.animation_data.action, "fcurves", []):
            for kp in fcurve.keyframe_points:
                kp.interpolation = "LINEAR"


def build_cyber_brain_scene(frame_dir: Path) -> None:
    clear_scene()
    scene = bpy.context.scene
    configure_world_and_render(scene, frame_dir / "frame_")
    add_camera_and_lights(scene, location=(0.0, -7.2, 0.6), target_z=0.0)

    mat_cyan = make_emission_mat("NeonCyan", (0.0, 0.94, 1.0, 1.0), 5.5)
    mat_pink = make_emission_mat("NeonPink", (1.0, 0.0, 0.33, 1.0), 4.5)
    mat_core = make_emission_mat("CoreGlow", (0.0, 0.72, 1.0, 1.0), 2.4)
    mat_dark = make_obsidian_mat("Obsidian")

    # Outer Wireframe Icosphere (AI Brain)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.85, location=(0.0, 0.0, 0.0))
    brain = bpy.context.active_object
    brain.name = "CyberBrainWire"
    wire = brain.modifiers.new(name="Wireframe", type="WIREFRAME")
    wire.thickness = 0.032
    wire.use_replace = True
    brain.data.materials.append(mat_cyan)

    brain.rotation_euler = (0.2, 0.0, 0.0)
    brain.keyframe_insert(data_path="rotation_euler", frame=1)
    brain.rotation_euler = (0.2, 0.0, 2.0 * math.pi)
    brain.keyframe_insert(data_path="rotation_euler", frame=LOOP_FRAMES + 1)
    set_linear_keyframe_interpolation(brain)

    # Inner Obsidian & Core Sphere
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.18, location=(0.0, 0.0, 0.0))
    core = bpy.context.active_object
    core.data.materials.append(mat_core)

    # Orbiting Holographic Rings
    rings = [
        (2.45, 0.025, (0.45, 0.25, 0.0), mat_cyan, 1),
        (2.85, 0.020, (-0.55, 0.35, 0.0), mat_pink, -1),
        (3.25, 0.018, (0.15, -0.65, 0.0), mat_cyan, 1),
    ]
    for idx, (radius, minor_r, tilt, mat, direction) in enumerate(rings):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=radius,
            minor_radius=minor_r,
            major_segments=64,
            minor_segments=12,
            location=(0.0, 0.0, 0.0),
        )
        ring = bpy.context.active_object
        ring.name = f"DataRing_{idx}"
        ring.data.materials.append(mat)
        ring.rotation_euler = tilt
        ring.keyframe_insert(data_path="rotation_euler", frame=1)
        ring.rotation_euler = (tilt[0], tilt[1], tilt[2] + direction * 2.0 * math.pi)
        ring.keyframe_insert(data_path="rotation_euler", frame=LOOP_FRAMES + 1)
        set_linear_keyframe_interpolation(ring)

    # Orbiting Floating Data Cubes
    pivot = bpy.data.objects.new("CubeOrbitPivot", None)
    scene.collection.objects.link(pivot)
    for i in range(10):
        angle = (2.0 * math.pi * i) / 10.0
        r = 2.6 + (i % 3) * 0.45
        z = ((i % 5) - 2) * 0.55
        bpy.ops.mesh.primitive_cube_add(size=0.18, location=(r * math.cos(angle), r * math.sin(angle), z))
        cube = bpy.context.active_object
        cube.data.materials.append(mat_pink if i % 3 == 0 else mat_cyan)
        cube.parent = pivot

    pivot.rotation_euler = (0.0, 0.0, 0.0)
    pivot.keyframe_insert(data_path="rotation_euler", frame=1)
    pivot.rotation_euler = (0.0, 0.0, -2.0 * math.pi)
    pivot.keyframe_insert(data_path="rotation_euler", frame=LOOP_FRAMES + 1)
    set_linear_keyframe_interpolation(pivot)

    bpy.ops.render.render(animation=True)


def build_server_core_scene(frame_dir: Path) -> None:
    clear_scene()
    scene = bpy.context.scene
    configure_world_and_render(scene, frame_dir / "frame_")
    add_camera_and_lights(scene, location=(0.0, -8.5, -0.5), target_z=0.3)

    mat_cyan = make_emission_mat("NeonCyan", (0.0, 0.94, 1.0, 1.0), 4.8)
    mat_pink = make_emission_mat("NeonPink", (1.0, 0.0, 0.33, 1.0), 5.5)
    mat_dark = make_obsidian_mat("Obsidian")

    # Stacked 3D Server Monolith Blades (top/center)
    server_root = bpy.data.objects.new("ServerMonolith", None)
    server_root.location = (0.0, 0.0, 1.2)
    scene.collection.objects.link(server_root)

    for idx in range(5):
        z = -0.8 + idx * 0.48
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, z))
        blade = bpy.context.active_object
        blade.scale = (2.1, 1.4, 0.14)
        blade.data.materials.append(mat_dark)
        blade.parent = server_root

        # Glowing edge trim around each server blade
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, z))
        trim = bpy.context.active_object
        trim.scale = (2.16, 1.46, 0.05)
        trim.data.materials.append(mat_pink if idx == 2 else mat_cyan)
        trim.parent = server_root

    server_root.rotation_euler = (0.08, 0.0, -0.25)
    server_root.keyframe_insert(data_path="rotation_euler", frame=1)
    server_root.rotation_euler = (0.08, 0.0, 2.0 * math.pi - 0.25)
    server_root.keyframe_insert(data_path="rotation_euler", frame=LOOP_FRAMES + 1)
    set_linear_keyframe_interpolation(server_root)

    # Wireframe Floor Cyber Grid
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=18, y_subdivisions=18, size=12.0, location=(0.0, 0.0, -2.6))
    floor = bpy.context.active_object
    wire = floor.modifiers.new(name="Wireframe", type="WIREFRAME")
    wire.thickness = 0.025
    wire.use_replace = True
    floor.data.materials.append(mat_cyan)

    # Rising Glowing Data Packets (seamless modulo loop)
    for i in range(12):
        lane_x = ((i % 4) - 1.5) * 0.95
        lane_y = ((i // 4) - 1.0) * 0.65
        bpy.ops.mesh.primitive_cube_add(size=0.22, location=(lane_x, lane_y, -2.4))
        pkt = bpy.context.active_object
        pkt.data.materials.append(mat_pink if i % 2 == 0 else mat_cyan)

        phase = (i * 19) % LOOP_FRAMES
        for f in range(1, LOOP_FRAMES + 2, 15):
            u = ((f - 1 + phase) % LOOP_FRAMES) / float(LOOP_FRAMES)
            z_pos = -2.4 + u * 3.4
            pkt.location = (lane_x, lane_y, z_pos)
            pkt.keyframe_insert(data_path="location", frame=f)
        set_linear_keyframe_interpolation(pkt)

    bpy.ops.render.render(animation=True)


def postprocess_with_ffmpeg(frame_dir: Path, out_mp4: Path) -> None:
    """
    Assemble PNG frames -> subtle cyber bloom glow + vignette -> loop to ~21s clean 1080x1920 MP4.
    """
    MEDIA_OUT_DIR.mkdir(parents=True, exist_ok=True)
    raw_loop = frame_dir / "loop_3s.mp4"

    # 1. Encode 3s seamless loop with subtle glow bloom filter
    cmd_encode = [
        "ffmpeg",
        "-y",
        "-framerate",
        str(FPS),
        "-i",
        str(frame_dir / "frame_%04d.png"),
        "-vf",
        "split[orig][glow];[glow]gblur=sigma=12,eq=brightness=0.04:saturation=1.35[glowed];"
        "[orig][glowed]blend=all_mode=screen:all_opacity=0.45,format=yuv420p",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "18",
        "-movflags",
        "+faststart",
        str(raw_loop),
    ]
    subprocess.run(cmd_encode, check=True)

    # 2. Stream-loop to ~21s so Remotion OffthreadVideo covers even the longest scene cleanly
    cmd_loop = [
        "ffmpeg",
        "-y",
        "-stream_loop",
        str(LOOP_COUNT - 1),
        "-i",
        str(raw_loop),
        "-c",
        "copy",
        "-movflags",
        "+faststart",
        str(out_mp4),
    ]
    subprocess.run(cmd_loop, check=True)


def main() -> None:
    if TMP_RENDER_DIR.exists():
        shutil.rmtree(TMP_RENDER_DIR)

    brain_dir = TMP_RENDER_DIR / "scene1"
    server_dir = TMP_RENDER_DIR / "scene3"
    brain_dir.mkdir(parents=True, exist_ok=True)
    server_dir.mkdir(parents=True, exist_ok=True)

    print("Rendering 3D Cyber Brain B-Roll (Blender EEVEE)...")
    build_cyber_brain_scene(brain_dir)
    postprocess_with_ffmpeg(brain_dir, MEDIA_OUT_DIR / "scene1_cyber_brain.mp4")

    print("Rendering 3D AI Server Core B-Roll (Blender EEVEE)...")
    build_server_core_scene(server_dir)
    postprocess_with_ffmpeg(server_dir, MEDIA_OUT_DIR / "scene3_server_core.mp4")

    shutil.rmtree(TMP_RENDER_DIR, ignore_errors=True)
    print("Blender 3D Cyber B-Roll generation complete!")


if __name__ == "__main__":
    main()
