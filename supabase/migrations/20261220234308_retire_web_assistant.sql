-- Preserve the existing records, stop only the retired website assistant.
do $pause$
declare j bigint; fn regprocedure;
begin
  if to_regclass('cron.job') is not null then
    for j in select jobid from cron.job where active and jobname in
      ('nexus-ai-learn','nexus-ai-manuals','nexus-ai-study')
    loop
      perform cron.alter_job(j, active := false);
    end loop;
  end if;
  -- Keep authenticated owner export available for existing lessons.
  for fn in select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname in
      ('nx_ai_lab','nx_ai_learning','nx_ai_docs','nx_ai_revise_memory','nx_ai_reserve_attempt')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', fn);
  end loop;
end $pause$;
