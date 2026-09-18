---
title: Cloudflare Pages Deployment
updated: 2026-09-18
---

# Cloudflare Pages Deployment

Release facts and rollback ownership: [Project Authority](../../agent.md).

## Target

- Project: `creeperxladders`.
- Branch: `main`.
- Runtime bindings: `ADMIN` and `KV`; no OCI credentials, node records or reporter binding belong to this Worker.
- Pages custom domain: `edge.kreeper.cc`.
- Subscription compatibility Worker: `edgetunnel-proxy-compat`, configured by `wrangler.proxy-compat.toml`, with route `proxy.kreeper.cc/sub*`.
- The old `proxy.kreeper.cc` Pages custom-domain registration was removed after the DNS cutover; it is no longer a Pages domain.

## Release gate

The project authority owns release facts and the complete rollback contract. This page is the execution checklist; do not infer production state from the current Git HEAD or a successful HTTP 200.

1. Run `npm run verify` and `git diff --check`.
2. Complete the required `/login` browser check and `/admin` check for authenticated UI changes.
3. Commit and push the intended source, keeping user changes and secrets out of the release.
4. Build a clean temporary upload directory from explicit deployment files; dereference `MAINTENANCE.md` so the upload contains no broken local symlink.
5. Deploy with `wrangler pages deploy <目录> --project-name creeperxladders --branch main`.
6. Confirm Production status, deployment ID, source commit and bindings through `wrangler pages deployment list`.
7. Verify `/login`; verify `/admin` when the change reaches authenticated UI.
8. Verify authenticated `/admin/usage.json` returns only Cloudflare statistics, retired `/oci-usage` and `/admin/oci-node.json` return `410`, and subscription responses do not contain OCI nodes or `Subscription-Userinfo`.

OCI node provisioning, subscription distribution and provider balance queries are owned by QingZhou and are not deployed from this repository.

## Domain migration and compatibility

- `edge.kreeper.cc` remains the EdgeTunnel Pages domain.
- `proxy.kreeper.cc` is now the QingZhou public domain and resolves through the existing OCI Tunnel to `127.0.0.1:8081`; its DNS CNAME is proxied to the Tunnel `ded82380-e4c1-4597-a34e-11b25b42e2eb`.
- `qz.kreeper.cc` remains the historical QingZhou domain and continues to resolve through the same Tunnel.
- `proxy.kreeper.cc/sub?token=...` is handled by `edgetunnel-proxy-compat` and forwards to `edge.kreeper.cc`; `proxy.kreeper.cc/sub/{token}` forwards to `qz.kreeper.cc`.
- The compatibility Worker was deployed as version `01d161e8-7866-4474-9554-31eabe193243` on 2026-09-18. The OCI `/etc/cloudflared/config.yml` backup for adding `proxy.kreeper.cc` is retained on the host under `/etc/cloudflared/config.yml.bak-20260918-095430`; QingZhou database backup before changing `public_base` is `/opt/qingzhou/backups/public-base-proxy-20260918-020951.db`.
- QingZhou `settings.public_base` is `https://proxy.kreeper.cc`; no historical `qz` routes or subscription records were deleted.

## Last Verified Release

- Production deployment: `dc9a1db8-1617-4595-bb29-9e294f06b870` (verified 2026-09-16).
- Preview URL: `https://dc9a1db8.creeperxladders.pages.dev`.
- Source commit: `372db72`.
- The subscription custom domain is `https://proxy.kreeper.cc`; the `pages.dev` host is not the subscription ingress for this project.
- Public `/login` returned current front-end injection and Cloudflare usage panel markers on both the preview URL and `https://proxy.kreeper.cc/login`. Pages `ADMIN` Secret was updated separately and became effective after this Production redeployment.
- Unauthenticated `/admin/usage.json` redirects to `/login` on both hosts. Retired `/oci-usage` and `/admin/oci-node.json` return `410 Gone` before authentication or host fallback.
- The authenticated `/admin` browser session was unavailable, so this release does not claim a screenshot or persisted admin-form acceptance.
- Domain migration verification on 2026-09-18: `qz.kreeper.cc/api/health` and `proxy.kreeper.cc/api/health` returned QingZhou `v0.2.80-kreeper-e75381d`; the first valid QingZhou token returned identical `200`/`text/plain` subscription payloads through both hosts; an invalid Edge token through `proxy.kreeper.cc/sub?token=...` matched the direct `edge.kreeper.cc` response; `edge.kreeper.cc/login` returned `200`.

## Rollback

Select a known successful Pages deployment and verify source plus bindings. Code rollback does not restore KV data; remote configuration requires its own backup. Recheck `/login`, `/admin` and subscription responses after rollback.
