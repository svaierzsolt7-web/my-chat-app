# Test notes

## V10.1 source cleanup

- JavaScript syntax: passed for app.js, workspace.js and sw.js.
- JavaScript AST comparison (ignoring formatting and comments): passed for the original formatting pass.
- CSS parsed structure comparison: passed for the original formatting pass.
- Chromium mock tests: passed at 1440 × 900, 390 × 844 and 360 × 740.

The browser checks cover a simulated login, themes, server navigation, search, emoji and sending, member panel, mute/deafen with simulated audio and DMs. No JavaScript page errors were reported. The tests use simulated Supabase responses and inline the deployment files, so they do not prove live database security, file loading, service worker behavior, real email delivery or voice/video connections.

## Still to check on the live site

- Register and verify a new account, including expired links and resend.
- Log in using two accounts and check private server and DM access.
- Test message delivery and persistence across devices.
- Join the same voice room from different networks and test audio/video.
- Check installation and updates on actual phones and computers.
