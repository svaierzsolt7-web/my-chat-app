# Nexus 19.1.3 — settings and public release history

Baseline main: 9c7c06ff2b263c55851af9e358476960d36b3c2c (19.1.2). No production writes or database changes.

## Reproduction and fixes

- Medium severity: Mobile settings category buttons changed their selected visual state, but the render always returned every section. The regression test reproduced the actual bug at 320, 390 and 720 CSS pixels in Chromium, Firefox and WebKit (nine failing width/engine subtests; desktop behavior and eight existing test methods per engine passed). [Baseline run](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/48759816140).
- Selected mobile categories now display their own content, All settings restores the directory, search remains global, and clearing search restores the selected category. Returning from a detail restores the selected category. Desktop remains single-category.
- Public release history now uses concise plain-language notes. New releases need explicit relevant media; no generic fallback is injected when there is none. The 19.1.3 image is a new labeled illustration, not a screenshot. Tests capture actual screenshots separately. Existing historical explicit art remains.
- Local release video rendering supports controls and inline playback without autoplay. No video is published yet; fixture verifies DOM behavior only, not playback of a real clip.
- Initial patched candidate passed all Chromium acceptance methods. Firefox passed settings navigation but timed out waiting for the latest lazy-loaded illustration to decode. The current release image now loads eagerly; historical images remain lazy. Retest required. [Initial candidate run](https://github.com/svaierzsolt7-web/my-chat-app/actions/runs/48760112908).

## Verification and remaining scope

All existing tests remain in place. Additional acceptance tests verify actual category contents rather than button highlight alone, and latest art load and release-note media policy. The current candidate must pass the full stability workflow and three-engine acceptance suite before merge. Screenshots and inventories are available in workflow artifacts. Browser tests use synthetic accounts and intercepted backend requests, not live authenticated production data. Physical device, live multi-account, migration restore and external media checks from prior audit remain outstanding. No new hosting costs.
