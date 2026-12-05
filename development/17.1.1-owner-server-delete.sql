-- Owner-only permanent deletion of an active server; installation deletes no servers.
create function nexus_private.nx_owner_delete_server(p_server uuid,p_confirmation text,p_reason text)
returns void language plpgsql security definer set search_path=''
as $$
declare target_name text; target_channels uuid[];
begin
 perform nexus_private.nx_require_active();
 if auth.uid() is null or not public.nx_mfa_allowed() then
  raise exception 'Verified session required' using errcode='42501';
 end if;
 if p_server is null or p_server='65ec3d28-223c-48fe-a754-62cae0198b3d'::uuid then
  raise exception 'The official Nexus community is protected';
 end if;
 if p_confirmation is distinct from p_server::text then raise exception 'Type the exact server ID to confirm'; end if;
 if coalesce(char_length(btrim(p_reason)),0) not between 3 and 300 then raise exception 'Enter a reason (3-300 characters)';end if;
 select name into target_name from public.nx_servers where id=p_server and owner_id=auth.uid() and not suspended for update;
 if not found or not exists(select 1 from public.nx_members where server_id=p_server and user_id=auth.uid() and role='owner') then raise exception 'Only the current owner of an active server may delete it' using errcode='42501';end if;
 -- Reports cascade from server deletion. Keep all evidence intact until a separately reviewed retention design exists.
 if exists(select 1 from public.nx_reports where server_id=p_server) then
  raise exception 'Server has retained moderation reports. Contact Nexus support to preserve evidence.';
 end if;
 perform 1 from public.nx_channels where server_id=p_server order by id for update;
 select coalesce(array_agg(id),'{}'::uuid[]) into target_channels from public.nx_channels where server_id=p_server;
 delete from nexus_private.nx_msched where k='server' and s=any(target_channels);
 delete from nexus_private.nx_msave where k='server' and s=any(target_channels);
 delete from nexus_private.nx_mthread where k='server' and s=any(target_channels);
 delete from nexus_private.nx_mpoll where k='server' and s=any(target_channels);
 delete from nexus_private.nx_mentions where not dm and scope=any(target_channels);
 delete from nexus_private.nx_reactions where not dm and scope=any(target_channels);
 delete from nexus_private.nx_pins where not dm and scope=any(target_channels);
 delete from nexus_private.nx_read_marks where not dm and scope=any(target_channels);
 delete from nexus_private.nx_typing where not dm and scope=any(target_channels);
 delete from public.nx_servers where id=p_server;
 if not found then raise exception 'Server not found';end if;
 insert into nexus_private.nx_audit(actor,action,target) values(auth.uid(),'owner permanently deleted server: '||target_name||' | '||btrim(p_reason),p_server);
end $$;
revoke all on function nexus_private.nx_owner_delete_server(uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function nexus_private.nx_owner_delete_server(uuid,text,text) to authenticated;
create function public.nx_delete_own_server(p_server uuid,p_confirmation text,p_reason text)
returns void language sql security invoker set search_path=''
as $$ select nexus_private.nx_owner_delete_server(p_server,p_confirmation,p_reason); $$;
revoke all on function public.nx_delete_own_server(uuid,text,text) from public,anon,authenticated,service_role;
grant execute on function public.nx_delete_own_server(uuid,text,text) to authenticated;
