---
title: QingZhou Edge Request Accounting
updated: 2026-09-20
source: _worker.js
---

# QingZhou Edge Request Accounting

QingZhou can distribute an EdgeTunnel node per user without entering the proxy
data path. QingZhou rewrites the Edge node credential with `edge_user=<UUID>`;
the UUID carries the QingZhou user id in its first 48 bits, preserves the UUID
version/variant bits, and carries an HMAC over `edge:` plus the eight-byte
big-endian user id. EdgeTunnel validates it locally with `EDGE_QZ_SECRET`, so
normal proxy requests do not query QingZhou. VMess also receives the rewritten
protocol id; every supported Edge link carries the `edge_user` query parameter.

For each accepted Worker WebSocket, gRPC or XHTTP proxy request, EdgeTunnel
adds exactly one request to the user's in-memory counter. Data frames inside a
long-lived connection do not add more requests. After the first 15-minute
window, the Worker sends a batch to `EDGE_QZ_USAGE_URL` with
`EDGE_QZ_USAGE_TOKEN`; each item carries its UTC `usage_day`, and failed
delivery is merged back into the local counter.
Counters are isolate-local, so a Worker restart or isolate split can lose a
small unflushed window. This is a deliberate lightweight design and does not
make a request to QingZhou for every proxy request.

The callback is `POST /api/internal/edge/usage` on QingZhou. QingZhou applies
`batch_id` idempotently and returns blocked external ids after a finite active
plan reaches its daily request limit. The limit is evaluated per UTC day and
resets at the next UTC boundary; it does not consume the traffic quota or
advance a queued plan. The EdgeTunnel runtime then rejects that user with HTTP
429 for the remainder of that UTC day in the current isolate.

The Cloudflare account-level request card remains a provider-total display;
it is not used to apportion requests between QingZhou users. The per-user
counter is the same Worker request unit, kept separate from OCI byte usage.
