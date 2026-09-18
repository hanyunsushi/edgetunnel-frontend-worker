# Agent 项目规则

<!-- PROJECT-DOCS:START -->
- 开始项目任务前先读取 `agent.md`。
- 代码、配置、基础设施、验证、部署或发布事实发生有意义变化后，必须使用 `llm-wiki` 同步项目权威文档与 `.llm-wiki/`；无文档影响时允许核对后 no-op。
<!-- PROJECT-DOCS:END -->

本项目维护路径：

```text
/Users/hinaw/edgetunnel-frontend-worker
```

权威维护文档：

```text
/Users/hinaw/Library/Mobile Documents/com~apple~CloudDocs/obsidian vault/knowledge vault/dev/edgetunnel-frontend-worker.md
```

项目内的 `MAINTENANCE.md` 是指向该 Obsidian 文档的软链接。

每次修改代码或部署配置前：

1. 完整阅读权威 Obsidian 维护文档。
2. 执行或查看 `git status -sb`。
3. 判断请求是“仅前端视觉”还是“运行逻辑也要改”。
4. 仅前端视觉任务默认只改 `_worker.js` 里的 `注入前端页面(...)` 注入层。
5. 保留用户已有改动，不回滚无关文件。

每次修改代码或部署配置后：

1. 如果项目行为、部署步骤、仓库位置、视觉规则或维护流程变化，更新权威 Obsidian 维护文档。
2. 如果 `_worker.js` 变化，执行 `node --check _worker.js`。
3. 只有在用户明确要求、需要交付上传包，或准备实际部署 Cloudflare 时才重新打包 zip。
4. 文档类修改不需要重新打包。
5. 除非用户明确说不要，否则提交并推送到
   `https://github.com/hanyunsushi/edgetunnel-frontend-worker`。

重要项目规则：

- `dev/通用/Claude-anthropic DESIGN风格设计系统.md` 是当前全局视觉权威；不得把旧 IKB / 克莱因蓝恢复为主题色。
- paper / ivory / ink / sand 负责 Anthropic 风格的纸感、排版和结构。
- Terracotta 只用于提交、写入、确认、执行等主动作和可访问性 focus，不作为大面积装饰色。
