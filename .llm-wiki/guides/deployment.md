---
title: Cloudflare Pages Deployment
updated: 2026-09-11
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

- Production deployment: `ed05869f-6586-4a78-8252-a1db425a0540` (verified 2026-09-11).
- Preview URL: `https://ed05869f.creeperxladders.pages.dev`.
- Source commit: `17d7645`.
- The subscription custom domain is `https://proxy.kreeper.cc`; the `pages.dev` host is not the subscription ingress for this project.
- Public `/login` returned the current front-end injection marker and four network-card status indicators on both the preview URL and `https://proxy.kreeper.cc/login`.
- Authenticated `/admin` browser verification confirmed all four status indicators use `8px` geometry with no glow; the live response currently exposes no semantic status class, so color mapping is ready for upstream success/warning/error states but was not exercised by this sample.

## Rollback

Select a known successful Pages deployment and verify source plus bindings. Code rollback does not restore KV data; remote configuration requires its own backup. Recheck `/login`, `/admin` and subscription responses after rollback.
