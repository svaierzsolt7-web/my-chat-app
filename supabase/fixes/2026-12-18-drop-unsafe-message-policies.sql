-- Nexus database fix — prepared 18 December 2026. NOT APPLIED to production yet.
--
-- Why: public.nx_messages has two legacy permissive policies that skip the ownership check.
-- Postgres ORs permissive policies, so any member who can post in a channel could, through
-- the direct REST API, edit another user's message or insert a message with another user_id.
--
-- What this does:
--   Drops nx_message_send_109  (INSERT without user_id = auth.uid())
--   Drops nx_message_edit_109  (UPDATE of any message by any member with posting rights)
--   Drops nx_message_edit      (UPDATE duplicate that required the same permission)
--   Re-creates nx_message_edit bound to the author only (same rule as before).
-- Kept: nx_message_send (user_id = auth.uid() AND nx_can_send),
--       nx_message_read + nx_message_access_109 (read access),
--       nx_message_delete (author or server staff).
--
-- How to apply (owner only):
--   1. Take a backup or confirm point-in-time recovery is available.
--   2. Test in an isolated database first (two accounts: member A and member B).
--   3. Paste in Supabase Dashboard -> SQL Editor and run as one transaction.
--   4. Verify: member can send and edit own message; staff can delete; member cannot edit
--      another member's message or insert with another user_id via /rest/v1/nx_messages.
--
-- Rollback (restores the previous, unsafe state - only if needed):
--   CREATE POLICY nx_message_send_109 ON public.nx_messages FOR INSERT TO authenticated
--     WITH CHECK (nexus_private.nx_can_send(channel_id));
--   CREATE POLICY nx_message_edit_109 ON public.nx_messages FOR UPDATE TO authenticated
--     USING (nexus_private.nx_can_send(channel_id)) WITH CHECK (nexus_private.nx_can_send(channel_id));

BEGIN;

DROP POLICY IF EXISTS nx_message_send_109 ON public.nx_messages;
DROP POLICY IF EXISTS nx_message_edit_109 ON public.nx_messages;
DROP POLICY IF EXISTS nx_message_edit ON public.nx_messages;

CREATE POLICY nx_message_edit ON public.nx_messages
  FOR UPDATE TO authenticated
  USING ((user_id = ( SELECT auth.uid() AS uid)) AND nexus_private.nx_can_send(channel_id))
  WITH CHECK ((user_id = ( SELECT auth.uid() AS uid)) AND nexus_private.nx_can_send(channel_id));

COMMIT;
