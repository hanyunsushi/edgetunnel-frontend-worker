---
title: Wiki Schema
updated: 2026-12-02
last_synced_commit: 2ec61db
commit_policy: committed
authority_entry: ../agent.md
---

# Project Metadata

| Field | Value |
| --- | --- |
| Project Name | EdgeTunnel Frontend Worker |
| Languages | JavaScript |
| Frameworks | Cloudflare Worker / Pages advanced mode |
| Build System | npm scripts, Wrangler |
| Entry Points | _worker.js |
| Test Framework | Node.js contract tests |
| Package Manager | npm |
| Monorepo | no |
| Related Maintained Source | QingZhou fork `hanyunsushi/qing-zhou` in `/Users/hinaw/qing-zhou-fork` |

# Document Inventory

| Asset | Owner | Audience | Update Rule |
| --- | --- | --- | --- |
| `agent.md` | project authority | agents/operators | project facts change |
| `.llm-wiki/` | llm-wiki | agents/developers | codebase facts change |
| `AGENTS.md` / `CLAUDE.md` | project rules | agents | behavior rule changes |
| `README*` / human docs | maintainers | users/developers | manual unless authorized |

# Directory Overview

- _worker.js - Worker runtime and injected frontend
- tests/ - behavior, frontend contract and frontend index tests
- tools/ - frontend index generator
- ops/ - reserved for operational artifacts; retired OCI reporter and systemd units are removed
- wrangler.toml - Cloudflare configuration
- .frontend-index/ - generated local analysis artifact

The QingZhou fork is a related repository, not part of this repository tree. Its source revision and production deployment state must be tracked separately.

# Wiki Conventions

- Article names use `kebab-case.md`.
- Internal references use relative Markdown links.
- Every page is reachable from `_index.md` within two clicks.
- Source references use paths and stable symbols when available.
- Git owns history; this Wiki never creates or retains `_log.md`.
- The project authority owns workflow, release facts and runtime boundaries; Wiki pages link back instead of duplicating those facts.
