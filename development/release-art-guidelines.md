# Illustrated release notes

For each new user-facing release, add an NX_RELEASE_ART entry in changelog.js and local, original illustrations for the principal visible features. Show actual interaction patterns and label conceptual illustrations; never imply an untested feature is verified. Use the generic release illustration only when no bespoke image is available. Keep images lightweight, include meaningful text captions, and update version.json, app.js and index.html together. Before publishing check every referenced SVG exists and release notes reflect the actual shipped code.

## V19.1.3 public release standard
- Keep the public update title and notes user-focused, usually two to four short bullets. Do not expose internal moderation investigations, user data, detailed security internals, private staff workflows, credentials or test logs. Put technical verification and limitations in engineering reports.
- Add only assets that demonstrate a change in that release. Prefer sanitized screenshots or screen recordings from verified builds. If a unique illustration is used, label it as an illustration; do not present it as a screenshot. If no useful new visual exists, publish text alone instead of recycling a stock picture.
- Use an explicit NX_RELEASE_ART entry for new media. A local video must be a genuine tested .webm or .mp4 file under assets/releases/<version>/, with an accurate title and written description. Use controls, no autoplay and no third-party embed. Supply captions for spoken content or a transcript. Verify playback before publication. Do not add placeholder files or video links.
- Validate the current release media in Chromium, Firefox and WebKit before merging. Missing media should not replace itself with an unrelated image.
