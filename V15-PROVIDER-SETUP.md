# Optional KLIPY setup — not yet active
Obtain a test key at https://partner.klipy.com/ and review https://klipy.com/support/api-terms and https://docs.klipy.com/. Terms require official logo and visible attribution and prohibit storing provider media or combining search results. Separate provider results; shared messages contain allowlisted links; recipients explicitly load previews. Confirm required share/report integration and source attribution with KLIPY before production use.
1. Add the official licensed KLIPY logo as klipy-logo.svg at the site root (use their official brand assets).
2. Test the quota migration and prior MFA/active-account checks on a separate database before applying to the existing project.
3. Deploy supabase/functions/nexus-klipy/index.ts with the exact slug nexus-klipy. Store KLIPY_APP_KEY and a random 32+ character KLIPY_CUSTOMER_SALT in Supabase Edge secrets, never GitHub. Leave KLIPY_ENABLED unset until review, then set true.
4. Test JWT, CORS, rate limits, filtering, provider payload, attribution, link insertion, account changes, and errors. Quota is 80 attempts/hour across the project and 8/hour/account. No paid services added.
5. Do not disable database authorization. No service-role key needed. Do not advertise external search as live until tested.
