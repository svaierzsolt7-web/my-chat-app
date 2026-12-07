"""Encode a transparent, one-shot render as browser media and a separate still."""
import argparse
from pathlib import Path

from PIL import Image, ImageFilter


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("frames", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--still-frame", type=int, required=True)
parser.add_argument("--fps", type=int, default=12)
args = parser.parse_args()

paths = sorted(args.frames.glob("[0-9][0-9][0-9][0-9].png"))
if not 1 <= args.still_frame <= len(paths):
    parser.error("the still frame must be present in the render folder")


def prepare(path):
    with Image.open(path) as image:
        rgba = image.convert("RGBA")
    # Remove very faint alpha samples left by transparent indirect paths and
    # keep foreground contours. This also trims noise in the encoded rectangles.
    alpha = rgba.getchannel("A").filter(ImageFilter.GaussianBlur(.36))
    alpha = alpha.point([0 if i < 4 else 255 if i > 251 else i for i in range(256)])
    rgba.putalpha(alpha)
    return rgba


images = [prepare(path) for path in paths]
durations = [
    round((i+1)*1000/args.fps) - round(i*1000/args.fps)
    for i in range(len(images))
]
images[0].save(
    args.output, save_all=True, append_images=images[1:], duration=durations,
    loop=1, minimize_size=True, quality=81, method=5,
)
images[args.still_frame-1].save(
    args.output.with_stem(args.output.stem+"-still"), quality=90, method=6,
)
