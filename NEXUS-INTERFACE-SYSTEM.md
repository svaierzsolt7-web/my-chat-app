# Nexus interface system — 19.0.7

## Research references
- Muhsin Ataul, Discord UI Kit (community reference): https://www.figma.com/community/file/1087464748597886212
- Discord Desktop UI Kit: https://figmaelements.com/discord-desktop-ui-kit/
- Discord Design Systems Team, August 4, 2026: https://discord.com/blog/improving-mobile-with-squircles-styles-and-spacing
- Discord, June 8, 2026: https://discord.com/blog/you-bar
- Discord desktop density: https://discord.com/blog/making-discord-on-desktop-look-just-right-display-settings-to-ease-the-eyes
- Discord desktop refresh: https://discord.com/blog/player-release-q12025
- Discord developer components: https://github.com/discord/discord-api-docs/blob/main/developers/components/reference.mdx
- Brand guidelines: https://discord.com/branding

## Principles
Use familiar communication patterns with original Nexus identity, CSS, icons, and text. Do not reuse Discord logos, proprietary fonts, artwork, or kit assets without verifying permission. Keep existing themes, user-defined colors, profile effects, keyboard navigation, and touch access. Do not change database permissions for visual updates.

## Delivered
Shared shape, density, and spacing tokens; server marks; selected channels; category count and add control; inline badge sizing; message hierarchy; composer, account dock and modal polish; live density preview. No database changes. Existing service worker deliberately does not cache private chat data.

## Follow-up coverage
A complete redesign still requires authenticated mobile/desktop visual regression testing, voice/video layouts, richer embed components, message grouping, responsive settings, and explicit design review. No Discord private assets or source code were copied.
