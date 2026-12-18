# Applied database fixes — 18 December 2026

| Migration version | Name | Change | Status |
|---|---|---|---|
| 20261218035604 | `nexus_fix_unsafe_legacy_message_policies` | Dropped legacy `nx_message_send_109` and `nx_message_edit_109`; kept author-bound insert/edit rules on `public.nx_messages` | Applied and verified |
| 20261218035621 | `nexus_require_mfa_for_ceo_restrict_badges_report_file` | Added MFA gate to `nx_platform_restrict`, `nx_badges_set`, `nx_get_report_file` | Applied and verified |

Both migrations were applied through `SUPABASE_APPLY_A_MIGRATION` with rollback SQL stored with the migration. No data rows were changed. `supabase_migrations.schema_migrations` now has 29 entries.

## Verified after apply

- `public.nx_messages` has 7 policies: `nx_message_send` (INSERT, `user_id = auth.uid()` AND `nx_can_send`), `nx_message_edit` (UPDATE, same), `nx_message_delete` (author or staff), two read policies, plus active-account and MFA-session policies. No ownership-free insert/update policy remains.
- All three functions report the MFA check and keep `EXECUTE` for `authenticated` only.

## Related changes

- App fix `8bb8c77` (live): the normal Join dialog accepts a public server ID (workspace `community-tools.js`).
- App test `15280103`: `tests/join-by-id.cjs`.
- Review report: `NEXUS-PERMISSION-REVIEW-2026-12-18.md` (first pass).

## Still open from the review (not applied)

- CEO-only functions that still lack the MFA gate: `nx_safety_enforce`, `nx_safety_revoke`, `nx_safety_review_appeal`, `nx_platform_suspend`, `nx_resolve_report`, `nx_resolve_user_report`, `nx_feedback_decide`. Next batch: read each body, add `public.nx_mfa_allowed()`, test.
- Low: `anon` execute on trigger functions `nexus_private.nx_mark_edited()`, `nexus_private.nx_protect_general()` and `public.rls_auto_enable()`.
- Low: legacy `public.channels` / `public.messages` tables are still exposed with older policies.
- Review of the remaining authenticated-callable functions continues; schema baseline (`supabase/baseline/`) still needs function bodies and a restore test.
