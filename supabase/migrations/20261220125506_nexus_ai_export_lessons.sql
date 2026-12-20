-- Owner-only training export. Keep examples separate from chats and ratings.
create function public.nx_ai_export_lessons() returns jsonb
language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is distinct from '37181b5b-9893-4fa1-b358-781e10359bda'::uuid then
  raise exception 'Owner only' using errcode='42501';
 end if;
 return coalesce((select jsonb_agg(jsonb_build_object('question',question,'answer',answer) order by question) from nx_learning.lessons),'[]'::jsonb);
end $$;
revoke execute on function public.nx_ai_export_lessons() from public,anon;
grant execute on function public.nx_ai_export_lessons() to authenticated;
