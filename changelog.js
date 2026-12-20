'use strict';
// User-facing release history.
const NX_CHANGELOG = [
 ["19.1.23","Nexus chat and desktop AI are separate",[
  "The AI button has been removed from the Nexus sidebar.",
  "The website no longer loads the assistant or its background research tools.",
  "Existing chats and saved lessons are preserved."
 ]],
 ["19.1.22","A new workspace for Nexus AI",[
  "Open recent chats from the sidebar. Use + to review text from a picture, camera or screen snapshot. Dictate a draft on supported devices. Raw images stay on your device.",
  "Nexus runs standalone Python, JavaScript and Luau replies in isolation. It retries supported fixes and reports the outcome. Type “Auto tests off” to switch to manual checks.",
  "Try “Go learn coding from online” for sources and an example, or “Search all chats: inventory” for earlier messages. Open Learning to see saved topics, review repeated errors and approve or revoke corrections."
 ]],
 ["19.1.21","Owner tools and project learning",[
  "Ask “Who is your owner?” or “Can you learn?” for verified answers. Inspect and export saved memory. Select a project to index text and search six reference guides that refresh in the background.",
  "Run Python, JavaScript or Luau snippets in an isolated browser workspace. Attach a binary Roblox place or model to inspect its contents on this device. The first run downloads a runtime.",
  "Type “Owner tools” for examples. Look up GitHub issues and review a single file before proposing a public draft pull request. Publishing a draft requires a separate repository token and your confirmation."
 ]],
 ["19.1.20","Reply sources and Roblox Studio playtests",[
  "Type “Reply source” in chat to see if a hosted provider flagged a refusal or returned text. Nexus still offers Retry for connection failures and closes requests the provider declined.",
  "Ask for a “Roblox Studio playtest kit” to download an editable project. In a Studio test, use the server view to switch the spawn highlights on and off. The project stays inactive on live servers.",
  "Search Update history by a complete version number to find its exact release day."
 ]],
 ["19.1.19","Background learning and private owner lessons",[
  "Nexus checks for updates every five minutes, even with the app closed. It refreshes software versions and Blender command names and uses recent results to rank free backups. Ask “Learning status” or “Blender operators: bevel”.",
  "The owner can teach exact replies in hosted chat with “Teach: question => answer”. Ask “Export lessons” for a private JSONL download. Use “Pause learning” and “Resume learning” to control the job. Lessons leave the underlying model weights unchanged.",
  "Ask “Owner access status” to check the account rules or “Feature status” to see all 25 areas. Type “Dictate” to prepare a draft in browsers with on-device speech recognition. Public rules and provider limits still apply to their respective services."
 ]],
 ["19.1.18","More time for replies and combined Blender requests",[
  "Balanced chat can switch free models sooner when one stays silent. A reply that has started can keep going. If a backup times out, Nexus temporarily prioritises another available option.",
  "Ask “Build me a desk with two chairs in Blender” to preview the set in one go. You can also ask “Is Blender connected?” in chat to check the connection on this PC.",
  "Select a mesh and ask “Move selected up 2 and paint it blue in Blender”. You can combine up to four supported edits and approve them together in Blender."
 ]],
 ["19.1.17","Blender in chat, file tools and AI recovery",[
  "Ask “Build me a desk in Blender” in main chat. See the preview here and approve changes in Blender. Desks, chairs, workstations and simple shapes work without a model.",
  "Ask “Analyse this CSV” for a local chart, “Format this JSON” for a download or “Export this chat” for Markdown. Say “Read it aloud” for an on-device voice.",
  "The hosted AI update is live. Nexus can retry a failed reply with another free model without duplicating your question. It can also recheck a JavaScript or JSON draft and review up to three public Nexus files together."
 ]],
 ["19.1.16","Nexus AI development update",[
  "Version 19.1.16 prepared changes to general chat and error recovery. The hosted service was verified in 19.1.17.",
  "Early development work covered multi-step tasks, tool selection, project files, task history and progress tracking.",
  "The roadmap listed plans for research, memory, documents, voice, images and integrations."
 ]],
 ["19.1.15","Join by server ID and safer messages",[
  "Join a public server by its server ID from the normal Join button, or keep using an invite link or code. Clear messages now tell you when nothing matches.",
  "Security update: channel messages can only be edited by their author, and sensitive owner actions ask for your second step when you have one set up.",
  "The Join dialog and the updated app files load fresh on your next visit. No reinstall is needed."
 ]],
 ["19.1.14","Find and organise saved AI chats",[
  "Search saved conversation titles and sort your loaded chats by date or name.",
  "Rename chats without changing their messages, and load older conversations in batches.",
  "Keep your unsent draft safe when switching conversations."
 ]],
 ["19.1.13","Recover interrupted AI conversations",[
  "Retry an unanswered AI question after reopening a saved conversation.",
  "Keep unsent drafts safe and avoid duplicating the same question when retrying.",
  "A question must be saved before sending it to the AI service; private project and attachment requests need manual review after reopening."
 ]],
 ["19.1.12","A cleaner look at what’s new",[
  "Watch one overview of the latest changes, with relevant images for each update and a searchable, dark-first release history."
 ]],
 ["19.1.11","Every update has its own media",[
  "Each individual version now has a dedicated illustrated thumbnail and a playable release summary. Original unique release artwork is retained where available; earlier records with no feature details are labelled as archives."
 ]],
 ["19.1.10","Find related earlier conversations",[
  "Topic recall can now recognise related wording privately when the local memory model is available."
 ]],
 ["19.1.9","Find earlier AI discussions",[
  "Ask Nexus AI what you discussed about a specific topic to retrieve matching earlier messages privately, without an AI reservation."
 ]],
 ["19.1.8","More reliable group messaging",[
  "Group attachments now check that your conversation and selected file are still current before sending.",
  "A message finishing in the background no longer clears a newer group reply or draft."
 ]],
 ["19.1.7","Clearer call status",[
  "Active-call indicators now stay with the right conversation when switching chats.",
  "Call connection labels more consistently show when media is connected or reconnecting."
 ]],
 ["19.1.6","Animated profile collections",[
  "Choose Aurora Fox, Neon Phantom or Ocean Bloom animated avatars and banners from Edit profile or the Store.",
  "This update refreshes profile assets on existing devices so the new collections can appear after updating.",
  "Nexus AI can recap recent saved conversations when you ask what it remembers, without using an AI reservation."
 ]],
 ["19.1.5","A simpler update history",["Updates from the same day are together, with shorter explanations and relevant pictures or videos when available."]],
 ["19.1.4","A clearer look for server and channel settings",[
 "Server and channel settings have clearer layered panels and a flat fallback when reduced motion is enabled.",
 "Every update has its own relevant visual, including labelled illustrations for older releases.",
 "Conversations remain flat and readable; reduced motion stays respected."
 ]],
 ["19.1.3","Easier settings navigation",[
 "On mobile, choose a settings category to see its options, or select All settings to browse everything.",
 "Search still finds settings across every category.",
 "Update history is more concise, with relevant visuals only."
 ]],
 ["19.1.2","Sign-in and reliability improvements",[
 "Clearer email verification errors and easier form navigation.",
 "Updates keep pending invitations and notifications, and show the correct version.",
 "Server creation and invitations no longer interrupt other open menus."
 ]],
 ["19.1.1","More reliable notifications",[
 "Mention notifications open your inbox.",
 "Notifications wait until sign-in or your current menu is finished."
 ]],
 ["19.1.0","Consolidated stability release",[
 "Unified unread inbox for servers, direct messages, groups and mentions. Navigation protects unsent drafts.",
 "Search server members by name, nickname or role. Preview configured channel access without changing permissions.",
 "Low-resource mode pauses decorative profile motion and spatial effects without removing saved preferences.",
 "Invitation actions recheck the current dialog, membership and friend before sending. Replies are kept separate in grouped chat.",
 "Added repeatable release checks for JavaScript parsing, build consistency, message grouping and permission preview. Real multi-account and call tests remain required."
 ]],
 ["19.0.9","Conversation layout and keyboard controls",[
 "Optional grouping for nearby consecutive messages in classic server and direct chats, with compact spacing in group conversations.",
 "Browse uploaded images from the current message page through Messaging tools, without external preview requests.",
 "Choose a push-to-talk keyboard key and disable the desktop settings shortcut if desired.",
 "A consolidated engineering roadmap tracks existing features, unresolved work and production verification separately."
 ]],
 ["19.0.8","Settings navigation and classic appearance",[
 "Mobile settings now show all groups in a scrollable directory rather than hiding categories behind unavailable navigation.",
 "Search settings by common terms such as keybinds, DMs and compact layout. Server settings group access, engagement and moderation separately.",
 "New Classic slate colour preset, optional device-theme matching and a dedicated accessibility page with live controls.",
 "Desktop keyboard shortcut reference and Ctrl/Cmd + comma to open settings."
 ]],
 ["19.0.7","Nexus interface system",[
 "Refined server icons, channel rows, category controls, profile dock, message composer and dialogs with a consistent shape and spacing system.",
 "Create channels directly from a category. Category headings show channel counts and remain collapsible.",
 "Compact, Default and Spacious density now cover navigation, member rows and messages, with a live preview in Appearance settings.",
 "Reduced inline badge visual size while keeping profile badges and accessible controls. Mobile chat has more room for typing."
 ]],
 ["19.0.6","Global CEO moderation and member invitations",[
 "Global CEO mode applies to existing server memberships without joining servers or clearing previous bans or timeouts.",
 "Force Join remains a separate, explicit audited action. Official CEO badges are visible across chats and profiles during global mode.",
 "All current members can create single-use invitations valid for 24 hours and send them to friends. Owners and admins retain permanent invitation management. Existing join protections still apply."
 ]],
 ["19.0.2","Profile effects playback",[
 "Equipped effects start when a full profile opens and the animation is ready. Replay starts from the first frame, and switching previews cancels playback.",
 "Snow Bloom Frost and Solar Crown render above the full profile card. If their WebP animation fails, Nexus tries the original animated PNG before showing a still.",
 "The Store includes legacy effects, and profile previews explain loading failures and reduced-motion settings."
 ]],
 ["19.0.1","Dictation and creator catalogue fixes",[
 "Stopping dictation while the browser checks language support cancels the pending microphone start.",
 "Closing or switching dialogs ends dictation. Microphone errors appear in the dictation panel.",
 "Retry failed catalogue loads and report or remove older bot listings that the current builder cannot open."
 ]],
 ["19.0.0","Combined creator, accessibility and platform release",[
 "Free creator catalogue for owner-approved visual bot templates, explicitly published by their authors. Copy templates to private drafts and run batch simulations. Creators can also submit safe appearance presets for owner review and free publication. Paid transactions and live bot execution remain disabled.",
 "New creator fee estimate, on-device dictation in messaging tools, larger text, line spacing, reading width, link underlines and keyboard focus controls.",
 "New personal chat backgrounds and server branding shortcut. Existing compact mobile navigation is retained.",
 "Streaming bandwidth planner, adaptive detail-stream frame rate, and cross-platform PWA installation centre and expanded app manifest.",
 "Native packages, 24/7 bot hosting and checkout remain infrastructure-dependent and are not enabled."
 ]],
 ["18.0.0","Developer Studio preview and compact mobile navigation",[
 "Mobile navigation uses consistent 44px buttons and smaller icons. Join, create and import are grouped at the top of Discover; Ideas and Finance remain available in Explore Nexus.",
 "Developer Studio offers a visual rule builder, local sample-event simulation, source code editor and device-local drafts.",
 "Submit a title, summary, immutable source and requested permissions for owner review. Track decisions and withdraw pending submissions.",
 "Platform owners can review source, record a decision and reason. Design approval does not execute, install, publish or grant permissions to a bot.",
 "Bot runtime, hosting, marketplace transactions and automated security scanning are not enabled."
 ]],
 ["17.19.0","Community migration review and handover",[
 "Search imported channels, categories and roles. Filter text, voice and channels with source permission overrides; select visible channels by category.",
 "Copy a migration review listing selected structure, skipped items and permission review requirements.",
 "After a successful import, open a device-local migration checklist for channel access, roles, branding, integrations, testing and member invitations. Reopen it from Server tools.",
 "Import still creates a new private server and uses the existing validated transaction. Member accounts, messages, attachments, bots, custom emojis and original permissions are not automatically transferred."
 ]],
 ["17.18.0","Nexus Guardian — reporting foundation",[
 "Categorized safety reports for server messages, direct messages, groups and accounts.",
 "Guardian dashboard filters recent reports by status and source, and searches by reason, account or reference.",
 "Reported text and image previews are collapsed by default. Report resolution requires confirmation.",
 "Contextual reporting and automated illegal-content detection are not enabled. Additional private evidence requires separate security and integration verification."
 ]],
 ["17.17.0","Community suggestions and development roadmap",[
 "Open Ideas from Nexus navigation to submit platform-wide suggestions, bug reports and accessibility or design requests.",
 "Members can vote yes or no, change their vote, search and sort suggestions. Each account has one ballot per suggestion.",
 "The owner can publish a status and decision reason, including planned, in development, testing, completed or declined. Accepted ideas appear on the roadmap.",
 "Suggestions and votes are stored in Nexus with server-enforced access controls and submission limits. Other users cannot see individual ballots."
 ]],
 ["17.16.0","Communication stability and accessible reading",[
 "Incoming direct and server messages trigger a follow-up sync after an active history request, including after realtime reconnection.",
 "Offline and reconnecting indicators reflect connection failures; automatic sync backs off during repeated failures and resumes when online.",
 "Voice call controls distinguish connecting, partial connectivity and signalling interruptions. The call resumes signalling promptly when connectivity returns.",
 "Read messages aloud using an available on-device speech voice from the message actions menu. Remote speech voices are not used.",
 "Group history restores its previous cursor when an older-message request fails."
 ]],
 ["17.15.1","Optional onboarding and easy reading",[
 "A skippable tour introduces friends, communities, calls and settings. Replay it from Settings → Advanced → Getting started.",
 "Appearance & accessibility includes an Easy reading chat font with wider letter, word and line spacing.",
 "Tutorial choices stay on this browser and account. No changes to message storage or permissions."
 ]],
 ["17.15.0","Cinematic effects and clearer profiles",[
 "Solar Crown and Snow Bloom Frost have new eight-second effects rendered offline in Blender Cycles. The other collections keep their existing artwork and use the repaired effect player.",
 "Profile frames use separate, proportionally sized crests. Nameplates give long and right-to-left usernames a dedicated, readable space. Store details show the full bundle on a real Nexus profile.",
 "Compact identity rows use smaller animated WebP files with a visible playback limit. Hidden tabs and reduced-motion settings use stills. Effect replay starts from frame one and releases the temporary decoder when the profile closes.",
 "Brief signaling interruptions keep calls open for reconnection. Server-reported access removal or expiry still ends the call immediately."
 ]],
 ["17.14.0","Articulated cosmetics and profile fit",[
 "Nameplates reserve a separate safe text area and wrap long usernames. Profile frames connect the top rail and side edges, with a separately sized crest.",
 "Seven collection reveals use transparent 120-frame APNGs with independently moving, shaded butterflies, crystals, flames, energy shards, bubbles and hearts. Replay starts the animation again; motion is loaded only on demand.",
 "Seven avatar loops now contain independently moving themed objects; nameplates and frames use traveling reflections and banners gain a transparent motion layer. Existing original artwork and reduced-motion fallbacks are preserved. Device and visual regression checks remain required."
 ]],
 ["17.13.0","Cinematic collection restoration",[
 "Seven collection avatar decorations restore their original illustrated designs with independent transparent APNG highlights and matching still fallbacks.",
 "Profile opening effects use eight-second layered illustrated reveals, without simple floating SVG shapes over the illustrated scenes.",
 "Existing bundles, avatar choices and reduced-motion settings remain available. Real-device performance and visual checks are still required."
 ]],
 ["17.12.1","Spatial motion and performance",[
 "Refined spatial lighting, material depth and keyboard focus across the workspace.",
 "Existing transparent avatar decorations use matching still images when offscreen, in background tabs or with reduced motion, and resume when visible.",
 "Added a browser regression test for animation visibility. Full real-device performance and integration verification remain outstanding."
 ]],
 ["17.12.0","A deeper Nexus",[
 "The welcome page has original 3D artwork, and spatial depth gives the signed-in workspace clearer layers and raised controls.",
 "Orbit, Prism and the seven collection decorations use transparent APNG and animated WebP loops. Reduced motion uses a still image.",
 "Switching conversations preserves the correct draft, mobile members are easier to navigate by keyboard, and support replies open their linked ticket."
 ]],
 ["17.11.0","Community safety and support staff",[
 "CEO can appoint or revoke dedicated support agents. Their authority is limited to ordinary support tickets; safety appeals and platform enforcement remain CEO-only.",
 "Server owners and admins can pause new joins, set minimum account age and limit distinct mentions per message. Existing phrase filters and slow mode remain available.",
 "CEO server deletion now generates official notices for affected members. Servers with retained reports remain protected against deletion to preserve evidence."
 ]],
 ["17.10.0","Complete animated bundle environments",[
 "All seven bundles now equip five matching items, including a persistent profile background.",
 "Midnight Hare and Snow Bloom use the scenic region of their original concept artwork, and the other collections use their matching illustrated art. Backgrounds extend behind the profile with readable shading, cinematic drift, light and spatial particles.",
 "The store and profile editor include a background picker. Uploaded banners are retained, and complete previously equipped bundles with generic backgrounds are upgraded."
 ]],
 ["17.9.2","Spatial depth",[
 "Optional spatial interface styling adds raised controls, layered panels, and subtle depth to profiles and official messages.",
 "Existing cosmetic ornaments gain perspective rotation and depth motion, including decorations, frames, banners, nameplates and profile effects.",
 "Spatial depth is adjustable under Appearance & accessibility and respects both device and app reduced-motion preferences."
 ]],
 ["17.9.1","Official inbox and continuing support",[
 "Moderation and support emails have been retired. Official in-app messages remain available, and account verification and password recovery emails are unchanged.",
 "The official message inbox now has All, Unread, Support and Safety filters, search, unread counts and open support request totals.",
 "Closed support requests can be continued through linked follow-up tickets, preserving original decisions. Support staff can search and filter tickets."
 ]],
 ["17.9.0","Official messages and cleaner settings",[
 "Support replies and report review outcomes automatically create private official messages; earlier closed support replies are included.",
 "A new email outbox and mail worker prepare account and support notification emails when a verified sender and provider are configured.",
 "User settings now contain focused account, privacy, appearance, notification, voice and advanced categories. Store, reminders, notes, support and release history remain accessible from Explore Nexus."
 ]],
 ["17.8.2","Fair enforcement and case review",[
 "CEO staff can revoke individual moderation cases from account history or the new platform case review queue. Revoked records remain auditable.",
 "Appeals now have explicit approve and deny decisions. Approving revokes the action, and users receive a new decision notice with the outcome.",
 "Matching restrictions can be removed, and eligible display-name changes reversed. Removed content is not retained for automatic restoration.",
 "The Safety Center consolidates account standing, notices, help, privacy and community safety rules."
 ]],
 ["17.8.1","Illustrated moderation notices",[
 "Platform profile enforcement, warnings, violations, account restrictions and CEO server member actions create private notices with reasons, dates and case references.",
 "Users receive an illustrated acknowledgement dialog during online checks or when returning, with a persistent notice inbox and an appeal route.",
 "Timed platform suspensions expire automatically. Restricted accounts can view notices and support tickets without reopening normal app access."
 ]],
 ["17.8.0","Trust & Safety and support",[
 "CEO account controls now include platform-wide display name changes, removal of avatars, uploaded banners, biographies and custom statuses, and recorded warnings or violations.",
 "Users can review safety case history, request reviews, and submit support tickets. The CEO can respond to and close tickets, and browse the platform audit log.",
 "Existing global bans and server moderation remain available. New privileged actions require a reason and server-side owner authorization."
 ]],
 ["17.7.2","Living cosmetics",[
 "All seven original collections now include independently animated SVG ornaments, including moving moons, snow crystals, sunbursts, holograms, bubbles, jewels and hearts.",
 "Avatar decorations, full profile frames, profile banners and nameplates animate in their supported profile, store and conversation surfaces.",
 "Profile opening effects now play across the full profile card and can be replayed. Accessibility settings and device reduced motion still disable cosmetic animations."
 ]],
 ["17.7.1","Your identity follows you",[
 "Equipped nameplates now decorate server member rows, the friends list, joined group member lists, voice rosters and your account bar. Direct message plates appear on hover or when selected.",
 "Avatar decorations now appear on regular profile avatars in conversations and member lists, with compact overlays that leave presence indicators visible.",
 "Appearance updates use the existing authorized profile service, with a session cache and bounded background loading. Saving or equipping your own cosmetic refreshes your visible identity immediately."
 ]],
 ["17.7.0","A familiar workspace, original Nexus style",[
 "A compact circular server rail, clearer channel navigation, tighter chat spacing and improved member and account panels.",
 "Friends, settings, action menus and existing voice/video controls receive a consistent visual refresh.",
 "Six illustrated banner colour presets, metallic avatar details, nameplate material finishes and additional cinematic light layers; your uploaded artwork and saved cosmetic selections remain intact.",
 "Release history now uses feature-specific illustrations, including distinct artwork for older entries without dedicated pictures."
 ]],
 ["17.6.0","A new profile editor",[
   "Edit your name, bio, availability, avatar, banner, and cosmetics in one place. Save your draft together or discard it.",
   "Preview your profile as other members will see it. Browse the seven illustrated collections, and replay your selected effect before saving."
 ]],
 ["17.5.1","Profile cosmetics that fit",[
   "Nameplates now fit short and long usernames. Longer names wrap inside the plate on narrow screens, and profile badges sit beside or below it.",
   "Profile frames leave more room for avatars, bios, and status text on phones. Store previews use the same layout as opened profiles."
 ]],
 ["17.5.0","Easier navigation, chat and discovery",[
   "Find public communities faster. Discover and Friends remember your search and filters as you move around Nexus.",
   "Jump back to the latest messages in channels, direct messages and groups. The mobile navigation drawer supports Escape and returns focus to its toggle.",
   "Show or hide your password before signing in, and get clearer guidance when sign-in or a server import fails.",
   "Preview individual cosmetics or complete bundles in the redesigned Store. All seven illustrated profile reveals stay inside the banner, keeping profile text and controls visible."
 ]],
 ["17.4.6","Illustrated cinematic effects",["All seven collections use original illustrated artwork with independent foreground and environmental motion. Four-second effects, animated nameplate glints and frame highlights."]],

 ["17.4.5","Complete illustrated collection refresh",["All seven collections now include original illustrated artwork for avatar decorations, nameplates, profile frames and profile effects. Older saved styles use matching new illustrations. Four-second effects feature collection-specific motion and layered scenery."]],

 ["17.4.4","Illustrated cosmetics",["Midnight Hare and Snow Bloom Frost now include their illustrated artwork in the app release. Profile effects combine the artwork with independently animated scene layers."]],

 ["17.4.3","Collection store layout",["Redesigned bundle details with four separate cosmetic tiles, a live profile preview, and side-by-side equip and preview controls."]],

 ["17.4.2","Account verification and recovery",["Improved email link routing, signup verification and password reset. Added one-time email code entry."]],

 ["17.4.1","Verification and Midnight Hare refinements",[
 "Improved verification email recovery, clearer resend messages and automatic recovery from an unconfirmed login.",
 "Midnight Hare gains more detailed original layered silverwork, floral ornaments, fabric-like trim and lunar artwork."
 ]],
 ["17.4.0","Cinematic profile effects",[
 "Seven original collections now include four-second animated profile scenes that disappear automatically.",
 "Outlaw Heat joins the store with a comic-style rogue courier, red hearts, matching avatar decoration, nameplate and frame.",
 "More distinct frame trims, isolated store item previews and replayable effects. Existing profile appearance remains saved."
 ]],
 ["17.3.1","Profile frame and animation refinement",[
 "Frames now reserve their own border space instead of stretching across your profile information.",
 "More visible themed banner animations, moving avatar details and illuminated frame trim. Replay profile effects from any opened profile or store preview.",
 "Profile motion respects your device and Nexus accessibility preferences."
 ]],
 ["17.3.0","Nexus Originals: premium cosmetic collections",[
 "Six illustrated collections: Midnight Hare, Snow Bloom Frost, Solar Crown, Neon Phantom, Ocean Bloom and Royal Cathedral.",
 "Four independently equipped cosmetic types: Avatar Decoration, Nameplate, Profile Effect and full Profile Frame. Preview and equip individual items or complete bundles for free.",
 "Original layered vector artwork, animated ribbons, drifting ornaments and themed reveals. Existing custom images and CEO styles are retained."
 ]],
 ["17.2.3","Nexus visual experience",[
 "Discover communities with larger banners, previews and quick create, invite and import controls.",
 "Open profiles with layered reveal scenes, drifting crystals, bubbles, embers and stars. Existing equipped styles determine the scene. Replay the reveal in the store.",
 "More readable mobile conversations, tappable profile avatars and a cleaner message composer."
 ]],
  ["17.2.2","Nexus Store",[
    "Discover free animated collections, six four-item bundles, individual decorations, effects, nameplates and colours. Search or browse categories and save favourites on this device.",
    "Preview styles on your own profile, switch between bundle items and equip the complete bundle or individual style for free.",
    "Improved animated avatar ornaments and motion accessibility. Unreleased features now show Coming soon."
  ]],
  ["17.2.1","Mobile settings and profile refresh",[
    "Settings on phones now show all categories in one searchable vertical list with individual pages. Desktop category navigation remains available.",
    "Full-screen mobile member profiles, prominent edit button and compact profile shortcuts. Existing cosmetics and CEO controls are preserved.",
    "Browse and preview original free Nexus decorations, colours, effects and nameplates in the Style gallery. Apply changes in the existing profile editor."
  ]],
  ["17.2.0","A cleaner Nexus experience",[
    "Explore Nexus groups appearance, workspaces and gaming tools outside the Friends page. Server tools replaces the long list of shortcuts in the channel sidebar.",
    "Save and resume local tournament brackets for 2–32 entrants. Create, search, edit, copy and delete personal notes on this browser; original quick notes remain available.",
    "Moments and the global Design Store: coming soon."
  ]],
  ["17.1.3","Compact badges and CEO moderation mode",[
    "Enter or end audited CEO moderation mode from the admin directory. Ordinary membership remains unchanged. Existing server bans and timeouts are cleared on entry, and local staff cannot kick, ban, timeout or change the CEO's roles while on duty.",
    "Official CEO, founder, staff and developer identifiers appear only during server moderation. Exclusive cosmetics and ordinary achievement badges are preserved. This is a presentation setting, not anonymity.",
    "Compact individual badge icons, tap and hover explanations, and server-scoped nickname moderation."
  ]],
  ["17.1.2","A more reliable Discord template transfer",[
    "Keep channels together in their original category order, including categories with matching positions or names. Reserved category names are safely renamed and age-restricted categories are skipped.",
    "Review selected channels, categories and roles before creating a private Nexus server. Invalid previews are rejected, and clearer errors distinguish rate limits and service problems.",
    "Import preview and creation enforce existing account MFA requirements. Imported channels remain staff-only until permissions are reviewed. Repeating the same import ticket does not create another server."
  ]],
  ["17.1.1","Your server, your choice",[
    "Server owners can permanently delete their own active servers in Server settings → Danger zone → Delete server. Confirm the exact server ID before deleting.",
    "Server administrators and members cannot delete someone else’s server. The official community and servers with retained moderation reports remain protected."
  ]],
  ["17.1","Cleaner communities and stronger CEO controls",[
    "The CEO can permanently delete active or suspended servers using the exact server ID and a deletion reason. The official Nexus community and servers with retained moderation reports are protected.",
    "The CEO server directory opens on active servers. Switch to suspended, public, private or all servers, and sort or search the directory.",
    "Community feeds now support local search, sorting by date or votes when available, and a matching-post count without repeatedly downloading the same posts."
  ]],
  ["17.0","Your design, your community",[
    "Save and import appearance presets, choose a chat font and bubble tint, or use a compressed local wallpaper for individual conversations.",
    "Publish discussion posts, design presets and shared task cards in existing text channels. Browse the latest 100 channel messages in the community feed and vote using existing reactions.",
    "Organise your private tasks into To do, In progress and Done. Open Gaming & live rooms to find active voice rooms, events and teammate searches.",
    "The design exchange is channel-based. Personal workspaces are device-local. Moments, full collaborative documents and dedicated broadcast streaming are not included yet."
  ]],
  ["16.1.1","See what’s new",[
    "New illustrated guides show how server dragging, folders and channel organisation work. The appearance update and adaptive streaming update have also received new artwork.",
    "Release notes now have a visual fallback for updates without custom artwork."
  ]],
  ["16.1","Organise your communities",[
    "Hold a server icon and drag it above or below another. Drop onto the centre to create a folder or add to one. Drag to the ungroup area to move a server out.",
    "Owners and administrators can move channels by dragging their handles, including between categories, or use the channel organisation editor. Shared changes use the server's existing permissions.",
    "Quick Switch has been removed for a cleaner mobile sidebar."
  ]],
  ["16.0","Make Nexus your space",[
    "Choose classic conversation rows, message bubbles or individual cards, and mix them with four backgrounds and three corner styles.",
    "Explore six colour collections and customize desktop sidebar width, message avatars and existing appearance options. Share your look using appearance presets.",
    "Use Quick switch to find friends, groups and joined servers, and star favourites on this device. Ctrl or Command + K opens it on desktop.",
    "Nexus AI is paused until self-hosting is available. No AI requests are sent."
  ]],
  [
    "15.5",
    "Nexus Lab and smarter conversations",
    [
      "Try Nexus Lab's local writing tools and device checks. Remote AI is an owner-only experiment and is not available until the backend is configured.",
      "Adaptive video bitrate can reduce the selected ceiling on weak connections and recover it when conditions improve. Actual quality depends on the browser and network.",
      "Browse topics from threads on the current conversation page and see character counts while typing.",
      "GIF profile banners, 10,000-character messages and 8 MiB uploads require separate database upgrades. Existing message and file limits remain in force until enabled."
    ]
  ],
  [
    "15.4",
    "Meet your new What's New screen",
    [
      "See the highlights of each major update in a new illustrated layout, with clear explanations of what you can do.",
      "Missed an update? Browse the complete release history and search for a feature anytime."
    ]
  ],
  [
    "15.3",
    "Make Nexus yours",
    [
      "Find settings faster with searchable menus, clearer categories and simple on/off switches.",
      "Give your profile some life with moving colour gradients, rotating avatar decorations and glowing effects. Preview your look before saving. Turn off profile animations in Appearance & accessibility.",
      "Enjoy a refreshed friends list, chat composer and call interface."
    ]
  ],
  [
    "15.2",
    "More control, less hassle",
    [
      "Find messages by sender, date or attached files. Turn on automatic drafts to save unsent text on this device.",
      "Recreate a saved server layout as a new private server. Messages, members and old permissions are not copied.",
      "Pick a gaming, studio or low-bandwidth call preset and adjust the sound you share from your screen.",
      "10,000-character messages are not available yet. The limit stays at 2,000 until the upgrade is activated."
    ]
  ],
  [
    "15.1",
    "Share the sound, too",
    [
      "Share sound from a supported desktop tab or screen alongside your video. Stop the audio separately whenever you like.",
      "Save unfinished messages on this device and restore them later. Enter adds a new line in mobile group chats.",
      "The built-in GIF and sticker collection remains available while online search is being prepared."
    ]
  ],
  [
    "15.0",
    "More ways to express yourself",
    [
      "Search the built-in GIF and sticker collection, save favourites and find recently used media.",
      "Choose an audio quality ceiling up to 510 kbps. Actual quality depends on your device and connection; automatic is recommended for everyday calls.",
      "Online GIF and sticker search is not available yet."
    ]
  ],
  [
    "14.3",
    "A look and sound of your own",
    [
      "Create and share your own colour theme, with readable text colours. Reset it whenever you want.",
      "Choose a preferred video format for new calls on compatible devices.",
      "Snooze a personal reminder for another ten minutes."
    ]
  ],
  [
    "14.2",
    "Fine-tune your calls",
    [
      "Choose an outgoing audio quality limit up to 256 kbps in this release, or leave it on automatic.",
      "Check connection details when a call sounds choppy.",
      "Clear notes, reminders and bookmark folders on this device without deleting shared conversations."
    ]
  ],
  [
    "14.1",
    "Bring your community over",
    [
      "Preview a Discord server template before creating a new private Nexus server. Get clearer guidance if the preview fails.",
      "Choose sharper text or smoother movement for your screen share, and see more connection details."
    ]
  ],
  [
    "14.0",
    "Useful tools for everyday chats",
    [
      "Organise bookmarks into folders, search saved items and create personal reminders.",
      "Save a copy of your server layout without messages or member information.",
      "Choose a voice or music microphone mode, and use picture-in-picture on supported devices."
    ]
  ],
  [
    "13.0",
    "More options, more control",
    [
      "Personal captions, slow mode and account security tools return alongside expanded data downloads.",
      "Try higher screen-share frame-rate settings on compatible devices, keep personal notes and share appearance presets."
    ]
  ],
  [
    "12.4",
    "A sharper view",
    [
      "Choose camera and screen-share quality separately, with up to 4K and 60 FPS targets without a subscription.",
      "Adjust how much connection speed video can use, and choose smooth movement or sharper text. Actual quality depends on your device and connection."
    ]
  ],
  [
    "12.3",
    "A new welcome to Nexus",
    [
      "Explore a refreshed welcome page and install Nexus from a supported browser.",
      "The founder's username appears next to the CEO badge, with exclusive profile styles when enabled."
    ]
  ],
  [
    "12.2",
    "Build your community together",
    [
      "Offer server ownership to another member, who can choose whether to accept.",
      "Welcome new members and optionally reward eligible chat activity with XP, levels and leaderboards.",
      "Include more of your own community activity in an account download."
    ]
  ],
  [
    "12.1",
    "Bring people together",
    [
      "Create invites that expire or have limited uses.",
      "Organise events, respond to invitations and open private support tickets. Download a limited copy of your account data."
    ]
  ],
  [
    "12.0.5",
    "Never miss an update",
    [
      "See what's new once per installed version. Revisit previous updates from Settings or the login screen."
    ]
  ],
  [
    "12.0.4",
    "Easier account recovery",
    [
      "Get clearer password-reset messages, reveal a password while typing and optionally sign out other sessions after resetting.",
      "Nexus avoids automatic refreshes while you are entering login details."
    ]
  ],
  [
    "12.0.3",
    "Password reset improvements",
    [
      "Old reset countdowns are cleared when updating, while email sending limits still apply."
    ]
  ],
  [
    "12.0.2",
    "Separate email countdowns",
    [
      "Each email address has its own password-reset countdown, so switching addresses no longer carries over the previous timer."
    ]
  ],
  [
    "12.0.1",
    "Know when to try again",
    [
      "See when you can request another reset email and when a new Nexus update is available."
    ]
  ],
  [
    "12.0",
    "Account and community tools",
    [
      "Recover your password, change it and sign out other sessions.",
      "Find teammates and use an optional server phrase filter."
    ]
  ],
  [
    "11.1",
    "Give your profile personality",
    [
      "Upload a banner or small GIF avatar for your profile card. Choose free frames, nameplates, gradients and effects, with a preview before saving."
    ]
  ],
  [
    "11.0",
    "Move your server layout",
    [
      "Preview a Discord template and choose channels and roles to recreate in a private Nexus server. Review permissions before inviting people."
    ]
  ],
  [
    "10.9.9.2",
    "Find your way around",
    [
      "Organise servers into folders, filter discovery results and browse mentions more easily.",
      "Switch between grid and spotlight views when watching streams."
    ]
  ],
  [
    "10.9.9.1",
    "A better settings experience",
    [
      "Explore full-screen settings, preview your profile and find grouped message actions. Platform management has clearer views."
    ]
  ],
  [
    "10.9.9",
    "A more comfortable layout",
    [
      "Open navigation more easily on mobile, collapse channel categories and filter online friends."
    ]
  ],
  [
    "10.9.8",
    "Make your server feel like home",
    [
      "Customise server icons and banners. Staff can use temporary timeouts and review recorded moderation actions."
    ]
  ],
  [
    "10.9.7.1",
    "Know who's in the call",
    [
      "See voice participants before joining and get clearer camera and screen-share states. Email verification guidance is easier to follow."
    ]
  ],
  [
    "10.9.7",
    "Hang out beyond chat",
    [
      "Try voice, video and screen sharing in servers, direct messages and groups, with device controls, speaking indicators, soundboard and push-to-talk. Reliability varies by device and network."
    ]
  ],
  [
    "10.9.6",
    "A smoother conversation",
    [
      "Changes aimed at making conversations load faster and reducing interruptions when switching between them."
    ]
  ],
  [
    "10.9.5",
    "Do more with messages",
    [
      "Create polls and threads, save bookmarks, use spoilers and format text. Scheduled messages require the scheduling service to be available.",
      "Send group attachments and voice notes, react, pin, search and forward messages. Use custom server emojis and stickers."
    ]
  ],
  [
    "10.9.4",
    "Little details, big difference",
    [
      "A refreshed Nexus logo, compact controls, quick reactions and long-press actions on mobile."
    ]
  ],
  [
    "10.9.3",
    "Private group chats",
    [
      "Create invitation-only groups, manage members, report messages, block accounts and manage who can contact you."
    ]
  ],
  [
    "10.9.2",
    "Send more than text",
    [
      "Share audio, video, documents and recorded voice notes with previews and downloads. Private attachments have access restrictions."
    ]
  ],
  [
    "10.9.1",
    "Make conversations more fun",
    [
      "Send built-in GIFs, stickers and small animated GIF uploads, and browse older messages."
    ]
  ],
  [
    "10.9",
    "Choose who can access channels",
    [
      "Server owners can restrict channels and posting access to chosen roles, including voice access."
    ]
  ],
  [
    "10.8",
    "Stay connected",
    [
      "Stay signed in, show automatic idle or offline status and receive mention alerts. Optional background push requires setup."
    ]
  ],
  [
    "10.7.1",
    "Keep up with mentions",
    [
      "Find mentions in one place, forward text and open links from messages."
    ]
  ],
  [
    "10.7",
    "More ways to chat",
    [
      "React to messages, pin important posts and see typing and unread indicators."
    ]
  ],
  [
    "10.6",
    "Celebrate your membership",
    [
      "Refreshed profile badges and membership milestones."
    ]
  ],
  [
    "10.5",
    "Roles and badges",
    [
      "Display membership badges and create custom server roles."
    ]
  ],
  [
    "10.4",
    "A refreshed look",
    [
      "Cleaner navigation, community buttons and application styling."
    ]
  ],
  [
    "10.3",
    "Replies and moderation",
    [
      "Reply to individual messages and use server or platform moderation tools when authorised."
    ]
  ],
  [
    "10.2",
    "Voice call improvements",
    [
      "Changes aimed at making voice connections easier to troubleshoot."
    ]
  ],
  [
    "10.1",
    "Verify your account",
    [
      "A clearer email verification screen and improved sign-in link handling."
    ]
  ],
  [
    "10.0",
    "A home for your conversations",
    [
      "An adaptive desktop and mobile layout, theme settings and message search, alongside early chat and voice features."
    ]
  ],
  [
    "9",
    "Take Nexus with you",
    [
      "Install Nexus as a browser-based app on supported devices and explore the expanded communication layout."
    ]
  ],
  [
    "8.5",
    "Early reliability repair",
    [
      "Follow-up maintenance for the early Nexus release."
    ]
  ],
  [
    "8.4",
    "Early reliability repair",
    [
      "Maintenance for the early Nexus release."
    ]
  ],
  [
    "8.3",
    "Early reliability improvements",
    [
      "Changes to help diagnose setup problems in early Nexus."
    ]
  ],
  [
    "8.2",
    "Early setup improvements",
    [
      "Changes aimed at making initial setup easier on a phone."
    ]
  ],
  [
    "8.1",
    "Early setup improvements",
    [
      "Maintenance for early platform setup."
    ]
  ],
  [
    "8",
    "Early voice and moderation",
    [
      "An early voice lounge, message editing and deletion, reporting and moderation controls."
    ]
  ],
  [
    "7",
    "Early Nexus development",
    [
      "This release is part of Nexus history. Detailed feature notes were not retained."
    ]
  ],
  [
    "6.2.1",
    "Early Nexus development",
    [
      "This release is part of Nexus history. Detailed feature notes were not retained."
    ]
  ],
  [
    "6.2",
    "Early Nexus development",
    [
      "This release is part of Nexus history. Detailed feature notes were not retained."
    ]
  ],
  [
    "6.1",
    "Early Nexus development",
    [
      "This release is part of Nexus history. Detailed feature notes were not retained."
    ]
  ],
  [
    "6",
    "Early Nexus development",
    [
      "This release is part of Nexus history. Detailed feature notes were not retained."
    ]
  ],
  [
    "5",
    "Early Nexus development",
    [
      "This release is part of Nexus history. Detailed feature notes were not retained."
    ]
  ],
  [
    "4",
    "Early Nexus development",
    [
      "This release is part of Nexus history. Detailed feature notes were not retained."
    ]
  ],
  [
    "3",
    "Early Nexus development",
    [
      "This release is part of Nexus history. Detailed feature notes were not retained."
    ]
  ]
];
const NX_RELEASE_ART = {
 "19.1.6":[["assets/profile-motion/aurora_fox-banner.jpg","Aurora Fox","Still artwork from the new animated profile banner collection."]],
 "19.1.4":[["generated:settings","Server and channel settings","Illustration of the layered management interface."]],
 "19.1.3":[["assets/releases/19.1.3/settings-categories.svg","Find the right setting","Illustration of the mobile category selector and its focused settings list."]],
 "17.15.0":[["assets/releases/17.15.0/solar-reveal.webp","Solar Crown eclipse","A frame from the new offline render inside the Nexus Store preview."],["assets/releases/17.15.0/nameplate-comparison.webp","A readable nameplate","The mobile frame and nameplate before and after the upgrade."]],
 "17.12.0":[["assets/nexus-conversations-720.webp","A place to hang out","Original Nexus artwork for the welcome page and its dimensional workspace."],["assets/decorations/violet-orbit-still.png","Transparent avatar decorations","Looping decorations appear on profiles and in the workspace, with stills for reduced motion."]],
 "17.11.0":[["generated:review","Community protection","Server join controls, mention limits and delegated support access."]],
 "17.10.0":[["generated:living","Complete collection environments","Matching illustrated backgrounds, atmospheric depth and five-piece bundle previews."]],
 "17.9.2":[["generated:living","Spatial cosmetics","Layered profile art, perspective motion and dimensional surfaces."]],
 "17.9.1":[["generated:history","Your official inbox","Find support replies, moderation decisions and unread messages in one place."],["generated:review","Continue a support request","Linked follow-up tickets keep the original conversation and decision intact."]],
 "17.9.0":[["generated:settings","A cleaner settings experience","Focused settings categories and relocated app tools."],["generated:review","Official messages","Support replies and case outcomes appear in a private message inbox."]],
 "17.8.2":[["generated:review","Review, reverse and explain","Case review, appeal decisions, and transparent enforcement history."]],
 "17.8.1":[["generated:settings","A clear explanation for every action","Illustrated safety notices, reasons, acknowledgement, and review options."]],
 "17.8.0":[["generated:settings","Trust & Safety","Platform profile moderation, account history and audited enforcement."],["generated:history","Help & support","Submit tickets and review staff responses."]],
 "17.7.2":[["generated:living","Living profile cosmetics","Independent ornament movement, animated borders, moving banners and full-profile cinematic effects."]],
 "17.7.1":[["generated:identity","Your nameplate, beyond the profile","See equipped cosmetics on member rows, the account bar and selected direct messages."]],
 "17.7.0":[
  ["generated:workspace","A more familiar workspace","Compact servers, channel categories and a clearer conversation layout."],
  ["generated:cosmetics","Make your profile yours","Illustrated covers, avatar details, nameplates and cinematic effects."],
  ["generated:settings","A consistent settings experience","Refined menus, controls and settings navigation."],
  ["generated:calls","Stay connected","Refreshed existing voice and video controls and call tiles."]
 ],
  "17.1.3":[["release-combined-badges.svg","Smaller badges, same style","Illustrative preview of compact badges and the CEO label in moderation mode."],["release-combined-ceo.svg","Switch moderation on or off","Normal membership and visible, audited CEO moderation are separate."]],
  "17.1.2":[["release-template-transfer.svg","Bring your server structure across","Paste a synced Discord template, review its channels and cosmetic roles, and create a new private Nexus server."]],
  "17.1.1":[["release-owner-delete.svg","Delete your own server","Open Server settings, find Danger zone and confirm the exact server ID. This permanently removes the eligible server."]],
  "17.1":[
    ["release-17-1-admin.svg","A cleaner CEO dashboard","Filter the directory, restore suspended servers or permanently delete eligible servers with explicit confirmation."],
    ["release-17-1-feed.svg","Find the right community post","Search the currently loaded posts and sort by newest, oldest or votes when available."]
  ],
  "17.0":[
    ["release-17-design.svg","Make every chat yours","Save and exchange safe designs, choose fonts, bubble colours and private wallpapers."],
    ["release-17-community.svg","A new way to browse communities","Discussion posts, designs and task cards use existing channel messages and permissions."],
    ["release-17-workspace.svg","Keep your plans together","A personal task board and a directory of active community voice rooms."]
  ],
  "16.1.1": [
    ["release-illustrated.svg","Updates at a glance","Every release can now display an illustration, with feature-specific artwork for major changes."],
    ["release-organize-servers.svg","Hold, drag and drop","Move servers or group them into folders from the sidebar."],
    ["release-organize-channels.svg","A place for every channel","Owners and administrators can move channels across existing categories or create a new category in the organiser."]
  ],
  "16.1": [
    ["release-organize-servers.svg","Put your servers in order","Hold and drag an icon above or below another, or drop in the middle to create a folder."],
    ["release-organize-channels.svg","Group and reorder channels","Use drag handles or the channel organisation editor. Shared layout changes require management permissions."]
  ],
  "16.0": [
    ["release-design-layouts.svg","Choose your chat layout","Classic, Messenger and Studio are available in Appearance & accessibility."],
    ["release-design-colors.svg","Find your colours","Six new collections, customizable backgrounds, corners and more."]
  ],
  "15.5": [
    ["release-adaptive-video.svg","Adjust to changing connections","Adaptive video lowers the selected bitrate ceiling when conditions are weak and gradually recovers. This is an illustration, not a live performance measurement."],
    ["release-messages.svg","Stay on top of conversations","Browse topics and check the character counter. Longer messages and uploads require database upgrades."]
  ],
  "15.4": [
    [
      "release-history.svg",
      "A visual guide to every update",
      "Browse illustrated highlights and search past releases whenever you like."
    ]
  ],
  "15.3": [
    [
      "release-settings.svg",
      "Find it, switch it, make it yours",
      "Search settings and use simple on/off switches for existing preferences."
    ],
    [
      "release-profile.svg",
      "Profiles with personality",
      "Moving gradients, rotating decorations and glowing effects. Choose your look, preview it, then save."
    ]
  ],
  "15.2": [
    [
      "release-messages.svg",
      "Pick up where you left off",
      "Find older messages and opt in to saving drafts on this device."
    ],
    [
      "release-calls.svg",
      "Fine-tune your time together",
      "Choose a call preset or adjust screen-share sound."
    ]
  ],
  "15.1": [
    [
      "release-calls.svg",
      "Let your friends hear what you share",
      "Share audio from supported desktop tabs or screens."
    ]
  ],
  "15.0": [
    [
      "release-media.svg",
      "Find the right reaction",
      "Search Nexus's built-in GIFs and stickers. Online search is still unavailable."
    ]
  ],
  "14.3": [
    [
      "release-settings.svg",
      "Your colours, your space",
      "Make a personal theme or share a preset."
    ]
  ],
  "12.4": [
    [
      "release-calls.svg",
      "More control over video quality",
      "Select quality targets for camera and screen sharing."
    ]
  ],
  "11.1": [
    [
      "release-profile.svg",
      "A profile that feels like you",
      "Choose a banner, frame and effects; see the result before saving."
    ]
  ]
};
// Dates are recorded repository release/merge dates, not inferred deployment times.
// Unknown historical dates remain separate until verified.
const NX_RELEASE_DAYS = {
 "19.1.23":"2026-12-20",
 "19.1.22":"2026-12-20",
 "19.1.21":"2026-12-20",
 "19.1.20":"2026-12-20",
 "19.1.19":"2026-12-20",
 "19.1.18":"2026-12-20",
 "19.1.17":"2026-12-20",
 "19.1.16":"2026-12-20",
 "19.1.15":"2026-12-18",
 "19.1.14":"2026-12-13",
 "19.1.13":"2026-12-13",
 "19.1.12":"2026-12-13",
 "19.1.11":"2026-12-13",
 "19.1.10":"2026-12-13",
 "19.1.9":"2026-12-13",
 "19.1.8":"2026-12-13",
 "19.1.7":"2026-12-13",
 "19.1.6":"2026-12-13",
 "19.1.5":"2026-12-11","19.1.4":"2026-12-11","19.1.3":"2026-12-11","19.1.2":"2026-12-11","19.1.1":"2026-12-11","19.1.0":"2026-12-11","19.0.9":"2026-12-11",
 "19.0.8":"2026-12-10","19.0.7":"2026-12-10","19.0.6":"2026-12-10",
 "19.0.2":"2026-12-09","19.0.1":"2026-12-09","19.0.0":"2026-12-09","18.0.0":"2026-12-09","17.19.0":"2026-12-09","17.18.0":"2026-12-09","17.17.0":"2026-12-09","17.16.0":"2026-12-09","17.15.1":"2026-12-09",
 "17.15.0":"2026-12-07","17.14.0":"2026-12-07","17.13.0":"2026-12-07","17.12.1":"2026-12-07","17.12.0":"2026-12-07",
 "17.11.0":"2026-12-06","17.10.0":"2026-12-06","17.9.2":"2026-12-06"
};
// Public highlights describe what members can use, rather than implementation or test details.
const NX_DAILY_HIGHLIGHTS = {
 "2026-12-11":{title:"A smoother Nexus experience", notes:[
  "Settings are easier to browse and search, especially on mobile. Server and channel settings have a clearer layout.",
  "Catch up on unread chats and mentions in one place. You can group messages, browse shared pictures and choose your push-to-talk key.",
  "Signing in, invitations and notifications are more reliable. Unsent drafts stay with the right conversation.",
  "Server teams can find members by name or role and preview channel access. Low-resource mode keeps decorative effects out of the way."
 ]},
 "2026-12-10":{title:"Make Nexus feel like home",notes:[
  "A cleaner chat and server layout gives you more room to talk. Choose compact or spacious layouts, a classic colour theme and accessibility preferences.",
  "Find settings faster, use keyboard shortcuts and create channels directly inside categories.",
  "Server members can send friends single-use invitations. Platform moderation remains separate from normal membership."
 ]},
 "2026-12-09":{title:"More ways to create and connect",notes:[
  "Try the Developer Studio preview to design and test bot ideas, or browse free creator templates. Live bot hosting and paid purchases aren't available yet.",
  "Bring selected channels and roles from an existing community into a new private Nexus server. Messages and members are not transferred automatically.",
  "Share ideas, vote on suggestions and report safety concerns. Read messages aloud, use dictation, or try easier reading options.",
  "Enjoy more reliable profile effects and clearer connection status during chats and calls."
 ]},
 "2026-12-07":{title:"Profiles with more personality",notes:[
  "Explore richer animated profile collections, better-fitting nameplates and more readable previews on phones.",
  "Enjoy a layered workspace and smoother decorations. Reduced motion keeps the experience comfortable.",
  "Switch chats without losing your draft, and reopen support replies more easily."
 ]},
 "2026-12-06":{title:"More control over communities and profiles",notes:[
  "Personalise your profile with matching backgrounds and animated collections, or adjust spatial depth and motion in Appearance.",
  "Community teams have additional join and mention controls, and dedicated support staff can help with tickets."
 ]}
};
function nxReleaseDayGroups(rows){
 const groups=[], byDay=new Map();
 for(const row of rows){
  const day=NX_RELEASE_DAYS[row[0]]||'';
  if(day&&byDay.has(day)){byDay.get(day).rows.push(row);continue;}
  const group={day,rows:[row]};groups.push(group);if(day)byDay.set(day,group);
 }
 return groups;
}
function nxReleaseWordMatches(word,rows,hay){
 const version=word.match(/^v?(\d+\.\d+\.\d+)$/);
 return version?rows.some(row=>row[0]===version[1]):hay.includes(word);
}
function nxReleaseGroupMatches(group,query){
 const words=String(query||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
 const daily=NX_DAILY_HIGHLIGHTS[group.day];
 const hay=[group.day,...(daily?[daily.title,...daily.notes]:[]),...group.rows.flatMap(([v,t,n])=>['v'+v,t,...n])].join(' ').toLowerCase();
 return words.every(word=>nxReleaseWordMatches(word,group.rows,hay));
}
function nxReleaseGroupMedia(group){
 const counts=new Map();
 for(const items of Object.values(NX_RELEASE_ART))for(const item of items)counts.set(item[0],(counts.get(item[0])||0)+1);
 const out=[];
 for(const [version] of group.rows){
  for(const item of NX_RELEASE_ART[version]||[]){
   const file=item[0];
   if(!file||file.startsWith('generated:')||file==='release-illustrated.svg'||counts.get(file)!==1)continue;
   out.push({version,item});
  }
 }
 return out;
}
function nxReleaseMatches(row,query){const [version,title,notes]=row;const art=NX_RELEASE_ART[version]||[];const hay=['v'+version,title,...notes,...art.flatMap(x=>x.slice(1))].join(' ').toLowerCase();return String(query||'').toLowerCase().trim().split(/\s+/).filter(Boolean).every(word=>nxReleaseWordMatches(word,[row],hay));}
const NX_RELEASE_SEEN_KEY='nx-release-notes-seen-v1';
let nxReleaseNotesReady=false, nxReleaseSeenInMemory='';
function nxCompareReleaseVersions(a,b){
 const parse=v=>typeof v==='string'&&/^\d+(?:\.\d+){0,4}$/.test(v)?v.split('.').map(Number):[];
 const x=parse(a),y=parse(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return Math.sign(d);}return 0;
}
function nxReleaseAlreadySeen(){
 let stored='';try{stored=localStorage.getItem(NX_RELEASE_SEEN_KEY)||'';}catch(_){}
 return [stored,nxReleaseSeenInMemory].some(v=>v&&nxCompareReleaseVersions(v,NX_VERSION)>=0);
}
function nxMarkReleaseSeen(){
 nxReleaseSeenInMemory=NX_VERSION;
 try{const old=localStorage.getItem(NX_RELEASE_SEEN_KEY);if(!old||nxCompareReleaseVersions(old,NX_VERSION)<0)localStorage.setItem(NX_RELEASE_SEEN_KEY,NX_VERSION);}catch(_){}
}
function nxReleaseEntries(){
 const rows=NX_CHANGELOG.filter(r=>nxCompareReleaseVersions(r[0],NX_VERSION)<=0);
 return rows.sort((a,b)=>nxCompareReleaseVersions(b[0],a[0]));
}
function nxReleaseIllustration(version,label,kind){
 const s=(version+' '+label).split('').reduce((n,x)=>(n*31+x.charCodeAt(0))>>>0,7);
 const palettes=[['#151b38','#7458c7','#b5a5ff'],['#112b32','#278c89','#a0eadb'],['#292037','#a24f75','#ffc6d4'],['#28241b','#a87538','#ffdf9d'],['#152536','#4375b1','#9ad8ff']];
 const [dark,accent,light]=palettes[s%palettes.length];
 const words=label.toLowerCase();
 const type=kind||(/profile|avatar|effect|cosmetic|banner|nameplate|style/.test(words)?'cosmetics':/voice|video|call|stream|screen share/.test(words)?'calls':/setting|security|moderation|role|permission|account|admin/.test(words)?'settings':/discover|community|server|channel|chat|message|friend|navigation/.test(words)?'workspace':'history');
 const rect=(x,y,w,h,fill='#ffffff',op=.12,rx=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" opacity="'+op+'"/>';
 const circle=(x,y,r,fill,op=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" opacity="'+op+'"/>';
 let scene='';
 if(type==='review'){
  scene=rect(125,32,470,235,'#111525',1,15)+rect(139,45,442,35,accent,.7,8)+rect(153,58,143,8,light,.9);
  for(let i=0;i<3;i++){let y=93+i*51;scene+=rect(139,y,442,43,'#ffffff',.08,7)+circle(163,y+21,11,i===1?'#7bdcb1':light,.9)+rect(183,y+11,180-i*20,8,light,.8)+rect(183,y+25,120,5,light,.35)+rect(466,y+11,98,21,i===1?'#327e63':accent,.95,6);}
  scene+='<path d="M510 165l7 7 15-16" fill="none" stroke="#d9ffec" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M100 170q-44-36 0-72m-18 0h18v18" stroke="'+light+'" fill="none" stroke-width="4" stroke-linecap="round"/>';
 }else if(type==='living'){
  scene=rect(245,21,230,258,'#101522',1,16)+rect(255,32,210,93,accent,.85,8)+circle(292,121,30,light)+circle(292,121,25,dark)+rect(263,166,184,27,accent,.75,6)+rect(275,176,100,6,light,.9)+rect(263,211,182,6,light,.45)+rect(263,230,141,6,light,.25);
  scene+='<rect x="246" y="22" width="228" height="255" rx="15" fill="none" stroke="'+light+'" stroke-width="3" stroke-dasharray="24 7"/><path d="M86 180Q170 35 260 95M462 225Q540 90 635 53" fill="none" stroke="'+light+'" stroke-opacity=".65" stroke-width="2" stroke-dasharray="7 8"/>';
  for(let i=0;i<12;i++){const x=105+(i*103)%515,y=22+(i*67)%255;scene+='<path d="M'+x+' '+(y-10)+'l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="'+light+'" opacity=".8"/>';}
 }else if(type==='identity'){
  scene=rect(99,24,522,251,'#101522',1,16)+rect(112,36,154,224,dark,1,9)+rect(275,36,331,224,'#202636',1,9);
  scene+=rect(124,53,128,9,light,.55)+rect(124,72,111,6,light,.25);
  for(let i=0;i<4;i++){const y=91+i*36;scene+=circle(136,y+13,10,accent)+rect(152,y+9,84,7,light,.65);}
  for(let i=0;i<4;i++){const y=52+i*48;scene+=rect(288,y,305,40,i%2?dark:accent,.85,8)+circle(311,y+20,15,light)+circle(311,y+20,12,dark)+rect(335,y+13,106-i*8,8,light,.95)+rect(335,y+25,65+i*12,4,light,.45)+'<path d="M560 '+(y+5)+'l5 10 12 5-12 5-5 10-5-10-12-5 12-5Z" fill="'+light+'" opacity=".8"/>';}
  scene+=rect(121,235,136,22,accent,.9,6);
 }else if(type==='cosmetics'){
  scene=rect(232,28,255,244,'#111522',1,18)+rect(244,40,231,86,accent,1,11)+'<path d="M244 108L300 65 337 104 389 59 475 100V126H244Z" fill="'+dark+'" opacity=".65"/>'+circle(420,63,21,light,.84)+circle(286,126,36,dark)+circle(286,126,31,light,.9)+circle(286,126,24,accent)+rect(252,170,180,30,accent,.58,8)+rect(265,180,118,7,light,.95,3)+rect(254,216,198,6,light,.4)+rect(254,234,145,6,light,.25);
  for(let i=0;i<9;i++){const x=188+(i*89+s)%345,y=15+(i*63+s)%269;scene+='<path d="M'+x+' '+(y-8)+'l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="'+light+'" opacity=".75"/>';}
 }else if(type==='calls'){
  scene=rect(93,39,534,222,'#101522',1,15);
  for(let i=0;i<4;i++){let x=109+(i%2)*253,y=54+Math.floor(i/2)*79;scene+=rect(x,y,245,72,i%2?accent:dark,1,9)+circle(x+122,y+32,20,light,.9)+circle(x+122,y+27,8,dark)+ '<path d="M'+(x+108)+' '+(y+46)+'q14 -19 28 0" fill="'+dark+'"/>';}
  for(let i=0;i<5;i++)scene+=circle(298+i*32,239,12,i===4?'#e75e70':accent)+rect(292+i*32,236,12,5,'#fff',.88,2);
 }else if(type==='settings'){
  scene=rect(112,30,496,240,'#111522',1,13)+rect(112,30,145,240,dark,1,13);
  for(let i=0;i<6;i++)scene+=rect(128,54+i*29,111,19,i===2?accent:light,i===2?.9:.17);
  scene+=rect(278,52,140,12,light,.9);
  for(let i=0;i<4;i++)scene+=rect(278,84+i*38,306,27,'#fff',.08)+rect(292,94+i*38,112,6,light,.48)+rect(540,90+i*38,32,15,i%2?accent:'#55596b',1,8)+circle(548+(i%2)*15,97+i*38,6,'#fff');
 }else if(type==='workspace'){
  scene=rect(71,29,578,241,'#111522',1,12)+rect(71,29,56,241,dark,1,12)+rect(127,29,147,241,'#202636',1,2)+rect(274,29,375,34,accent,.35,2);
  for(let i=0;i<5;i++)scene+=circle(99,56+i*41,16,i===1?accent:light,i===1?1:.25);
  for(let i=0;i<6;i++)scene+=rect(138,73+i*28,124,18,i===2?accent:light,i===2?.65:.12);
  for(let i=0;i<4;i++)scene+=circle(296,83+i*37,10,accent,.85)+rect(315,76+i*37,76+(i%2)*35,7,light,.78)+rect(315,88+i*37,220-(i%3)*40,5,light,.27);
  scene+=rect(285,232,352,25,'#fff',.09,8);
 }else{
  scene=rect(190,35,340,230,'#101522',1,15)+rect(211,54,298,27,accent,.8);
  for(let i=0;i<4;i++)scene+=circle(232,108+i*38,10,accent)+rect(254,102+i*38,230-(i%3)*30,8,light,.68)+rect(254,115+i*38,130+i*17,5,light,.25);
 }
 const dots=Array.from({length:20},(_,i)=>circle((i*71+s)%720,(i*53+s)%300,1+i%3,light,.15)).join('');
 const v=String(version).replace(/[^0-9.]/g,'');
 const xml=text=>String(text).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]));
 const caption=xml(label.length>62?label.slice(0,59)+'…':label);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="720" height="300" viewBox="0 0 720 300"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="'+dark+'"/><stop offset="1" stop-color="'+accent+'"/></linearGradient></defs><rect width="720" height="300" fill="url(#bg)"/>'+dots+scene+'<rect x="0" y="258" width="720" height="42" fill="'+dark+'"/><text x="18" y="284" font-family="system-ui,sans-serif" font-size="15" font-weight="bold" fill="'+light+'">'+caption+'</text><text x="700" y="284" text-anchor="end" font-family="system-ui,sans-serif" font-size="12" fill="'+light+'">V'+v+'</text></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}

function nxReleaseFeature(file,label,detail,version,currentGroup=false){
 const feature=el('figure','nx-release-feature'),copy=el('figcaption','nx-release-feature-copy');
 copy.append(el('h4','',label),el('p','',detail));
 // Only release-owned local video files are eligible; no autoplay or remote embeds.
 const videoPath=/^assets\/releases\/[0-9.]+\/[a-zA-Z0-9_-]+\.(mp4|webm)$/i;
 if(videoPath.test(file)&&file.startsWith('assets/releases/'+version+'/')){
  const video=el('video','nx-release-video');video.src='./'+file;video.controls=true;video.preload='none';video.playsInline=true;video.setAttribute('aria-label',label);
  video.addEventListener('error',()=>{video.remove();copy.append(el('small','muted','Video unavailable.'));},{once:true});
  feature.append(video,copy);return feature;
 }
 // Do not substitute a generated picture for missing media.
 if(!file||file.startsWith('generated:')||file==='release-illustrated.svg')return null;
 const img=el('img','nx-release-art'),illustrated=file.toLowerCase().endsWith('.svg');
 if(illustrated)copy.append(el('small','muted','Illustration · not a screenshot'));
 img.alt=label+(illustrated?' (illustration)':'');img.loading=currentGroup||version===NX_VERSION?'eager':'lazy';img.decoding='async';img.width=720;img.height=300;
 img.onerror=()=>{feature.remove();};
 img.src='./'+file;
 feature.append(img,copy);return feature;
}
// Explicit batches prevent older same-day artwork from reappearing in future highlights.
const NX_LATEST_RELEASE_BATCHES={'19.1.12':['19.1.12','19.1.11','19.1.10']};
function nxLatestReleaseRows(rows,version){
 const batch=NX_LATEST_RELEASE_BATCHES[version]||[version];
 return rows.filter(row=>batch.includes(row[0])).map(row=>{
  // Describe the current behaviour in the latest overview; keep historical notes unchanged.
  if(version==='19.1.12'&&row[0]==='19.1.11')return [row[0],'Relevant images for every update',['Browse the full release history with a distinct image for each version. Earlier records without feature details are clearly labelled.']];
  return row;
 });
}
function nxOpenReleaseNotes(automatic=false){
 const dialog=$('nxReleaseDialog');if(!dialog||dialog.open)return false;
 const list=$('nxReleaseList'),search=$('nxReleaseSearch'),heading=$('nxReleaseHeading'),history=$('nxReleaseHistory'),latest=$('nxReleaseLatest'),intro=$('nxReleaseIntro');
 let showHistory=!automatic;const allRows=nxReleaseEntries(),groups=nxReleaseDayGroups(allRows),latestRows=nxLatestReleaseRows(allRows,NX_VERSION);
 function render(){
  heading.textContent=showHistory?'Update history':'What’s new in Nexus';
  intro.textContent=showHistory?'Explore Nexus updates by day.':'Here’s what’s new and what you can try.';
  history.hidden=showHistory;latest.hidden=!showHistory;search.hidden=!showHistory;
  nxReleaseDisposeMedia();list.replaceChildren();
  const visible=showHistory?groups.filter(group=>nxReleaseGroupMatches(group,search.value)):latestRows.length?[{day:NX_RELEASE_DAYS[NX_VERSION]||'',rows:latestRows}]:[];
  for(const group of visible){
   const rows=group.rows,version=rows[0][0],daily=showHistory?NX_DAILY_HIGHLIGHTS[group.day]:null;
   const current=rows.some(row=>nxCompareReleaseVersions(row[0],NX_VERSION)===0);
   const section=el('article','nx-release-entry'+(current?' nx-release-current':''));
   if(group.day)section.dataset.releaseDay=group.day;
   const head=el('div','nx-release-entry-head');
   if(group.day)head.append(el('span','nx-release-version',new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'Europe/London'}).format(new Date(group.day+'T12:00:00Z'))));
   head.append(el('span','nx-release-version',rows.length>1?'V'+rows[rows.length-1][0]+' – V'+version:'V'+version));
   if(current)head.append(el('span','nx-release-current-tag','Your version'));
   section.append(head,el('h3','nx-release-title',daily?daily.title:rows[0][1]));
   if(!showHistory)section.append(nxReleaseOverviewMedia(rows));
   const notes=daily?[...daily.notes]:rows.flatMap(row=>row[2]);
   if(rows.some(row=>row[0]==='19.1.5'))notes.unshift('Update history now groups the day’s changes together, with shorter explanations and relevant media when available.');
   const copy=el('div','nx-release-points');
   for(const note of [...new Set(notes)])copy.append(el('p','',note));section.append(copy);
   const originalMedia=showHistory?nxReleaseGroupMedia(group):[];
   for(const row of rows){
    const media=nxReleaseVersionMedia(row,current&&row[0]===version);
    const detail=el('details','nx-release-version-details');detail.append(el('summary','','Full V'+row[0]+' notes'));const points=el('ul');for(const note of row[2])points.append(el('li','',note));detail.append(points);
    // Original images are scoped to their own archived version and loaded only on expansion.
    const assets=originalMedia.filter(x=>x.version===row[0]&&!/\.(mp4|webm)$/i.test(x.item[0]));
    if(assets.length)detail.addEventListener('toggle',()=>{
     if(!detail.open||detail.dataset.mediaLoaded)return;
     detail.dataset.mediaLoaded='true';
     for(const {version:mediaVersion,item} of assets){const feature=nxReleaseFeature(...item,mediaVersion,false);if(feature)detail.append(feature);}
    });
    media.append(detail);section.append(media);
   }
   if(rows.some(row=>row[0]==='17.15.0')){const more=el('a','nx-release-detail-link','Illustrated release report');more.href='./release-17-15.html';section.append(more);}
   list.append(section);
  }
  if(!list.childElementCount)list.append(el('p','muted nx-release-empty','No updates match your search. Try a different word.'));
 }
 search.value='';search.oninput=render;
 history.onclick=()=>{showHistory=true;render();list.scrollTop=0;search.focus();};
 latest.onclick=()=>{showHistory=false;search.value='';render();list.scrollTop=0;history.focus();};
 render();list.scrollTop=0;try{dialog.showModal();}catch(_){return false;}
 $('nxReleaseDone').focus({preventScroll:true});nxMarkReleaseSeen();return true;
}
function nxMaybeShowReleaseNotes(){
 if(!user||!nxReleaseNotesReady||nxReleaseAlreadySeen()||nxPendingVersion||nxUpdateNavigating||!nxCanUpdate())return;
 if(!NX_CHANGELOG.some(row=>nxCompareReleaseVersions(row[0],NX_VERSION)===0))return;
 if(document.activeElement?.matches('input,textarea,[contenteditable=true]'))return;
 nxOpenReleaseNotes(true);
}
function nxInstallReleaseNotes(){
 const dialog=el('dialog','nx-release-dialog');dialog.id='nxReleaseDialog';dialog.setAttribute('aria-labelledby','nxReleaseHeading');
 const top=el('div','nx-release-top');const title=el('h2','','Update history');title.id='nxReleaseHeading';const close=nxIconButton(btn('Close update history',()=>dialog.close(),'ghost'),'close','Close update history',true);top.append(title,close);
 const intro=el('p','muted');intro.id='nxReleaseIntro';const search=el('input');search.id='nxReleaseSearch';search.type='search';search.placeholder='Search versions or changes';search.setAttribute('aria-label','Search update history');
 const list=el('section','nx-release-list');list.id='nxReleaseList';list.setAttribute('aria-label','Release notes');
 const footer=el('div','nx-release-footer');const history=btn('View all updates',null,'ghost');history.id='nxReleaseHistory';const latest=btn('Latest highlights',null,'ghost');latest.id='nxReleaseLatest';const done=btn('Got it',()=>dialog.close(),'primary');done.id='nxReleaseDone';footer.append(history,latest,done);
 dialog.addEventListener('close',nxReleaseDisposeMedia);dialog.append(top,intro,search,list,footer);document.body.append(dialog);
 $('nxReleaseLogin')?.addEventListener('click',()=>nxOpenReleaseNotes());
 setInterval(nxMaybeShowReleaseNotes,1000);
}
