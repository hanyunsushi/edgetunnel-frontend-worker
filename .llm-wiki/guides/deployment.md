---
title: Cloudflare Pages Deployment
updated: 2026-08-07
---

# Cloudflare Pages Deployment

## Target

- Project: `creeperxladders`.
- Branch: `main`.
- Runtime bindings: `ADMIN` and `KV`.

## Procedure

1. Run `npm run verify` and `git diff --check`.
2. Commit and push the intended source.
3. Build a clean temporary upload directory from explicit deployment files.
4. Dereference `MAINTENANCE.md` when copying so the upload does not contain a broken local symlink.
5. Deploy with Wrangler to the existing Pages project.
6. Confirm deployment ID and source through `wrangler pages deployment list`.
7. Verify `/login`; verify `/admin` when the change reaches authenticated UI.

## Rollback

Select a known successful Pages deployment and verify source plus bindings. Code rollback does not restore KV data; remote configuration requires its own backup.
