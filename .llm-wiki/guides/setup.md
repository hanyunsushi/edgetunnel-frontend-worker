---
title: EdgeTunnel Frontend Worker Setup and Verification
updated: 2026-08-07
---

# Setup and Verification

## Prerequisites

- 先读取 [Project Authority](../../agent.md) 和项目规则文件。
- 保留现有工作区改动，不把凭证、运行态或本机配置写入 Wiki。
- 本页命令来自当前构建清单或项目规则；初始化文档本身未执行完整构建与发布。

## Steps

### 1. 运行 `npm install` 安装开发依赖。

### 2. 使用 `npm run verify` 执行语法检查、契约测试和前端索引生成。

### 3. 仅在用户要求交付或部署时打包/运行 Wrangler；部署边界以 `agent.md` 为准。

## Troubleshooting

| Problem | Response |
| --- | --- |
| 视觉改动影响代理行为 | 确认改动仅位于前端注入层，并运行 Worker 行为测试。 |
| 生成索引过期 | 运行 `npm run index:build`，不要把本地分析产物当作运行时源码。 |

## See Also

- [System Overview](../architecture/overview.md)
- [Wiki Index](../_index.md)
