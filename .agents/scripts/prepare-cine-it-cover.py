"""Capture the supplied pitch's actual title page, without altering the PDF."""
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
source = root / (sys.argv[1] if len(sys.argv) > 1 else "attached_assets/CINE-IT----2027-Executive-Pitch_1796272499229.pdf")
out = root / "generated-artifacts" / (sys.argv[2] if len(sys.argv) > 2 else "cine-it-pitch")
stem = sys.argv[3] if len(sys.argv) > 3 else "cine-it-2027"
out.mkdir(parents=True, exist_ok=True)
capture = out / f"{stem}-title-page"
subprocess.run([
    "pdftoppm", "-f", "1", "-l", "1", "-singlefile", "-scale-to", "1440",
    "-png", str(source), str(capture),
], check=True)
subprocess.run([
    "magick", str(capture.with_suffix(".png")), "-quality", "90",
    str(out / f"{stem}-cover.webp"),
], check=True)
print("Captured the original title page as PNG and a lightweight WebP preview.")
