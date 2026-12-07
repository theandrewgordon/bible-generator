#!/usr/bin/env python3
"""Rebuild worship loops from our existing artwork; Pillow + local FFmpeg only.

No external footage or new runtime dependencies. A periodic, subpixel mesh makes
slow organic motion with matching position AND velocity across the loop seam.
Run from the repository root. Runtime playback needs only the resulting MP4/JPG.
"""
import argparse
import json
import math
import subprocess
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
DIRECTORY = ROOT / 'static/worship/backgrounds'
WIDTH, HEIGHT, FPS, SECONDS = 1280, 720, 30, 20


def mesh_at(phase):
    def point(x, y):
        # Leave a border so the displacement never reveals black edges.
        return (38 + x * .94 + 9 * math.sin(phase + y / 310 + x / 790),
                22 + y * .94 + 6 * math.cos(phase + x / 470 - y / 560))
    mesh = []
    for y in range(0, HEIGHT, 80):
        for x in range(0, WIDTH, 80):
            right, bottom = min(x+80, WIDTH), min(y+80, HEIGHT)
            quad = (*point(x,y), *point(x,bottom), *point(right,bottom), *point(right,y))
            mesh.append(((x,y,right,bottom), quad))
    return mesh


def rebuild(name):
    path = DIRECTORY / name
    source = path.with_suffix('.jpg')
    if not source.exists():
        # Preserve the actual artwork for the older motion-only entries.
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(path), '-frames:v', '1', '-q:v', '2', str(source)], check=True)
    with Image.open(source) as original:
        image = ImageOps.fit(original.convert('RGB'), (WIDTH, HEIGHT), method=Image.Resampling.LANCZOS)
    temp = path.with_suffix('.tmp.mp4')
    command = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pixel_format', 'rgb24',
               '-video_size', f'{WIDTH}x{HEIGHT}', '-framerate', str(FPS), '-i', '-',
               '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '26', '-threads', '2',
               '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(temp)]
    process = subprocess.Popen(command, stdin=subprocess.PIPE)
    try:
        for frame in range(FPS * SECONDS):
            phase = math.tau * frame / (FPS * SECONDS)
            rendered = image.transform((WIDTH, HEIGHT), Image.Transform.MESH, mesh_at(phase), Image.Resampling.BICUBIC)
            if frame == 0:
                rendered.save(source.with_name(path.stem+'-poster.jpg'), quality=92)
            process.stdin.write(rendered.tobytes())
        process.stdin.close()
        if process.wait():
            raise RuntimeError(f'FFmpeg failed for {name}')
        temp.replace(path)
    except BaseException:
        process.kill(); process.wait(); temp.unlink(missing_ok=True)
        raise
    return path.stem+'-poster.jpg'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('names', nargs='*', help='MP4 filenames (default: all registered motions)')
    args = parser.parse_args()
    config_path = DIRECTORY / 'backgrounds.json'
    config = json.loads(config_path.read_text())
    names = args.names or [name for name, entry in config.items() if entry.get('video')]
    for name in names:
        if name not in config or not config[name].get('video'):
            parser.error(f'Not a registered motion: {name}')
        poster = rebuild(name)
        config[name]['poster'] = poster
        # Write after each completed asset, allowing an interrupted run to resume.
        config_path.write_text(json.dumps(config, indent=2)+'\n')
        print(f'Rebuilt {name}: {(DIRECTORY/name).stat().st_size // 1024} KiB', flush=True)


if __name__ == '__main__':
    main()
