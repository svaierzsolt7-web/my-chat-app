# Nexus AI Cloud

This directory is an isolated migration workspace. The existing chat application remains on main.

## Requirements
- Self-hosted open-weight inference; no mandatory external inference API.
- Persistent task queue and restart recovery.
- Isolated project execution, bounded resources and scoped GitHub credentials.
- Verified tests before changes are promoted.
- Preserve existing memory and training data after inspecting their schemas.
- Roblox visual testing requires a connected Studio instance.

## Deployment gate
No paid resources by default. Hosting, model weights, authentication, and integration tests must be verified before production deployment.
