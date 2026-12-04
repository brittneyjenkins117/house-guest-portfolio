"""Render the supplied Canva export without changing its slide design."""
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[2]
source = root / "attached_assets/SKREWBALL_x_Bingo_Loco_(2)_1796251387752.pdf"
out = root / "generated-artifacts/skrewball-deck"
out.mkdir(parents=True, exist_ok=True)
subprocess.run([
    "pdftoppm", "-jpeg", "-jpegopt", "quality=95", "-scale-to", "1440",
    str(source), str(out / "render"),
], check=True)
slides = []
for index, image_path in enumerate(sorted(out.glob("render-*.jpg")), 1):
    slide = out / f"skrewball-bingo-loco-slide-{index:02d}.webp"
    subprocess.run(["magick", str(image_path), "-quality", "90", str(slide)], check=True)
    slides.append(str(slide))
# Pixel-only composition does not depend on ImageMagick's optional font setup.
rows = []
for index in range(0, len(slides), 2):
    rows.extend(["(", *slides[index:index + 2], "+append", ")"])
subprocess.run([
    "magick", *rows, "-append", "-resize", "960x",
    str(out / "contact-sheet.jpg"),
], check=True)
print("Rendered 8 original slides and a contact sheet.")
