---
name: Image edit framing
description: Preserve the full landscape composition when AI retouching room backgrounds.
---

Do not assume an edited image preserves the source aspect ratio or framing. An image-edit request on a wide room photo returned a square, cropped composition despite preservation instructions.

**Why:** Cropping removes interactive objects and invalidates silhouette coordinates. Requesting the entire landscape photo letterboxed inside a square preserved the full scene in a subsequent attempt.

**How to apply:** Inspect the edited image before mapping hotspots. If it crops the scene, request full-scene letterboxing, remove the bars afterward, and trace against the actual resulting plate. Do not assume pixel-exact preservation from an AI retouch.

Coordinate-based retouching must use the file's native dimensions, not the resized image shown in chat.

**Why:** Chat can display a reduced image; using its displayed coordinates on the native file masks the wrong regions.

**How to apply:** Probe the actual dimensions first, then normalize coordinates or resize a separate working copy before creating masks. Preserve the original source.
