# Nexus database permission review — first pass (18 December 2026)

Read-only review of the live database `ihtitouawwcobnsmhcso`. No database change was made. This is the first pass, not the full 179-function sign-off.

## Scope and method

- Listed all 229 functions in `public` and `nexus_private`: 179 are `SECURITY DEFINER`. 178 are callable by `authenticated`; 1 (`public.nx_mfa_pre_request`) is callable by `anon` (Supabase MFA hook, expected).
- Checked table grants: no `public` or `nexus_private` table grants to `anon` or `authenticated`. All access is through RPCs, with 68 RLS policies backing direct table reads on the `public` tables that PostgREST exposes.
- Read full text of the highest-risk policies and a first group of functions.
- Reviewed in detail this pass: all 68 RLS policies, `nx_platform_restrict`, `nx_staff_set`, `nx_badges_set`, `nx_get_file`, `nx_get_report_file`, `nx_send_file`, `nx_join_server`, `nx_voice_signal`, `nx_ceo_mode_set`, `nx_ceo_delete_server`, `nx_owner_delete_server`, plus `nx_creator_*` and `nx_dev_*` from the migration history.

## Findings

### High — any member with posting rights can edit or spoof other members' channel messages through the direct REST API

File: `public.nx_messages`, policies `nx_message_edit_109` and `nx_message_send_109`.

- **UPDATE:** `nx_message_edit_109` uses only `USING (nx_can_send(channel_id)) WITH CHECK (nx_can_send(channel_id))`. Postgres ORs permissive policies, so the stricter `nx_message_edit` policy is bypassed. Any signed-in member who can post in a channel can update any message row in that channel (change another user's body, user_id, image_data or reply_to) with their own token through `PATCH /rest/v1/nx_messages`.
- **INSERT:** `nx_message_send_109` uses only `WITH CHECK (nx_can_send(channel_id))`. It does not require `user_id = auth.uid()`. A member can insert a message with any `user_id` (impersonation).

The app UI only edits own messages, so normal users are not affected in the UI. The risk is a direct API call with a valid account token.

**Recommended fix (needs owner approval before applying):**

```sql
BEGIN;
DROP POLICY nx_message_send_109 ON public.nx_messages;
DROP POLICY nx_message_edit_109 ON public.nx_messages;
DROP POLICY nx_message_edit ON public.nx_messages;  -- duplicate; keep the stricter remaining rules
-- Keep: nx_message_send (checks user_id = auth.uid() AND nx_can_send),
--       nx_message_read / nx_message_access_109 (read checks),
--       nx_message_delete (author or staff).
COMMIT;
```

Verify after applying: a member can still send and edit own messages; staff can still delete; nobody can edit another user's message or insert with another `user_id`. Do not apply during this audit; test it in an isolated database first.

### Medium — several CEO-only functions do not require an MFA-verified session

These checked functions require `nx_platform_owner()` but not `public.nx_mfa_allowed()`:

- `nexus_private.nx_platform_restrict` (platform ban/suspend/restore). Can ban any account or remove voice sessions.
- `public.nx_badges_set` (award/remove badges). Validates catalogue and reason; writes audit.
- `public.nx_get_report_file` (read reported attachments). Writes an audit row on each read.

`nx_staff_set`, `nx_ceo_mode_set`, `nx_ceo_delete_server` and `nx_owner_delete_server` do require MFA. A stolen CEO session at the password-only level could use the three above. Add the same MFA gate for consistency.

### Low — trigger and event-trigger functions granted to `anon`

- `GRANT EXECUTE ... TO anon`: `nexus_private.nx_mark_edited()`, `nexus_private.nx_protect_general()`, `public.rls_auto_enable()`.
- Trigger functions cannot be called directly, so this is not currently exploitable. It is still wider than needed. Revoke `anon` (and `authenticated` for the event trigger) when convenient.

### Low — leftover legacy tables remain exposed with their own policies

`public.channels` and `public.messages` (bigint ids, older schema) still exist with permissive member policies based on `is_member()`. The app uses `nx_channels`/`nx_messages`. If no longer needed, revoke or archive them after checking for historical data.

## Confirmed good in this pass

- `nx_ceo_delete_server` / `nx_owner_delete_server`: platform-owner or owner check, MFA, exact typed confirmation, reason length, audit row, protects the official community, refuses deletion while moderation reports exist. Owner delete also checks not suspended and owner membership.
- `nx_ceo_mode_set`: CEO + MFA, reason required, cannot target suspended server when enabling; protected-member triggers on `nx_members`, bans and timeouts stop moderation of a member on active CEO duty.
- `nx_staff_set`: CEO + MFA, cannot change self, reason required, audit row.
- `nx_platform_restrict`: owner check, cannot target self, fixed duration list, reason required, audit + safety case, removes active voice sessions on ban.
- `nx_creator_publish` / `nx_creator_theme_decide` / `nx_dev_decide`: CEO-only decisions, decision text length limits, audit.
- `nx_get_file`: checks active account; DM files require `nx_dm_allowed`; channel files require `nx_can_read`.
- `nx_send_file`: active check; DM/channel permission checks; MIME whitelist; filename checks; strict base64; 4 MiB per file; daily per-account count (40) and size (16 MiB) quotas; 100 MiB community cap; serialized quota lock; permission re-check after waiting.
- `nx_join_server`: active account + profile; invite path requires non-suspended server; server-ID path requires `is_public` and not suspended; ban/pause checks run in `nx_join_safety_guard` trigger.
- `nx_voice_signal`: both sessions valid within 45 s, same room type and scope, both allowed by `nx_voice_scope_allowed`; payload limited to offer/answer/ice and 40 KB; 250 pending signals cap.
- All 91 tables have RLS enabled. Private tables (`nexus_private`) have no direct grants or policies and are reached only from guarded functions.
- No direct table grants to `anon` or `authenticated` on any `public` or `nexus_private` table.

## Remaining work in the review (next batches)

1. Review the remaining authenticated-callable `SECURITY DEFINER` functions by area:
   - Files and report evidence (rest): `nx_group_file_get`, `nx_group_file_send`,
   - Messaging helpers: `nx_mact`, `nx_mextras`, `nx_mforward`, `nx_mschedule`, `nx_mthread_*`, `nx_mpoll_*`, `nx_chat_*`, `nx_react`, `nx_pin`, `nx_report*`, `nx_forward_text`.
   - Invites and joins: `nx_limited_invite_*`, `nx_invite`, `nx_member_action`, `nx_server_member_action`, `nx_platform_join`, `nx_ceo_member_action`.
   - Roles and channels: `nx_channel_save_access`, `nx_reorder_channels`, `nx_custom_role_*`, `nx_server_art_*`, `nx_phrase_rules_*`, `nx_slow_*`, `nx_timeout_*`.
   - Voice: `nx_voice_join*`, `nx_voice_poll*`, `nx_voice_roster`, `nx_voice_leave`, `nx_turn_authorize`, `nx_voice_turn_authorize`.
   - Safety, notices, support: `nx_safety_*`, `nx_notice_*`, `nx_support_*`, `nx_deletion_*`, `nx_platform_users`, `nx_platform_suspend`, `nx_platform_ban`, `nx_resolve_report*`.
   - Community/admin: `nx_create_server`, `nx_owner_offer_*`, `nx_events_*`, `nx_ticket_*`, `nx_lfg_*`, `nx_xp_*`, `nx_presence_*`, `nx_push_*`, `nx_cosmetics_*`, `nx_friend_*`, `nx_group_*`, `nx_privacy_*`, `nx_my_*_export/snapshot`, `nx_mscheduler_status`, `nx_mfa_install_status`, `nx_klipy_quota`.
2. Write the check list per function: caller identity, active account, MFA, membership/role, target ownership, rate/quota, input validation, audit.
3. Run two-account negative tests in an isolated environment before changing any policy.

## Status

- First pass complete. The High finding fix is prepared but **not applied**.
- Schema baseline (tables, constraints, indexes, policies, triggers, grants) is exported; function bodies dump is the next export step.
