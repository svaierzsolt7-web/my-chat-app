-- Add seven built-in collection scenes without modifying upload quotas or CEO-only colours.
alter table nexus_private.nx_cosmetics drop constraint nx_cosmetics_gradient_check;
alter table nexus_private.nx_cosmetics add constraint nx_cosmetics_gradient_check check (((((gradient = ANY (ARRAY['default'::text, 'aurora'::text, 'ember'::text, 'ocean'::text, 'midnight'::text])) OR ((user_id = '37181b5b-9893-4fa1-b358-781e10359bda'::uuid) AND (gradient = ANY (ARRAY['ceo_nebula'::text, 'ceo_gold'::text]))))) or gradient in ('midnight_hare','snow_bloom','solar_crown','neon_phantom','ocean_bloom','royal_cathedral','outlaw_heat'));
-- Upgrade existing complete bundles only when no custom banner is present.
update nexus_private.nx_cosmetics set gradient=profile_frame,updated_at=now()
where banner='' and profile_frame in ('midnight_hare','snow_bloom','solar_crown','neon_phantom','ocean_bloom','royal_cathedral','outlaw_heat') and frame=profile_frame and nameplate=profile_frame and effect=profile_frame and gradient in ('default','aurora','ember','ocean','midnight');
