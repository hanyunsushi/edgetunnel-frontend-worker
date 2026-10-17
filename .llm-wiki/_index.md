---
title: EdgeTunnel Frontend Worker Wiki
updated: 2026-09-20
---

[Project Authority](../agent.md)

# Architecture

- [System Overview](architecture/overview.md) - Components, boundaries and current data flow
- [Request and Injection Flow](architecture/data-flow.md) - Worker routing, remote HTML and response rewriting
- [Directory Structure](architecture/directory-structure.md) - Annotated source tree

# Modules

- [Frontend Injection](modules/frontend-injection.md) - Theme, shell, navigation and runtime markers

# Concepts

- [Subscription and Proxy Semantics](concepts/subscription-proxy.md) - KV, conversion and cache behavior
- [Authentication Compatibility](concepts/authentication.md) - Password input and cookie migration
- [QingZhou Request Accounting](concepts/qingzhou-request-accounting.md) - Per-user Edge request identity and batched usage delivery

# Guides

- [Setup and Verification](guides/setup.md) - Local setup, build and test entry points
- [Testing](guides/testing.md) - Behavior, frontend contract and index checks
- [Frontend Design Audit](guides/frontend-design-audit.md) - Per-area repair and visual evidence
- [Cloudflare Deployment](guides/deployment.md) - Clean upload, verification and rollback

# Documentation Metadata

- [Wiki Schema](_schema.md)
