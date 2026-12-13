# Nexus Finance beta

Open Finance from the Nexus navigation rail after signing in. The beta supports a monthly GBP plan, manual expense tracking, category bars, affordability checks, savings projections, and comparisons of manually entered prices. Shopping search opens a third-party page only after a user submits a product query. No live price API, bank feeds, AI provider or automatic forecasts are connected.

A separate passphrase encrypts the vault using AES-GCM and PBKDF2-SHA-256 (600,000 iterations). Only ciphertext is saved in browser localStorage, scoped to the Nexus account ID. There is no database or server sync. The temporary mode and assistant conversations are not persisted. Locking the dialog clears the in-memory reference and UI; this is not a guarantee of memory erasure. Site scripts and unlocked sessions are within the threat model limitations; no claim of end-to-end protection against a compromised or malicious site. Forgotten passphrases cannot be recovered. No financial data should be entered on an untrusted device. This is a budgeting calculator, not regulated financial advice.

Run `node --test tests/nexus-finance.test.cjs`.
