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

- 本项目采用 `kreeper-first-design-system`。新增/修改 UI 先读其 `SKILL.md`、`references/foundations.md`、`semantics.md`、`maintenance.md` 和受影响专页；不再沿用已退役的 Anthropic / IKB 主题。
- 模板、CSS 和 JS 的视觉责任边界须有设计系统中文分类注释；未知分类须先拟名并请用户确认，不静默发明。拟实现偏离规范时主动提醒是否同步修改规范；修复实现缺陷不改写设计规范。
- 同时验证桌面/手机、触摸目标、键盘和减少动态效果；字符串契约或 HTTP 200 不能替代真实浏览器验收。
- 用户不需要截图、录屏或动图；不要生成或交付这些审计文件。浏览器验收仍需执行，以文字报告实际 DOM、计算样式、交互结果和验证限制。
- 视觉相关字体允许通过固定白名单交给 Pages `ASSETS`；不得泛化为任意静态路径或影响认证、代理与 KV。生产包使用 `node tools/prepare-pages.mjs`，必须包含自托管字体及许可证。
