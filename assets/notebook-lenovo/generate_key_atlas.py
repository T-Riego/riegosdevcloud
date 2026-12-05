"""Bake locally drawn key legends to a texture for the notebook model."""

import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def main(keys_path, output):
    keys = json.loads(Path(keys_path).read_text(encoding="utf-8"))
    cell = 64
    columns = 16
    atlas = Image.new("RGB", (cell * columns, cell * 8), "#373D47")
    draw = ImageDraw.Draw(atlas)
    fonts = {size: ImageFont.truetype("C:/Windows/Fonts/segoeui.ttf", size)
             for size in (17, 19, 23, 28)}
    for i, labels in enumerate(keys):
        left, top = (i % columns) * cell, (i // columns) * cell
        if not labels:
            continue
        if labels[0] == "POWER":
            draw.arc((left+21, top+19, left+42, top+43), 305, 235, fill="#C8D3DD", width=2)
            draw.line((left+31, top+18, left+31, top+30), fill="#C8D3DD", width=2)
            continue
        if len(labels) == 1:
            text = labels[0]
            font = fonts[28 if len(text) == 1 else 23 if len(text) <= 3 else 17]
            draw.text((left+32, top+31), text, fill="#DEE2E7", font=font, anchor="mm")
        else:
            draw.text((left+10, top+7), labels[0], fill="#DBE0E6", font=fonts[19])
            draw.text((left+10, top+33), labels[1], fill="#BEC6CF", font=fonts[19])
    atlas.save(output, optimize=True)


if __name__ == "__main__":
    main(*sys.argv[1:])
