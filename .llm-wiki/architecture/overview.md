---
title: EdgeTunnel Frontend Worker System Architecture
updated: 2026-10-18
sources:
  - _worker.js
---

# System Architecture

运行时集中在单个 `_worker.js`。Worker 保留上游隧道、订阅和管理逻辑，在返回 `/login` 与 `/admin` 页面前注入项目定制的 CSS/JavaScript。视觉修改应保持在注入层，除非任务明确要求改变运行逻辑。

## Components

| Component | Source | Responsibility |
| --- | --- | --- |
| Worker runtime | `_worker.js` | 请求路由、隧道/订阅逻辑和页面响应。 |
| Frontend injection | `_worker.js#注入前端页面` | 登录与管理页的样式和少量交互。 |
| Frontend assets | `public/`, `tools/prepare-pages.mjs` | 固定字体/许可证白名单与显式Pages上传目录，不参与业务路由。 |
| Contract verification | `tests/`, `tools/build-frontend-index.mjs` | 保护代理语义和前端 locator/index。 |

## Data Flow

1. Worker runtime：请求路由、隧道/订阅逻辑和页面响应。
2. Frontend injection：登录与管理页的样式和少量交互。
3. Contract verification：保护代理语义和前端 locator/index。

## Boundaries

- 部署、运行、权限、密钥、回滚和人工决定以 [Project Authority](../../agent.md) 为准。
- 本文只描述可由当前源码与构建配置支持的结构事实。
- README 和人工文档不由本 Wiki 自动覆盖。

## See Also

- [Directory Structure](directory-structure.md)
- [Setup and Verification](../guides/setup.md)
