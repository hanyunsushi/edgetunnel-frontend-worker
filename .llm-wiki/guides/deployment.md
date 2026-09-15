---
title: Cloudflare Pages Deployment
updated: 2026-09-15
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
8. Verify authenticated `/admin/usage.json` returns only Cloudflare statistics and that subscription responses do not contain OCI nodes, OCI endpoint markers or `Subscription-Userinfo`.

OCI node provisioning, subscription distribution and provider balance queries are owned by QingZhou and are not deployed from this repository.

## Last Verified Release

- Production deployment: `3f8f78a6-5755-4c05-b591-5be7cb163877` (verified 2026-09-15).
- Preview URL: `https://3f8f78a6.creeperxladders.pages.dev`.
- Source commit: `122ac66`.
- The subscription custom domain is `https://proxy.kreeper.cc`; the `pages.dev` host is not the subscription ingress for this project.
- Public `/login` returned current front-end injection and Cloudflare usage panel markers on both the preview URL and `https://proxy.kreeper.cc/login`.
- Unauthenticated `/admin/usage.json` redirects to `/login` on both hosts. The old `/oci-usage` and `/admin/oci-node.json` paths no longer execute EdgeTunnel handlers; the former falls through to the existing host fallback and the latter redirects before authentication.
- The authenticated `/admin` browser session was unavailable, so this release does not claim a screenshot or persisted admin-form acceptance.

## Rollback

Select a known successful Pages deployment and verify source plus bindings. Code rollback does not restore KV data; remote configuration requires its own backup. Recheck `/login`, `/admin` and subscription responses after rollback.
