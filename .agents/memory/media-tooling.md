---
name: Media tooling
description: Avoid implicit font dependencies when preparing visual reference sheets.
---

Do not assume ImageMagick has a usable default font in this workspace, even for a montage that does not deliberately add text.

**Why:** The installed raster tools can process PDF-derived images while their implicit montage font configuration is unavailable.

**How to apply:** For reference sheets that need no text, use pixel-only image composition. If labels are needed, select an actual installed font explicitly rather than relying on the default font alias.
