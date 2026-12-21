#!/usr/bin/env python3
"""Generate lightweight web copies and thumbnails from local originals."""
from __future__ import annotations

import sys
from pathlib import Path
from PIL import Image, ImageOps, UnidentifiedImageError

ROOT = Path(__file__).resolve().parents[1]
ORIGINALS = ROOT / "originals"
WEB = ROOT / "assets/photos/web"
THUMBNAILS = ROOT / "assets/photos/thumbnails"
SUPPORTED = {".jpg", ".jpeg", ".png", ".webp"}


def save_variant(source: Path, destination: Path, max_size: int, quality: int) -> None:
    with Image.open(source) as opened:
        image = ImageOps.exif_transpose(opened)
        if image.mode not in {"RGB", "L"}:
            background = Image.new("RGB", image.size, "white")
            background.paste(image, mask=image.getchannel("A") if "A" in image.getbands() else None)
            image = background
        elif image.mode != "RGB":
            image = image.convert("RGB")
        image.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
        destination.parent.mkdir(parents=True, exist_ok=True)
        image.save(destination, "JPEG", quality=quality, optimize=True, progressive=True)


def main() -> int:
    sources = sorted(p for p in ORIGINALS.rglob("*") if p.is_file() and p.suffix.lower() in SUPPORTED)
    if not sources:
        print("ERROR: no images found in originals/.", file=sys.stderr)
        return 2
    errors: list[str] = []
    for index, source in enumerate(sources, 1):
        relative = source.relative_to(ORIGINALS).with_suffix(".jpg")
        try:
            save_variant(source, WEB / relative, 2400, 82)
            save_variant(source, THUMBNAILS / relative, 640, 74)
        except (OSError, UnidentifiedImageError) as exc:
            errors.append(f"{source}: {exc}")
        if index % 25 == 0 or index == len(sources):
            print(f"Processed {index}/{len(sources)}")
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
