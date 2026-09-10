---
title: Cloudflare Pages Deployment
updated: 2026-09-10
---

# Cloudflare Pages Deployment

Release facts and rollback ownership: [Project Authority](../../agent.md).

## Target

- Project: `creeperxladders`.
- Branch: `main`.
- Runtime bindings: `ADMIN` and `KV`, plus production secret `OCI_USAGE_TOKEN` for the OCI reporter; its value must not appear in source, Wiki or logs.

## Release gate

The project authority owns release facts and the complete rollback contract. This page is the execution checklist; do not infer production state from the current Git HEAD or a successful HTTP 200.

1. Run `npm run verify` and `git diff --check`.
2. Complete the required `/login` browser check and `/admin` check for authenticated UI changes.
3. Commit and push the intended source, keeping user changes and secrets out of the release.
4. Build a clean temporary upload directory from explicit deployment files; dereference `MAINTENANCE.md` so the upload contains no broken local symlink.
5. Deploy with `wrangler pages deploy <目录> --project-name creeperxladders --branch main`.
6. Confirm Production status, deployment ID, source commit and bindings through `wrangler pages deployment list`.
7. Verify `/login`; verify `/admin` when the change reaches authenticated UI.
8. If OCI reporting is enabled, install the reviewed `ops/` service on the OCI instance, start its timer and verify authenticated `/admin/usage.json`, `Subscription-Userinfo` and `X-Kreeper-CF-Usage` responses without exposing the reporting token.

The current OCI instance has `kreeper-oci-usage.timer` enabled on `enp0s6`; its first baseline report was accepted with 0 B for the current UTC month.

## Last Verified Release

- Production deployment: `5cdcb762-b87f-41b1-b7dd-297f511b64b1` (verified 2026-09-10).
- Preview URL: `https://6270b973.creeperxladders.pages.dev`.
- Source commit: `2a95724`.
- The subscription custom domain is `https://proxy.kreeper.cc`; the `pages.dev` host is not the subscription ingress for this project.
- Public `/login` returned the current front-end injection marker, project font stack and version-dropdown CSS on both the preview URL and `https://proxy.kreeper.cc/login`. Authenticated `/admin` browser visual acceptance was not run in this release.
- Public `/login` returned the current front-end injection markers after deployment, with latency bar injection removed and the original latency waveform left available, alongside network-card reveal logic and QR/copy button spacing. The authenticated `/admin` browser acceptance remains pending a manually unlocked local browser.

## Rollback

Select a known successful Pages deployment and verify source plus bindings. Code rollback does not restore KV data; remote configuration requires its own backup. Recheck `/login`, `/admin` and subscription responses after rollback.
