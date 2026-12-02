---
title: Cloudflare Pages Deployment
updated: 2026-12-02
---

# Cloudflare Pages Deployment

Release facts and rollback ownership: [Project Authority](../../agent.md).

## Target

- Project: `creeperxladders`.
- Branch: `main`.
- Preserve existing `ADMIN`, `KV` and `EDGE_QZ_*` configuration. Pages implicitly provides `ASSETS` for the fixed public font/license allowlist; no OCI credentials, node records or reporter binding belong to this Worker.
- Pages custom domain: `edge.kreeper.cc`.
- The old `proxy.kreeper.cc` Pages custom-domain registration was removed after the DNS cutover; it is no longer a Pages domain.

## Release gate

The project authority owns release facts and the complete rollback contract. This page is the execution checklist; do not infer production state from the current Git HEAD or a successful HTTP 200.

1. Run `npm run verify` and `git diff --check`.
2. Complete the required `/login` browser check and `/admin` check for authenticated UI changes.
3. Commit and push the intended source, keeping user changes and secrets out of the release.
4. Run `node tools/prepare-pages.mjs` to build a clean temporary directory containing only `_worker.js`, self-hosted fonts, licenses and `_routes.json`. Do not upload only the Worker or the whole checkout.
5. With explicit release authorization, deploy the returned directory using `wrangler pages deploy <目录> --project-name creeperxladders --branch main`. Verify the three `/__kreeper-fonts/*.ttf` files in addition to HTML after release.
6. Confirm Production status, deployment ID, source commit and bindings through `wrangler pages deployment list`.
7. Verify `/login`; verify `/admin` when the change reaches authenticated UI.
8. Verify authenticated `/admin/usage.json` returns only Cloudflare statistics, retired `/oci-usage` and `/admin/oci-node.json` return `410`, and subscription responses do not contain OCI nodes or `Subscription-Userinfo`.

OCI node provisioning, subscription distribution and provider balance queries are owned by QingZhou and are not deployed from this repository.

## Domain migration and compatibility

- `edge.kreeper.cc` remains the EdgeTunnel Pages domain.
- `proxy.kreeper.cc` is now the QingZhou public domain and resolves through the existing OCI Tunnel to `127.0.0.1:8081`; its DNS CNAME is proxied to the Tunnel `ded82380-e4c1-4597-a34e-11b25b42e2eb`.
- The retired `qz.kreeper.cc` hostname and temporary `qz-origin.kreeper.cc` alias are removed from the OCI Tunnel and DNS. QingZhou subscriptions use `https://proxy.kreeper.cc` directly.
- The temporary `edgetunnel-proxy-compat` Worker and its `proxy.kreeper.cc/sub*` route were deleted on 2026-09-18. Edge subscriptions use `https://edge.kreeper.cc` directly.
- The OCI `/etc/cloudflared/config.yml` backups for the domain migration are retained on the host; QingZhou database backup before changing `public_base` is `/opt/qingzhou/backups/public-base-proxy-20260918-020951.db`.
- QingZhou `settings.public_base` is `https://proxy.kreeper.cc`; no public `qz` DNS or Tunnel route remains.

## Edge Usage Callback Configuration

The production Pages project has the complete Edge usage callback configuration:

- `EDGE_QZ_SECRET` authenticates the HMAC-bound user identity.
- `EDGE_QZ_USAGE_TOKEN` authenticates the machine callback.
- `EDGE_QZ_USAGE_URL` is `https://proxy.kreeper.cc/api/internal/edge/usage`.

These values are encrypted Pages secrets and are not stored in this repository. QingZhou production runs the matching `QZ_EDGE_SECRET`, `QZ_EDGE_USAGE_TOKEN` and `QZ_EDGE_USAGE_URL` configuration on `v0.2.80-kreeper-68f7055`. A signed empty-batch request returned `400`, confirming authentication and endpoint reachability without recording usage.

## Current Release Gate

The upstream compatibility release runs only on the isolated replacement candidate. Both the original release and the replacement's production-configuration deployment were rejected with `8000119` after asset preparation and Worker compilation succeeded. The replacement's settings show the inherited production bindings, but its active deployment still uses the isolated configuration. Do not switch DNS based on saved project settings; require a new successful deployment and direct runtime verification. See the [Project Authority](../../agent.md#生产部署与回滚) for cutover status.

Validate a replacement with a separate KV namespace and throwaway credentials, with production QingZhou callbacks disabled. Before a domain cutover, verify the original node UUID, production secret sources and runtime binding targets. A staging login and subscription do not validate production credentials, geographic egress or usage accounting. Keep the previous project available as the rollback target until the new production hostname passes those checks.

### Independent CFPilot endpoint

CFPilot has its own user-facing hostname and does not take over `edge.kreeper.cc`. Its control and data Pages projects share only their own KV; they must not use the existing EdgeTunnel KV or QingZhou credentials. The [hostname adapter](../../ops/cfpilot-domain/router.mjs) runs on the data Pages project: only the panel path, subscription and control API on `cfpilot.kreeper.cc` are forwarded to the fixed control origin. WebSocket traffic stays on the official data core without another fetch hop. The CFPilot KV `subDomain` controls the emitted node SNI and Host.

The root-login source change adds only `GET /` and `HEAD /` on the custom hostname, internally requesting the configured panel path without redirecting. WebSocket upgrades and other root methods stay on the data plane. Deploy this adapter change only to the data project. Verify the bare hostname directly in a fresh browser, confirm the URL stays at the root, and check that the existing password still opens the panel while unauthenticated API calls are rejected. See the [project authority](../../agent.md#cfpilot-独立入口) for rollout status and the original-artifact replay. To compare a rejected release with a known-good artifact, preserve and verify the original bytes, then use the same project, branch, and source metadata. If both are refused, the code delta is not necessary for the rejection; the comparison does not establish what policy triggered it.

Check the adapter with `node ops/cfpilot-domain/router.test.mjs`. Bundle the adapter and the verified official data release entry as an ES module, externalizing `cloudflare:*`; set only the data project's `CFPILOT_PANEL_PATH` binding for the adapter. Verify the Pages domain and TLS, a protected API with a valid panel session, Base64 and Clash subscriptions, and a real request through the emitted node. Test a region using a verified egress; ingress and HTTP success do not establish egress. See the [deployment evidence and limits](../../agent.md#cfpilot-独立入口).

If rolling back the new hostname, restore the previous data deployment and CFPilot subscription domain/seed entry only. Do not modify EdgeTunnel DNS, the original control Pages project's deployment or either EdgeTunnel KV. Keep QingZhou's existing source, per-user authorization and accounting in place unless a separate migration is validated.

CFPilot ECH is a subscription setting, not a Pages DNS or binding change. After enabling it, verify HTTPS DNS records carry an ECH configuration, test actual TLS acceptance on both the normal and dedicated entry, and test eligible clients with the generated subscription. The Clash exporter emits `ech-opts` without the conflicting fingerprint; the inspected sing-box exporter does not emit ECH options. Refresh the client before testing.

For a panel password rotation, update only the control-plane `PANEL_PASSWORD` secret and redeploy the same verified control-plane artifact. Verify a fresh login with the new password and rejection of the old password; leave node credentials, subscriptions and the data plane untouched. Do not treat password rotation as revocation of existing sessions.

### Dedicated Manila node

Ordinary preferred entries belong in the manual ingress pool. Do not paste a full Edge share link or turn its per-node relay into the CFPilot global proxy. The CFPilot compatibility patch adds one subscription node with a separate WS path. The data plane reads its fixed relay from `CFPILOT_PH_EGRESS`; the control plane reads the dial address from `CFPILOT_PH_ENTRY`. The path is authenticated with the existing CFPilot credential, accepts no user-selected relay in the request, and fails without falling back to another exit. Other paths keep their existing behavior.

Use the exact CFPilot v0.70.0 source commit `b566dbed821fba75209c497fd89b8a2f02512460`, apply [the patch](../../ops/cfpilot-domain/pinned-node.patch) with `git apply --unidiff-zero`, generate the panel, run the Worker tests, and build both planes with [build-pinned.mjs](../../ops/cfpilot-domain/build-pinned.mjs). Deploy data first and verify the destination-observed country before publishing the entry on control. To remove the node without affecting regular ingress, roll back control first, then data. Do not rotate credentials or touch Edge, QingZhou, or CFPilot global outbound for this operation.

The signed-in Blocked Content and Abuse Reports pages contain no entries, and visible Pages audit records add no rejection reason. The support-ticket list could not be opened because of a separate support-account linking error. These observations do not establish why deployment was blocked; the authority records their scope and limits.

## Last Verified Release

- Production deployment: `902f250b-1718-4642-940d-90a5ceb61928` (verified 2026-10-18).
- Preview URL: `https://902f250b.creeperxladders.pages.dev`.
- Source commit: `43cdfd5`; Wrangler confirmed `Environment=Production`, `Branch=main`, and source `43cdfd5`.
- This release deployed only `_worker.js` for the Kreeper first design-system frontend reconstruction. Pages bindings, `ADMIN`, `KV`, authentication, subscription/proxy handlers and QingZhou resources were not changed.
- `npm run verify` and `git diff --check` passed before deployment. Preview and `https://edge.kreeper.cc/login` returned HTTP 200 with `KreepEdge`. Production `/oci-usage` and `/admin/oci-node.json` returned `410 Gone`; unauthenticated `/admin` and `/admin/usage.json` redirected to `/login`.
- The authenticated production `/admin` browser session was unavailable during this release, so this record does not claim a production admin screenshot or persisted-form acceptance. Local static `/admin` browser checks passed before deployment.

- Production deployment: `1304de2d-3fc8-4540-9351-8cf5efaa464e` (verified 2026-09-24).
- Preview URL: `https://1304de2d.creeperxladders.pages.dev`.
- Source commit: `7302df5`.
- The release fixes EdgeTunnel `edge_user` UUID v4 version-nibble decoding so the 60-bit user ID and HMAC input remain aligned. It was deployed as an EdgeTunnel-only release; QingZhou was not deployed or changed.
- Pre-deployment `npm run verify`, `node --check _worker.js`, Worker tests and `git diff --check` passed. The preview `/login` and `https://edge.kreeper.cc/login` returned HTTP 200 and contained `KreepEdge`.

- Production deployment: `c4b9598d-bc6e-4ab8-80f7-4b1dc3462f7d` (verified 2026-09-18).
- Preview URL: `https://c4b9598d.creeperxladders.pages.dev`.
- Source commit: `b168118`.
- The subscription custom domain is `https://proxy.kreeper.cc`; the `pages.dev` host is not the subscription ingress for this project.
- Public `/login` returned the deployed `KreepEdge` branding on both the preview URL and `https://edge.kreeper.cc/login`; the old visible `Kreeproxy` branding was absent. Pages `ADMIN` Secret and KV bindings were not changed.
- Unauthenticated `/admin/usage.json` redirects to `/login` on both hosts. Retired `/oci-usage` and `/admin/oci-node.json` return `410 Gone` before authentication or host fallback.
- The authenticated `/admin` browser session was unavailable, so this release does not claim a screenshot or persisted admin-form acceptance.
- Final domain verification on 2026-09-18: `edge.kreeper.cc/login` returned `200` and contained `KreepEdge`; the Pages deployment list reported Production source `b168118` and the deployment above. QingZhou `proxy.kreeper.cc/api/health` and OCI Tunnel state remain separate and were not changed by this release.
- The Edge usage callback configuration was completed after the Pages deployment. The active Pages deployment is `a00bae6e-3342-4f02-b1ed-97f3338ffa4d` from source `c8b2898`; secret listing confirms all three `EDGE_QZ_*` values are present.
- The daily-quota Worker release is Production deployment `91a080db-54d9-4df7-b398-a1c56c0b6e79` from source `6a13cbb`, preview `https://91a080db.creeperxladders.pages.dev`. Both preview and `https://edge.kreeper.cc/login` returned HTTP 200 with `KreepEdge`.

## Rollback

Select a known successful Pages deployment and verify source plus bindings. Code rollback does not restore KV data; remote configuration requires its own backup. Recheck `/login`, `/admin` and subscription responses after rollback.
