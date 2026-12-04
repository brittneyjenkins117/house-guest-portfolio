---
name: Hotspot occlusion
description: Ensure foreground props are not clickable through an obscured background silhouette.
---

Use geometric clipping, not only a visual SVG mask, when foreground props must be excluded from a background object's pointer target.

**Why:** An SVG mask can hide pixels without excluding the masked portions from hit testing. Removing a foreground destination alone therefore does not guarantee its pixels stop opening an object behind it.

**How to apply:** For overlapping room silhouettes, exclude visible foreground props from both the rendered outline and the hit region. Verify representative prop points are outside the background target while unobscured background points remain available. Keep intentional foreground destinations such as the laptop/controller independent.
