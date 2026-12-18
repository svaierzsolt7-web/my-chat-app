# Applied database fixes — 18 December 2026

All changes were applied to the live project `ihtitouawwcobnsmhcso` through tracked migrations with rollback SQL. No data rows were changed. `supabase_migrations.schema_migrations` now has 31 entries.

| Migration version | Name | Change | Status |
|---|---|---|---|
| 20261218035604 | `nexus_fix_unsafe_legacy_message_policies` | Dropped legacy `nx_message_send_109` and `nx_message_edit_109`; kept author-bound insert/edit rules on `public.nx_messages` | Applied and verified |
| 20261218035621 | `nexus_require_mfa_for_ceo_restrict_badges_report_file` | Added MFA gate to `nx_platform_restrict`, `nx_badges_set`, `nx_get_report_file` | Applied and verified |
| 2026121804xxxx | `nexus_mfa_gates_batch2_and_trigger_helpers_revoke` | Added MFA gate to `nx_platform_suspend`, `nx_resolve_report`, `nx_resolve_user_report`, `nx_safety_enforce`, `nx_safety_revoke`, `nx_safety_review_appeal`, `nx_feedback_decide`; revoked `EXECUTE` from `PUBLIC`/`anon` on trigger helpers `nx_mark_edited`, `nx_protect_general`, `rls_auto_enable` | Applied and verified |
| 2026121804xxxx | `nexus_limited_invite_revoke_require_active` | Added active-account check and audit row to `nx_limited_invite_revoke` | Applied and verified |

## Verified after apply

- `public.nx_messages` has 7 policies: `nx_message_send` (INSERT, `user_id = auth.uid()` AND `nx_can_send`), `nx_message_edit` (UPDATE, same), `nx_message_delete` (author or staff), two read policies, plus active-account and MFA-session policies. No ownership-free insert/update policy remains.
- All 10 CEO-only functions that write or read protected data now contain `nx_mfa_allowed()`: platform restrict/suspend, badges, report file, report resolve (server + user), safety enforce/revoke/appeal, feedback decide. The public wrapper functions are plain SQL that call the private gated functions, so the gate applies to both names.
- The three trigger helpers report `anon_exec = false` and `auth_exec = false`. Three triggers still use them.
- `nx_limited_invite_revoke` now calls `nx_require_active()` and writes an audit row.

## Live role tests (run with real member claims, rolled back)

Member account with role `member` in server `65ec3d28…`, signed in as `aal1`:

| Test | Result |
|---|---|
| Read messages in own server (`87e318cc…`) | 5 rows, allowed |
| Read messages in a private server the member is not in (`d422c42f…`) | 0 rows, blocked by RLS |
| Delete another member's message | 0 rows, blocked by policy |
| Delete own message | 1 row, allowed |
| Call `nx_platform_suspend` as non-CEO | `Not permitted` |
| Call `nx_safety_revoke` as non-CEO | `Not permitted` |

After the tests the table still had 8 messages and the test message still existed. The test transaction was rolled back.

## Table grant correction

The first permission review said no `public` tables have direct grants. That is not true for the newer tables. `authenticated` has:

- SELECT on `profiles`, `nx_servers`, `nx_members`, `nx_channels`, `nx_messages`, `nx_dm_messages`, `nx_friends`, `nx_reports`, `nx_user_reports` and the `nx_ai_*` tables.
- DELETE on `nx_messages`, `nx_dm_messages` and some `nx_ai_*` tables.
- INSERT/UPDATE only on `nx_ai_*` tables.
- No grants to `anon` on any table.

RLS policies are therefore the real boundary for direct reads and deletes, and the live tests above confirm them for the message path.

## Function sweep results

- Automated sweep 1: every authenticated-callable `SECURITY DEFINER` function that writes (INSERT/UPDATE/DELETE) was checked for a guard token. All had a guard except `nx_limited_invite_revoke`, which was fixed.
- Automated sweep 2: 26 functions that reference private data or write without a standard guard token were read in full. All check caller identity or an access helper, except the one fix above. Helpers checked: `nx_chat_access` and `nx_lfg_access` call `nx_require_active`; `nx_dm_allowed`, `nx_gjoined`, `nx_maccess`, `nx_voice_scope_allowed` include `nx_is_active`; `nx_channel_access_for` includes `nx_is_active`; `nx_require_role_owner` calls `nx_require_active`.
- This is a heuristic sweep plus a full read of 37 functions. It is not a line-by-line sign-off of every function.

## Legacy tables

`public.channels` (3 rows) and `public.messages` (1 row, "Hi", 1 Dec 2026) still exist. `anon` and `authenticated` have **no table privileges** on them, so they are not reachable through the API despite their old policies. The app code does not reference them. Data left in place; drop or archive later.

## Still open from the review

- Remaining line-by-line function review; schema baseline (`supabase/baseline/`) still needs function bodies and a restore test.
- Anonymous execute on `nexus_private.is_member()` and `member_role()` is already absent; they remain callable by `authenticated` but only return the caller's own legacy profile role.
- Two-account UI tests in the browser still need real test accounts.
