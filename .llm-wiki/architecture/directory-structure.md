---
title: EdgeTunnel Frontend Worker Directory Structure
updated: 2026-08-07
---

# Directory Structure

- `_worker.js` - Worker runtime and injected frontend
- `tests/` - behavior, frontend contract and frontend index tests
- `ops/` - OCI egress reporter and systemd installation units
- `tools/` - frontend index generator
- `wrangler.toml` - Cloudflare configuration
- `.frontend-index/` - generated local analysis artifact

## Ownership Rule

形成新的责任边界时才新增 Wiki 页面；普通文件增删只更新对应架构或指南页面，避免逐文件文档化。

## See Also

- [System Overview](overview.md)
- [Wiki Index](../_index.md)
