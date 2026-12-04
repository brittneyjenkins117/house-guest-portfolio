---
name: Browser media codec differences
description: Distinguish missing H.264/AAC decoder support from broken media delivery in browser tests.
---

The automated test browser can lack H.264/AAC decoding even when the workspace's system Chromium plays the same MP4 correctly.

**Why:** A test reported `DEMUXER_ERROR_NO_SUPPORTED_STREAMS` for a correctly served film, and its `canPlayType` returned empty for the MP4 codecs. The same film had real video and audio playback in the system browser.

**How to apply:** Before treating media error code 4 as a bad asset or route, inspect decoder support alongside HTTP status, Content-Type, Content-Range, and the actual encoded codecs. Confirm playback in a codec-capable browser instead of repeatedly transcoding healthy media to accommodate the test browser.
