-- Nexus database fix — APPLIED to production on 18 December 2026.
-- Tracked migration: 20261218035604 nexus_fix_unsafe_legacy_message_policies
-- Verified after apply: policies on public.nx_messages are
--   INSERT nx_message_send   (user_id = auth.uid() AND nx_can_send)
--   UPDATE nx_message_edit   (user_id = auth.uid() AND nx_can_send)
--   DELETE nx_message_delete (author or server staff)
--   SELECT nx_message_read / nx_message_access_109 (read access)
--   plus nx_account_active and nx_mfa_verified_session
-- The legacy _109 insert/edit policies no longer exist.
--
-- Rollback (restores the previous, unsafe state - only if needed):
--   DROP POLICY IF EXISTS nx_message_edit ON public.nx_messages;
--   CREATE POLICY nx_message_send_109 ON public.nx_messages FOR INSERT TO authenticated
--     WITH CHECK (nexus_private.nx_can_send(channel_id));
--   CREATE POLICY nx_message_edit_109 ON public.nx_messages FOR UPDATE TO authenticated
--     USING (nexus_private.nx_can_send(channel_id)) WITH CHECK (nexus_private.nx_can_send(channel_id));

DROP POLICY IF EXISTS nx_message_send_109 ON public.nx_messages;
DROP POLICY IF EXISTS nx_message_edit_109 ON public.nx_messages;
DROP POLICY IF EXISTS nx_message_edit ON public.nx_messages;
CREATE POLICY nx_message_edit ON public.nx_messages
  FOR UPDATE TO authenticated
  USING (((user_id = ( SELECT auth.uid() AS uid)) AND nexus_private.nx_can_send(channel_id)))
  WITH CHECK (((user_id = ( SELECT auth.uid() AS uid)) AND nexus_private.nx_can_send(channel_id)));
