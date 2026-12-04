---
name: Responsive apartment
description: Preserve the photographic set while keeping its objects reachable on phones and laptops.
---

Keep the approved apartment photograph and shared object silhouettes at their original proportions. On portrait phones, let guests swipe across the apartment rather than shrinking the entire wide room into a tiny image.

**Why:** The user requires optimization for mobile and laptops. A centered cover crop hides the TV and phone/door; fitting the entire photograph into portrait width makes the physical objects too small to explore.

**How to apply:** Start at the centered invitation view, keep all five chapters accessible at the top, and retain the room's current horizontal position when returning from discoveries. Keep the music widget anchored within the viewport as the apartment moves. Preserve browser zoom, touch-sized controls, and scrollable panels.

Camera return must preserve the browsing position as well as the photograph's transform.

**Why:** Zooming changes the scrollable content's bounds; browser scroll anchoring can shift the view even after the visual camera transform is reversed.

**How to apply:** Preserve the viewport offset across camera excursions and verify it after both the return animation and keyboard-focus restoration, not only while the overlay is open.

Maximize comfortably readable text throughout the experience without compromising legibility or layout.

**Why:** The user explicitly requested larger fonts across the entire experience, not just case studies.

**How to apply:** Preserve the existing type families and hierarchy; use responsive sizing, wrapping, and scrollable content instead of tiny labels or scaling the entire scene. Keep controls reachable on phones and short laptops.
