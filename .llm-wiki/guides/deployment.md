---
title: Cloudflare Pages Deployment
updated: 2026-08-27
---

# Cloudflare Pages Deployment

## Target

- Project: `creeperxladders`.
- Branch: `main`.
- Runtime bindings: `ADMIN` and `KV`. Add the secret binding `OCI_USAGE_TOKEN` before enabling the OCI reporter; its value must not appear in source, Wiki or logs.

## Procedure

1. Run `npm run verify` and `git diff --check`.
2. Commit and push the intended source.
3. Build a clean temporary upload directory from explicit deployment files.
4. Dereference `MAINTENANCE.md` when copying so the upload does not contain a broken local symlink.
5. Deploy with Wrangler to the existing Pages project.
6. Confirm deployment ID and source through `wrangler pages deployment list`.
7. Verify `/login`; verify `/admin` when the change reaches authenticated UI.
8. If OCI reporting is enabled, install the reviewed `ops/` service on the OCI instance, start its timer and verify the authenticated `/admin/usage.json` response. Do not use this endpoint to expose the reporting token.

## Current Release

- Production deployment: `b5d83068-5ab4-47d8-94cc-a8879dfcbdbd`.
- Source commit: `8712cad`.
- The subscription custom domain is `https://proxy.kreeper.cc`; the `pages.dev` host is not the subscription ingress for this project.

## Rollback

Select a known successful Pages deployment and verify source plus bindings. Code rollback does not restore KV data; remote configuration requires its own backup.
