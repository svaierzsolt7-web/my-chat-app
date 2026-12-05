create function public.nx_reorder_channels(p_server uuid,p_rows jsonb)
returns void language plpgsql security invoker set search_path=''
as $$
declare n integer; affected integer;
begin
 if auth.uid() is null or not coalesce(nexus_private.nx_active(),false) or not coalesce(public.nx_mfa_allowed(),false)
    or not coalesce(nexus_private.nx_role(p_server) in ('owner','admin'),false) then
    raise exception 'Channel management permission required' using errcode='42501';
 end if;
 if jsonb_typeof(p_rows) is distinct from 'array' then raise exception 'Invalid channel layout'; end if;
 n:=jsonb_array_length(p_rows);
 if n not between 1 and 500 then raise exception 'Invalid channel count';end if;
 if exists(select 1 from jsonb_to_recordset(p_rows) as x(id uuid,category text,position integer,old_category text,old_position integer)
 where id is null or category is null or char_length(btrim(category)) not between 1 and 60 or lower(btrim(category))='archived' or position is null or position<0 or position>=n or old_category is null or old_position is null)
 or (select count(distinct x.id) from jsonb_to_recordset(p_rows) as x(id uuid))<>n
 or (select count(distinct x.position) from jsonb_to_recordset(p_rows) as x(position integer))<>n then raise exception 'Invalid channel layout';end if;
 perform 1 from public.nx_channels where server_id=p_server and not archived order by id for update;
 if (select count(*) from public.nx_channels where server_id=p_server and not archived)<>n
 or exists(select 1 from jsonb_to_recordset(p_rows) as x(id uuid,old_category text,old_position integer)
 left join public.nx_channels c on c.id=x.id and c.server_id=p_server and not c.archived
 where c.id is null or c.category is distinct from x.old_category or c.position is distinct from x.old_position) then
 raise exception 'Channel layout changed; refresh and try again';
 end if;
 update public.nx_channels c set category=btrim(x.category),position=x.position
 from jsonb_to_recordset(p_rows) as x(id uuid,category text,position integer)
 where c.id=x.id and c.server_id=p_server and not c.archived;
 get diagnostics affected=row_count;
 if affected<>n then raise exception 'Channel permissions or layout changed';end if;
end $$;
revoke all on function public.nx_reorder_channels(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.nx_reorder_channels(uuid,jsonb) to authenticated;
