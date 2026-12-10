# Nexus research backlog — December 2026
## Sources reviewed
- Discord 2022 community UI kit: https://code.grida.co/community/file/1087464748597886212
- 2021 community desktop kit: https://figmaelements.com/discord-desktop-ui-kit/
- 2020 mobile navigation: https://discord.com/blog/how-discord-made-android-in-app-navigation-easier
- Discord mobile feedback: https://discord.com/blog/refining-discords-mobile-experience-with-your-feedback
- August 2026 settings consolidation: https://discord.com/blog/discord-update-august-11-2026-changelog
- March 2026 notifications/voice settings: https://discord.com/blog/discord-update-march-24-2026-changelog
- Appearance/accessibility: https://support.discord.com/hc/en-us/articles/1500010454681-Accessibility-Settings-Tab
- Community feedback on legacy spacing: https://support.discord.com/hc/en-us/community/posts/30932302083991-Option-to-revert-to-old-UI-design-new-one-is-very-weirdly-spaced
- Accessibility complaints (individual reports, not representative polling): https://www.reddit.com/r/discordapp/comments/1jmfb2s/the_new_ui_presents_many_accessibility_issues/
- Slack preferences: https://slack.com/help/articles/212596808-Adjust-your-sidebar-preferences
- Slack shortcuts: https://slack.com/help/articles/201374536-Slack-keyboard-shortcuts
- Element settings: https://docs.element.io/latest/element-support/element-webdesktop-client-settings/element-settings/
- Mattermost per-channel notifications: https://docs.mattermost.com/end-user-guide/preferences/manage-your-channel-specific-notifications
- Zulip shortcuts: https://docs.zulip.com/help/keyboard-shortcuts
- Lucide accessibility (potential resource; no assets imported): https://lucide.dev/how-to/accessibility

## Decisions and follow-up
Keep original Nexus identity. Preserve a classic visual option; never force a new layout without user control. All settings should be discoverable on phones. Implement actual controls before advertising them. Distinguish device-local preferences from account-wide settings. Keep free core functionality. No proprietary assets or external tracking added.
Next candidates: granular server/channel notification overrides with server-side delivery enforcement; per-account device/session management with proper revocation; configurable keybinds; language support; message grouping; structured embeds with safe link rendering; role permissions and onboarding; responsive voice/video layouts; mobile navigation customization; integration consent and activity privacy. Review existing functionality before adding duplicates. Test at 360/390/768/1440 px, keyboard focus, light/dark/custom themes, ordinary-member permissions and CEO mode. Do not claim these candidates are implemented.
