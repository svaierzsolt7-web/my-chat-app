CREATE OR REPLACE FUNCTION public.nx_import_begin()
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
       declare u uuid:=auth.uid(); a uuid;
       begin
        perform nexus_private.nx_require_active(); if not public.nx_mfa_allowed() then raise exception 'Complete account MFA verification first' using errcode='42501'; end if;
         if u is null or not exists(select 1 from public.profiles where id=u) then raise exception 'Sign in first'; end if;
          perform pg_advisory_xact_lock(hashtextextended('nx-import:'||u::text,0));
           delete from nexus_private.nx_import_attempts where user_id=u and created_at<now()-interval '1 day';
            if (select count(*) from nexus_private.nx_import_attempts where user_id=u and created_at>now()-interval '10 minutes')>=5 or (select count(*) from nexus_private.nx_import_attempts where user_id=u)>=20 then raise exception 'Import preview limit reached; try again later'; end if;
             insert into nexus_private.nx_import_attempts(user_id) values(u) returning id into a;
              return a;
              end $function$;

CREATE OR REPLACE FUNCTION public.nx_import_commit(p_attempt uuid, p_plan jsonb)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
              declare u uuid:=auth.uid(); a nexus_private.nx_import_attempts%rowtype; s uuid; item jsonb; n text; descr text; pos int:=1000; k text; cat text;
              begin
               perform nexus_private.nx_require_active(); if not public.nx_mfa_allowed() then raise exception 'Complete account MFA verification first' using errcode='42501'; end if;
                if u is null then raise exception 'Sign in first'; end if;
                 perform pg_advisory_xact_lock(hashtextextended('nx-import:'||u::text,0));
                  select * into a from nexus_private.nx_import_attempts where id=p_attempt and user_id=u for update;
                   if not found then raise exception 'Preview not found; fetch the template again'; end if;
                    if a.completed then
                      if a.server_id is null then raise exception 'Imported server no longer exists'; end if;
                        return a.server_id;
                         end if;
                          if a.created_at<now()-interval '15 minutes' then raise exception 'Preview expired; fetch the template again'; end if;
                           if p_plan is null or jsonb_typeof(p_plan)<>'object' or octet_length(p_plan::text)>100000 then raise exception 'Invalid import plan'; end if;
                            if jsonb_typeof(p_plan->'roles') is distinct from 'array' or jsonb_typeof(p_plan->'channels') is distinct from 'array' then raise exception 'Invalid role or channel list'; end if;
                             if jsonb_array_length(p_plan->'roles')>50 or jsonb_array_length(p_plan->'channels')>100 then raise exception 'Import limit: 50 roles and 100 channels'; end if;
                              n:=btrim(p_plan->>'name'); descr:=coalesce(p_plan->>'description','');
                               if coalesce(char_length(n),0) not between 2 and 60 or char_length(descr)>300 then raise exception 'Invalid server name or description'; end if;
                                -- Existing server creation RPC retains the owner, invite and default channel behavior.
                                 s:=public.nx_create_server(n,descr,false);
                                  if not exists(select 1 from public.nx_servers where id=s and owner_id=u and not is_public) then raise exception 'Private server creation failed'; end if;
                                   for item in select value from jsonb_array_elements(p_plan->'roles') loop
                                     if jsonb_typeof(item) is distinct from 'object' then raise exception 'Invalid role'; end if;
                                       perform public.nx_custom_role_save(s,null,item->>'name',item->>'color');
                                        end loop;
                                         for item in select value from jsonb_array_elements(p_plan->'channels') loop
                                           if jsonb_typeof(item) is distinct from 'object' then raise exception 'Invalid channel'; end if;
                                             n:=btrim(item->>'name'); k:=item->>'kind'; cat:=btrim(item->>'category');
                                               if coalesce(char_length(n),0) not between 1 and 60 or coalesce(char_length(cat),0) not between 1 and 60 or k is null or k not in ('text','voice') or lower(n) in ('general','voice-lounge') then raise exception 'Invalid or reserved imported channel'; end if;
                                                 -- Explicit staff-only restriction. No imported allow-list, no automatic grant.
                                                   perform public.nx_channel_save_access(s,null,n,cat,pos,k,false,true,false,'{}'::uuid[],'{}'::uuid[]);
                                                     pos:=pos+1;
                                                      end loop;
                                                       update nexus_private.nx_import_attempts set completed=true,server_id=s where id=a.id;
                                                        insert into nexus_private.nx_audit(actor,action,target) values(u,'template structure imported: '||s::text,s);
                                                         return s;
                                                         end $function$;