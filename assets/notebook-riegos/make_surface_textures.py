"""Generate deterministic local micro-surface maps for the Riegos notebook."""

from pathlib import Path

import numpy as np
from PIL import Image

SIZE = 512
DESTINATION = Path(__file__).parent / "surface-maps"
ALUMINUM_RANDOM = np.random.default_rng(1405)
# Keep the polymer pattern from the first material test while refining aluminum.
POLYMER_RANDOM = np.random.default_rng(1404)
POLYMER_RANDOM.integers(0, 256, size=(48, 144), dtype=np.uint8)
POLYMER_RANDOM.integers(0, 256, size=(117, 31), dtype=np.uint8)
POLYMER_RANDOM.integers(0, 256, size=(180, 180), dtype=np.uint8)


def sampled_noise(width, height, random):
    values = random.integers(0, 256, size=(height, width), dtype=np.uint8)
    image = Image.fromarray(values).resize((SIZE, SIZE), Image.Resampling.BICUBIC)
    return np.asarray(image, dtype=np.float64) / 255 - .5


def write_surface(stem, texture, roughness, variation, metalness, relief):
    # Pack metallic-roughness in the glTF G/B channels, in linear space.
    specular = np.full((SIZE, SIZE, 3), 255, dtype=np.uint8)
    specular[:, :, 1] = np.clip(np.rint((roughness + texture * variation) * 255), 0, 255)
    specular[:, :, 2] = round(metalness * 255)
    Image.fromarray(specular).save(DESTINATION / f"{stem}-metal-rough.png", optimize=True)
    grad_y, grad_x = np.gradient(texture)
    tangent = np.dstack((-grad_x * relief, grad_y * relief, np.ones_like(texture)))
    unit = tangent / np.linalg.norm(tangent, axis=2, keepdims=True)
    normals = np.clip(np.rint((unit * .5 + .5) * 255), 0, 255).astype(np.uint8)
    Image.fromarray(normals).save(DESTINATION / f"{stem}-normal.png", optimize=True)


if __name__ == "__main__":
    DESTINATION.mkdir(exist_ok=True)
    # Two scales give the metal a restrained directional grain, with no color pattern.
    satin = .53 * sampled_noise(216, 110, ALUMINUM_RANDOM) + .29 * sampled_noise(86, 185, ALUMINUM_RANDOM) + .18 * sampled_noise(210, 210, ALUMINUM_RANDOM)
    polymer = .65 * sampled_noise(200, 184, POLYMER_RANDOM) + .35 * sampled_noise(71, 57, POLYMER_RANDOM)
    write_surface("aluminio-acetinado", satin, .43, .10, .76, .72)
    write_surface("polimero-grafite", polymer, .59, .12, .015, .56)
