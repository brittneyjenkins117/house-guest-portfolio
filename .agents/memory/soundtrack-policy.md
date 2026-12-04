---
name: Baltimore soundtrack
description: Approved streaming source, global sound controls, and playback lifetime.
---

The user chose a visible official YouTube player for Nina Simone’s Baltimore, rather than uploading a background audio file. The opening screen, apartment Sound control, and painting Play/Pause control share the same soundtrack. Keep the opening Sound toggle in the upper-right corner, matching its location after entering the apartment.

**Why:** The user asked to make the existing Sound On/Off interaction control the song and explicitly selected the visible YouTube option. They explicitly requested the same upper-right placement before and after entering.

**How to apply:** Begin with sound off and load the provider only after an explicit playback action. Keep the YouTube player visible while playing; do not replace it with a hidden audio extraction.

Pause and resume the same recording position. The painting opens a compact YouTube widget over the painting itself, not beneath it or in a large detail panel. Its X pauses and dismisses the player; opening it again or using Sound On reuses the same playback position.

**Why:** The user initially requested a small popup beneath the painting, then explicitly changed its placement to take the painting's place over it. The couch must stay clear. Recreating the player on each toggle would restart the song instead of resuming it.

**How to apply:** Anchor the widget to the photographed painting and keep its lower edge above the couch. Keep one shared player across room and panel transitions. Reflect player pause/end/error events in the sound controls, and show a clear message and official-link fallback when the provider or browser prevents playback.

Foreground portfolio films take audio priority: playing a film pauses Baltimore, and closing the film does not automatically resume the song.

**Why:** Two simultaneous audio tracks would interfere with reviewing the user's creative work. Resuming the song should remain an explicit Sound On action.

**How to apply:** Keep room-screen previews silent. A paused YouTube player may be temporarily hidden while the foreground film is displayed to avoid covering its controls on phones, but retain its playback position and restore its visibility afterward. Never hide a playing YouTube player.
