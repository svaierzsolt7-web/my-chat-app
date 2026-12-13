# Nexus TURN setup and cross-network verification

Nexus tries direct WebRTC first. When a direct connection stalls or fails, it can restart ICE with relay-only transport. The client requests temporary TURN credentials from the deployed `nexus-turn` Supabase Edge Function. An authenticated caller must own a recent voice session and still have access to that room. The function issues one-hour credentials and keeps the Cloudflare key server-side. Supported relay endpoints include UDP 3478, TCP 3478 and 80, and TLS over TCP 5349 and 443.

## Enable Cloudflare Realtime TURN

1. In the Cloudflare dashboard, select the account that will own Nexus TURN. Open **Realtime → TURN** and verify the current allowance and the account's billing settings. Cloudflare documents 1,000 GB of shared Realtime egress free per month, with $0.05 per GB beyond the allowance. The Nexus credential limit protects credential issuance. It does not cap Cloudflare bandwidth charges. Keep TURN disabled if activating it would introduce paid usage or accept overage terms you have not approved.
2. Choose **Create TURN key** and name it **Nexus**. Copy the returned key ID (`uid`) and key secret (`key`). The key secret is only shown at creation. These values come from the TURN key screen. A general Cloudflare API token is not needed when creating a key in the dashboard.
3. Open the Nexus project in Supabase, then **Edge Functions → Secrets**. Add `CLOUDFLARE_TURN_KEY_ID` with the key ID and `CLOUDFLARE_TURN_KEY_SECRET` with the key secret. Keep both in the secrets manager. The function uses Supabase's built-in project URL and anonymous API key.
4. When the billing conditions are acceptable, add `NEXUS_TURN_ENABLED` with the value `true`. Changes to Edge Function Secrets apply to the deployed function. Leave and rejoin any active Nexus calls so the browsers request new credentials. Set that secret to `false` to disable future issuance. Credentials already issued remain valid until they expire or are revoked.

[Cloudflare key creation and credential documentation](https://developers.cloudflare.com/realtime/turn/generate-credentials/) · [Cloudflare Realtime pricing](https://developers.cloudflare.com/realtime/pricing/) · [Supabase Edge Function Secrets](https://supabase.com/docs/guides/functions/secrets)

## Verify voice-lounge on separate networks

1. Have one authorized tester open Nexus in Android Chrome over 5G with Wi-Fi off. Have the second tester open Nexus in macOS Safari on a separate network. In each browser, confirm Nexus 19.0.4 or later, leave and rejoin `voice-lounge`, and grant microphone permission.
2. Open **Connection details** and confirm **TURN available** on each device. Take turns speaking and confirm both participants can hear each other. If a browser blocks playback, tap **Enable audio**. A direct path can connect immediately. A blocked direct path should fall back to TURN after negotiation.
3. Record whether each participant heard the other and the final connection state and route on each device. A relayed route shows **TURN relay** and candidate types. When the browser reports it, the panel also shows UDP, TCP or TLS. If the call still fails, record the ICE, gathering and SDP states and numeric ICE errors shown by the panel. These fields contain no IP addresses or credentials.
4. If available, test the camera and Mac screen sharing after voice connects. Test screen audio only if the sharing picker offers that capture option. Repeat in Mac Chrome if Safari behaves differently, and report the two results separately.

The development test uses real RTP between two separate Chromium browser contexts over a loopback TCP relay. The public Cloudflare path and the Android-to-Safari call require the steps above.
