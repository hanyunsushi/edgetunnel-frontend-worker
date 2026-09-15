---
title: Cloudflare Pages Deployment
updated: 2026-09-11
---

# Cloudflare Pages Deployment

Release facts and rollback ownership: [Project Authority](../../agent.md).

## Target

- Project: `creeperxladders`.
- Branch: `main`.
- Runtime bindings: `ADMIN` and `KV`; no OCI credentials, node records or reporter binding belong to this Worker.

## Release gate

The project authority owns release facts and the complete rollback contract. This page is the execution checklist; do not infer production state from the current Git HEAD or a successful HTTP 200.

1. Run `npm run verify` and `git diff --check`.
2. Complete the required `/login` browser check and `/admin` check for authenticated UI changes.
3. Commit and push the intended source, keeping user changes and secrets out of the release.
4. Build a clean temporary upload directory from explicit deployment files; dereference `MAINTENANCE.md` so the upload contains no broken local symlink.
5. Deploy with `wrangler pages deploy <目录> --project-name creeperxladders --branch main`.
6. Confirm Production status, deployment ID, source commit and bindings through `wrangler pages deployment list`.
7. Verify `/login`; verify `/admin` when the change reaches authenticated UI.
8. Verify authenticated `/admin/usage.json` returns only Cloudflare statistics and that subscription responses do not contain the retired OCI node, OCI endpoint markers or `Subscription-Userinfo`.

OCI node provisioning, subscription distribution and provider balance queries are owned by QingZhou and are not deployed from this repository.

## Last Verified Release

- Production deployment: `89bdbd41-ebf6-4733-ba18-380dc23f4d4c` (verified 2026-09-11).
- Preview URL: `https://89bdbd41.creeperxladders.pages.dev`.
- Source commit: `20f3f84`.
- The subscription custom domain is `https://proxy.kreeper.cc`; the `pages.dev` host is not the subscription ingress for this project.
- Public `/login` returned the current front-end injection marker and four network-card status indicators on both the preview URL and `https://proxy.kreeper.cc/login`.
- Public preview `/login` returned the standard status colors `#22c55e`, `#eab308`, and `#ef4444` in the injected CSS. The previous authenticated browser session was unavailable for a second live `/admin` sample after deployment.

## Rollback

Select a known successful Pages deployment and verify source plus bindings. Code rollback does not restore KV data; remote configuration requires its own backup. Recheck `/login`, `/admin` and subscription responses after rollback.
