---
name: Panel focus and pointer intent
description: Keep the resting apartment quiet without breaking keyboard focus restoration.
---

Returning keyboard focus after a panel closes is an accessibility action, not a request to keep the corresponding room object animated indefinitely. When the pointer moves elsewhere, clear the linked room highlight and caption without stealing keyboard focus. Actual keyboard navigation should still activate its corresponding object.

**Why:** Escape can restore a focus-visible index button and leave its object highlighted despite no hover. Surrounding preview controls can also receive pointer events outside the app's main element.

**How to apply:** Separate retained document focus from current pointer intent when closing panels, including interactions with surrounding preview UI.
