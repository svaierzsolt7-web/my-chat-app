begin;
revoke execute on function public.nx_guardian_candidates(text,uuid), public.nx_guardian_report(text,uuid,text,uuid[]), public.nx_guardian_read(uuid,boolean,text) from authenticated;
revoke execute on function nexus_private.nx_guardian_candidates(text,uuid), nexus_private.nx_guardian_report(text,uuid,text,uuid[]), nexus_private.nx_guardian_read(uuid,boolean,text) from authenticated;
commit;
