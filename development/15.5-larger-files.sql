-- Candidate: install only after the combined 10,000-character migration and on a test database first.
-- Increases individual file limit to 8 MiB; retains daily 16 MiB and global 100 MiB quotas.
begin;
set local lock_timeout='5s';
do $guard$
begin
 if to_regprocedure('public.nx_message_limit()') is null then raise exception 'Install the combined message length migration first'; end if;
 if to_regprocedure('public.nx_file_limit()') is not null then raise exception 'File capability already present'; end if;
 if not exists(select 1 from pg_constraint where conrelid='nexus_private.nx_file_data'::regclass and conname='nx_file_data_data_check' and pg_get_constraintdef(oid)='CHECK (((octet_length(data) >= 1) AND (octet_length(data) <= 4194304)))') then raise exception 'Unexpected file data constraint';end if;
 if (select prosrc from pg_proc where oid='public.nx_send_file(boolean,uuid,text,uuid,text,text,text,boolean)'::regprocedure) is distinct from $expected$
             declare u uuid:=auth.uid(); payload bytea; n integer; mid uuid; fid uuid:=gen_random_uuid(); meta jsonb;
             begin
              perform nexus_private.nx_require_active();
               if p_dm is null or p_scope is null or p_voice is null then raise exception 'Invalid conversation'; end if;
                if p_dm then
                  if not nexus_private.nx_dm_allowed(p_scope) then raise exception 'Conversation unavailable' using errcode='42501'; end if;
                   else
                     if not nexus_private.nx_can_send(p_scope) then raise exception 'Channel unavailable or posting restricted' using errcode='42501'; end if;
                      end if;
                       if p_name is null or char_length(p_name) not between 1 and 120 or p_name ~ '[[:cntrl:]/\\]' then raise exception 'Invalid filename'; end if;
                        if p_mime is null or p_mime not in ('audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/aac','video/mp4','video/webm','video/quicktime','video/ogg','application/pdf','text/plain','text/csv','application/zip','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.ms-powerpoint') then raise exception 'Unsupported file type'; end if;
                         if p_voice and p_mime not in ('audio/webm','audio/ogg','audio/mp4') then raise exception 'Invalid voice recording type'; end if;
                          if p_base64 is null or char_length(p_base64)>5592408 or char_length(p_base64)%4<>0 or p_base64 !~ '^[A-Za-z0-9+/]+={0,2}$' then raise exception 'Invalid attachment or file exceeds 4 MiB'; end if;
                           payload:=decode(p_base64,'base64'); n:=octet_length(payload);
                            if n not between 1 and 4194304 then raise exception 'File must be between 1 byte and 4 MiB'; end if;
                             if char_length(coalesce(p_body,''))>10000 then raise exception 'Message too long'; end if;
                              -- Serialize the small community quota check. The ledger survives message deletion.
                               perform pg_advisory_xact_lock(1092001::bigint);
                                delete from nexus_private.nx_file_usage where created_at<now()-interval '1 day';
                                 if (select count(*) from nexus_private.nx_file_usage where author=u)>=40 then raise exception 'Daily limit of 40 attachments reached'; end if;
                                  if (select coalesce(sum(size),0) from nexus_private.nx_file_usage where author=u)+n>16777216 then raise exception 'Daily file allowance reached (16 MiB)'; end if;
                                   if (select coalesce(sum(octet_length(data)),0) from nexus_private.nx_file_data)+n>104857600 then raise exception 'Community attachment storage is full (100 MiB)'; end if;
                                    -- Recheck authorization after waiting for the quota lock.
                                     perform nexus_private.nx_require_active();
                                      if (p_dm and not nexus_private.nx_dm_allowed(p_scope)) or (not p_dm and not nexus_private.nx_can_send(p_scope)) then raise exception 'Conversation access changed' using errcode='42501'; end if;
                                       meta:=jsonb_build_object('id',fid,'name',p_name,'mime',p_mime,'size',n,'voice',p_voice);
                                        if p_dm then
                                          insert into public.nx_dm_messages(friendship_id,sender_id,body,reply_to,attachment) values(p_scope,u,coalesce(nullif(btrim(p_body),''),'[attachment]'),p_reply,meta) returning id into mid;
                                            insert into nexus_private.nx_file_data(id,dm_message,author,data) values(fid,mid,u,payload);
                                             else
                                               insert into public.nx_messages(channel_id,user_id,body,reply_to,attachment) values(p_scope,u,coalesce(nullif(btrim(p_body),''),'[attachment]'),p_reply,meta) returning id into mid;
                                                 insert into nexus_private.nx_file_data(id,channel_message,author,data) values(fid,mid,u,payload);
                                                  end if;
                                                   insert into nexus_private.nx_file_usage(author,size) values(u,n);
                                                    return mid;
                                                    end $expected$ then raise exception 'Unexpected nx_send_file body; review before installing';end if;
 if (select prosrc from pg_proc where oid='public.nx_group_file_send(uuid,text,uuid,text,text,text,boolean)'::regprocedure) is distinct from $expected$
declare u uuid:=auth.uid(); payload bytea; n integer; mid uuid; fid uuid:=gen_random_uuid(); meta jsonb;
begin
 perform nexus_private.nx_require_active();
  if p_scope is null or p_voice is null then raise exception 'Invalid conversation'; end if;
   if not nexus_private.nx_gjoined(p_scope) then raise exception 'Group unavailable'; end if;
    if p_name is null or char_length(p_name) not between 1 and 120 or p_name ~ '[[:cntrl:]/\\]' then raise exception 'Invalid filename'; end if;
     if p_mime is null or p_mime not in ('image/jpeg','image/png','image/webp','image/gif','audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/aac','video/mp4','video/webm','video/quicktime','video/ogg','application/pdf','text/plain','text/csv','application/zip','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.ms-powerpoint') then raise exception 'Unsupported file type'; end if;
      if p_voice and p_mime not in ('audio/webm','audio/ogg','audio/mp4') then raise exception 'Invalid voice recording type'; end if;
       if p_base64 is null or char_length(p_base64)>5592408 or char_length(p_base64)%4<>0 or p_base64 !~ '^[A-Za-z0-9+/]+={0,2}$' then raise exception 'Invalid attachment or file exceeds 4 MiB'; end if;
        payload:=decode(p_base64,'base64'); n:=octet_length(payload);
         if n not between 1 and 4194304 then raise exception 'File must be between 1 byte and 4 MiB'; end if;
          if char_length(coalesce(p_body,''))>10000 then raise exception 'Message too long'; end if;
           -- Serialize the small community quota check. The ledger survives message deletion.
            perform pg_advisory_xact_lock(1092001::bigint);
             delete from nexus_private.nx_file_usage where created_at<now()-interval '1 day';
              if (select count(*) from nexus_private.nx_file_usage where author=u)>=40 then raise exception 'Daily limit of 40 attachments reached'; end if;
               if (select coalesce(sum(size),0) from nexus_private.nx_file_usage where author=u)+n>16777216 then raise exception 'Daily file allowance reached (16 MiB)'; end if;
                if (select coalesce(sum(octet_length(data)),0) from nexus_private.nx_file_data)+n>104857600 then raise exception 'Community attachment storage is full (100 MiB)'; end if;
                 -- Recheck authorization after waiting for the quota lock.
                  perform nexus_private.nx_require_active();
                   if not nexus_private.nx_gjoined(p_scope) then raise exception 'Group access changed'; end if;
                    meta:=jsonb_build_object('id',fid,'name',p_name,'mime',p_mime,'size',n,'voice',p_voice);
                     mid:=public.nx_group_message(p_scope,'send',null,coalesce(nullif(btrim(p_body),''),'[attachment]'),p_reply);
                      update nexus_private.nx_gmsg set attachment=meta where id=mid;
                       insert into nexus_private.nx_file_data(id,group_message,author,data) values(fid,mid,u,payload);
                        insert into nexus_private.nx_file_usage(author,size) values(u,n);
                         return mid;
                         end $expected$ then raise exception 'Unexpected nx_group_file_send body; review before installing';end if;
end $guard$;
alter table nexus_private.nx_file_data drop constraint nx_file_data_data_check,add constraint nx_file_data_data_check check (octet_length(data) between 1 and 8388608);
CREATE OR REPLACE FUNCTION public.nx_send_file(p_dm boolean, p_scope uuid, p_body text, p_reply uuid, p_name text, p_mime text, p_base64 text, p_voice boolean DEFAULT false)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
             declare u uuid:=auth.uid(); payload bytea; n integer; mid uuid; fid uuid:=gen_random_uuid(); meta jsonb;
             begin
              perform nexus_private.nx_require_active();
               if p_dm is null or p_scope is null or p_voice is null then raise exception 'Invalid conversation'; end if;
                if p_dm then
                  if not nexus_private.nx_dm_allowed(p_scope) then raise exception 'Conversation unavailable' using errcode='42501'; end if;
                   else
                     if not nexus_private.nx_can_send(p_scope) then raise exception 'Channel unavailable or posting restricted' using errcode='42501'; end if;
                      end if;
                       if p_name is null or char_length(p_name) not between 1 and 120 or p_name ~ '[[:cntrl:]/\\]' then raise exception 'Invalid filename'; end if;
                        if p_mime is null or p_mime not in ('audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/aac','video/mp4','video/webm','video/quicktime','video/ogg','application/pdf','text/plain','text/csv','application/zip','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.ms-powerpoint') then raise exception 'Unsupported file type'; end if;
                         if p_voice and p_mime not in ('audio/webm','audio/ogg','audio/mp4') then raise exception 'Invalid voice recording type'; end if;
                          if p_base64 is null or char_length(p_base64)>11184812 or char_length(p_base64)%4<>0 or p_base64 !~ '^[A-Za-z0-9+/]+={0,2}$' then raise exception 'Invalid attachment or file exceeds 8 MiB'; end if;
                           payload:=decode(p_base64,'base64'); n:=octet_length(payload);
                            if n not between 1 and 8388608 then raise exception 'File must be between 1 byte and 8 MiB'; end if;
                             if char_length(coalesce(p_body,''))>10000 then raise exception 'Message too long'; end if;
                              -- Serialize the small community quota check. The ledger survives message deletion.
                               perform pg_advisory_xact_lock(1092001::bigint);
                                delete from nexus_private.nx_file_usage where created_at<now()-interval '1 day';
                                 if (select count(*) from nexus_private.nx_file_usage where author=u)>=40 then raise exception 'Daily limit of 40 attachments reached'; end if;
                                  if (select coalesce(sum(size),0) from nexus_private.nx_file_usage where author=u)+n>16777216 then raise exception 'Daily file allowance reached (16 MiB)'; end if;
                                   if (select coalesce(sum(octet_length(data)),0) from nexus_private.nx_file_data)+n>104857600 then raise exception 'Community attachment storage is full (100 MiB)'; end if;
                                    -- Recheck authorization after waiting for the quota lock.
                                     perform nexus_private.nx_require_active();
                                      if (p_dm and not nexus_private.nx_dm_allowed(p_scope)) or (not p_dm and not nexus_private.nx_can_send(p_scope)) then raise exception 'Conversation access changed' using errcode='42501'; end if;
                                       meta:=jsonb_build_object('id',fid,'name',p_name,'mime',p_mime,'size',n,'voice',p_voice);
                                        if p_dm then
                                          insert into public.nx_dm_messages(friendship_id,sender_id,body,reply_to,attachment) values(p_scope,u,coalesce(nullif(btrim(p_body),''),'[attachment]'),p_reply,meta) returning id into mid;
                                            insert into nexus_private.nx_file_data(id,dm_message,author,data) values(fid,mid,u,payload);
                                             else
                                               insert into public.nx_messages(channel_id,user_id,body,reply_to,attachment) values(p_scope,u,coalesce(nullif(btrim(p_body),''),'[attachment]'),p_reply,meta) returning id into mid;
                                                 insert into nexus_private.nx_file_data(id,channel_message,author,data) values(fid,mid,u,payload);
                                                  end if;
                                                   insert into nexus_private.nx_file_usage(author,size) values(u,n);
                                                    return mid;
                                                    end $function$;

CREATE OR REPLACE FUNCTION public.nx_group_file_send(p_scope uuid, p_body text, p_reply uuid, p_name text, p_mime text, p_base64 text, p_voice boolean DEFAULT false)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare u uuid:=auth.uid(); payload bytea; n integer; mid uuid; fid uuid:=gen_random_uuid(); meta jsonb;
begin
 perform nexus_private.nx_require_active();
  if p_scope is null or p_voice is null then raise exception 'Invalid conversation'; end if;
   if not nexus_private.nx_gjoined(p_scope) then raise exception 'Group unavailable'; end if;
    if p_name is null or char_length(p_name) not between 1 and 120 or p_name ~ '[[:cntrl:]/\\]' then raise exception 'Invalid filename'; end if;
     if p_mime is null or p_mime not in ('image/jpeg','image/png','image/webp','image/gif','audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav','audio/aac','video/mp4','video/webm','video/quicktime','video/ogg','application/pdf','text/plain','text/csv','application/zip','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.ms-powerpoint') then raise exception 'Unsupported file type'; end if;
      if p_voice and p_mime not in ('audio/webm','audio/ogg','audio/mp4') then raise exception 'Invalid voice recording type'; end if;
       if p_base64 is null or char_length(p_base64)>11184812 or char_length(p_base64)%4<>0 or p_base64 !~ '^[A-Za-z0-9+/]+={0,2}$' then raise exception 'Invalid attachment or file exceeds 8 MiB'; end if;
        payload:=decode(p_base64,'base64'); n:=octet_length(payload);
         if n not between 1 and 8388608 then raise exception 'File must be between 1 byte and 8 MiB'; end if;
          if char_length(coalesce(p_body,''))>10000 then raise exception 'Message too long'; end if;
           -- Serialize the small community quota check. The ledger survives message deletion.
            perform pg_advisory_xact_lock(1092001::bigint);
             delete from nexus_private.nx_file_usage where created_at<now()-interval '1 day';
              if (select count(*) from nexus_private.nx_file_usage where author=u)>=40 then raise exception 'Daily limit of 40 attachments reached'; end if;
               if (select coalesce(sum(size),0) from nexus_private.nx_file_usage where author=u)+n>16777216 then raise exception 'Daily file allowance reached (16 MiB)'; end if;
                if (select coalesce(sum(octet_length(data)),0) from nexus_private.nx_file_data)+n>104857600 then raise exception 'Community attachment storage is full (100 MiB)'; end if;
                 -- Recheck authorization after waiting for the quota lock.
                  perform nexus_private.nx_require_active();
                   if not nexus_private.nx_gjoined(p_scope) then raise exception 'Group access changed'; end if;
                    meta:=jsonb_build_object('id',fid,'name',p_name,'mime',p_mime,'size',n,'voice',p_voice);
                     mid:=public.nx_group_message(p_scope,'send',null,coalesce(nullif(btrim(p_body),''),'[attachment]'),p_reply);
                      update nexus_private.nx_gmsg set attachment=meta where id=mid;
                       insert into nexus_private.nx_file_data(id,group_message,author,data) values(fid,mid,u,payload);
                        insert into nexus_private.nx_file_usage(author,size) values(u,n);
                         return mid;
                         end $function$;
create function public.nx_file_limit() returns integer language sql stable security invoker set search_path='' as $$ select 8388608 $$;
revoke all on function public.nx_file_limit() from public,anon,authenticated;
grant execute on function public.nx_file_limit() to authenticated;
commit;
