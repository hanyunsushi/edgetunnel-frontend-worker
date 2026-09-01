---
title: Cloudflare Pages Deployment
updated: 2026-09-01
---

# Cloudflare Pages Deployment

## Target

- Project: `creeperxladders`.
- Branch: `main`.
- Runtime bindings: `ADMIN` and `KV`, plus production secret `OCI_USAGE_TOKEN` for the OCI reporter; its value must not appear in source, Wiki or logs.

## Procedure

1. Run `npm run verify` and `git diff --check`.
2. Commit and push the intended source.
3. Build a clean temporary upload directory from explicit deployment files.
4. Dereference `MAINTENANCE.md` when copying so the upload does not contain a broken local symlink.
5. Deploy with Wrangler to the existing Pages project.
6. Confirm deployment ID and source through `wrangler pages deployment list`.
7. Verify `/login`; verify `/admin` when the change reaches authenticated UI.
8. If OCI reporting is enabled, install the reviewed `ops/` service on the OCI instance, start its timer and verify the authenticated `/admin/usage.json` response. Do not use this endpoint to expose the reporting token.

The current OCI instance has `kreeper-oci-usage.timer` enabled on `enp0s6`; its first baseline report was accepted with 0 B for the current UTC month.

## Current Release

- Production deployment: `b50fce08-712f-4d1d-8259-f9c798c9a350`.
- Source commit: `4a34b73`.
- Deployment URL: `https://b50fce08.creeperxladders.pages.dev`.
- The subscription custom domain is `https://proxy.kreeper.cc`; the `pages.dev` host is not the subscription ingress for this project.
- Browser verification for this release confirmed `/login` has no sidebar, mobile drawer toggle or overlay, the Shift5 pending class clears after initialization, and a fresh login tab recorded no console warnings or errors. Production `/admin` refresh sampling showed the overlay opacity fade and active block `clip-path` progression before cleanup; the custom domain and deployment URL returned matching injected content hashes.

## Rollback

Select a known successful Pages deployment and verify source plus bindings. Code rollback does not restore KV data; remote configuration requires its own backup.
