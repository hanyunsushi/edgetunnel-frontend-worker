---
title: EdgeTunnel Frontend Worker Directory Structure
updated: 2026-10-18
---

# Directory Structure

- `_worker.js` - Worker runtime and injected frontend
- `tests/` - behavior, component, readiness, source-motion/native-select boundary and index tests
- `tools/` - index generator, pinned UI bundler/hash checker and explicit Pages upload preparation
- `frontend/kreeper/` - original Motion tree/variants with EdgeTunnel bridge, native select presentation, source/bundle hashes and attribution
- `frontend/package.json` - isolated pinned build dependencies; no root npm install required
- `public/__kreeper-fonts/` - real Inter and Courier Prime fonts
- `public/licenses/` - font and reused-code licenses/attribution
- `wrangler.toml` - Cloudflare configuration
- `.frontend-index/` - generated local analysis artifact

## Ownership Rule

形成新的责任边界时才新增 Wiki 页面；普通文件增删只更新对应架构或指南页面，避免逐文件文档化。

## See Also

- [System Overview](overview.md)
- [Wiki Index](../_index.md)
