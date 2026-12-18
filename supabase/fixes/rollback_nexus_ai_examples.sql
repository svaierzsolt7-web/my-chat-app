-- Roll back after disabling example reuse or restoring the previous gateway.
-- Discards opt-in index rows only. Existing knowledge and chats are preserved.
drop table if exists public.nx_ai_examples;
