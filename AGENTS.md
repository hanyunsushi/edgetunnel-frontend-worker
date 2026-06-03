# Agent 项目规则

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

- 克莱因蓝 `#002FA7` 是品牌主色 / 主题色，不是普通点缀色。
- paper / ink 负责 Atelier Zero 的纸感、排版和结构。
- IKB 必须持续作为身份色出现在主按钮、active 状态、结构标记、品牌标识和焦点状态中。
