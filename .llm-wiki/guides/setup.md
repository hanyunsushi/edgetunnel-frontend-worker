---
title: EdgeTunnel Frontend Worker Setup and Verification
updated: 2026-09-03
---

# Setup and Verification

## Prerequisites

- 先读取 [Project Authority](../../agent.md) 和项目规则文件。
- 保留现有工作区改动，不把凭证、运行态或本机配置写入 Wiki。
- 本页命令来自当前 `package.json`、CI 和项目规则；本项目无 npm 依赖，不需要安装依赖。

## Workflow

### 1. 建立基线

先阅读 [Project Authority](../../agent.md) 和 `AGENTS.md`，再运行 `git status -sb`。保留已有工作区改动，并按任务风险确定需要修改的责任边界。

### 2. 修改与同步

视觉变更默认限于 `_worker.js` 的 `注入前端页面(...)`；运行逻辑、配置或基础设施变更必须同步测试和文档。按 `_schema.md` 的 `last_synced_commit` 检查三类 Git 差异，并分别更新权威文档和 Wiki owner。

### 3. 验证

快速检查使用 `npm run check`；行为/契约检查使用 `npm test`；源码结构变化时运行 `npm run index:build`。提交、推送或发布前使用 `npm run verify`（已包含前三项）和 `git diff --check`。涉及 UI 时按 [Testing](testing.md) 做 `/login`、`/admin` 浏览器验收。

### 4. 发布边界

只有明确准备发布时才运行 Wrangler 或制作上传包；部署、绑定、KV 备份和回滚以 [Project Authority](../../agent.md) 为准。文档类改动不需要打包。

## Troubleshooting

| Problem | Response |
| --- | --- |
| 视觉改动影响代理行为 | 确认改动仅位于前端注入层，并运行 Worker 行为测试。 |
| 生成索引过期 | 运行 `npm run index:build`；不要把本地分析产物当作运行时源码。 |

## See Also

- [System Overview](../architecture/overview.md)
- [Wiki Index](../_index.md)
