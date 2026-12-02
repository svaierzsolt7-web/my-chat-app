# Nexus 10.7.1 validation

- JavaScript syntax checks: passed for app.js and workspace.js.
- Mock Chromium browser tests: passed at 1440x900, 390x844 and 360x740.
- Tests exercised mention rendering and selection, safe text rendering (HTML is not executed), HTTP(S) links, inbox and read action, forwarding request, DM mention options, and basic authentication/navigation using simulated data. No page errors or horizontal document overflow in those scenarios.
- Earlier functionality is retained from the byte-matched 10.7 source. Full regression testing of all earlier features was not performed in this release.
- The SQL migration was reviewed against existing schema/function definitions. No PostgreSQL server or authenticated live Supabase session was available for executing it. Database authorization, real delivery, cross-device notifications and calls are not verified.

## Live checks after installing

1. Run the 10.7.1 migration in Supabase and confirm the final success row.
2. With two test accounts, send a mention using the @ button. Confirm the recipient sees an inbox count within the normal refresh cycle, opens the message, and marks it read.
3. Confirm members cannot send role/everyone tokens through the API; owners/admins can mention roles and everyone in their own server. DM participants may mention only the other participant.
4. Confirm removed/banned users cannot fetch restricted notifications or forward from/to inaccessible conversations. Test both permitted and denied calls directly as ordinary authenticated accounts.
5. Forward text to a permitted DM/channel; confirm it is labelled forwarded and does not send new mention notifications. Confirm images are not copied.
6. Verify old text, reactions, pins, replies, roles, badges and voice settings still work.
