---
title: Kreeper Frontend Design Audit
updated: 2026-10-18
sources:
  - _worker.js#注入前端页面
  - tests/frontend-contract.test.mjs
  - tests/frontend-loading.test.mjs
  - tools/prepare-pages.mjs
---

# 前端设计复审

本页是组件责任与证据矩阵，不是生产发布记录。发布状态由 [权威文档](../../agent.md) 与 [部署指南](deployment.md) 维护。本轮仅为 Worker 原生注入层适配，没有引入 QingZhou 的账号、API 或 Vue/React 运行时。

## 设计来源和检查方式

- 已读取 Kreeper skill 的基础、分类、排版、按钮、表单、侧栏、顶栏、滚动、浮层、内容、认证、响应式、加载、动效与维护规范。
- 已实际读取 [AWS Cloudscape Typography](https://cloudscape.design/foundation/visual-foundation/typography/) 的 typeface、monospace、type styles 和 fallback 章节。四种中英字族是 Kreeper 适配；Courier Prime 是官方列表中的实现选择，不冒称 AWS 强制此字族。页面没有新增分类图表，未把 Apple 状态色替换为 AWS 数据系列色。
- 本宿主未提供 CodeGraph 工具，复审从已知 `_worker.js` 注入边界、上游完整HTML/模板、具体源码与本地浏览器进行；没有重建或伪造索引状态。
- CSS、生成的HTML与JS表现适配器均增加既有中文分类注释。未出现需新增的样式类型；未修改共享设计系统规范。人工维护的README仍含旧Anthropic说明，本轮按文档所有权规则未自动改写，不能把它用作当前视觉权威。原生 select 的业务模型/操作系统选项弹层属于既有项目接入边界，主题统一触发器和全文辅助说明，不冒称替换为 Naive 组件。

## 当前修正的验收边界

`c7a82d6` 的41项静态合同与尺寸检查遗漏了按钮用途、侧栏完整合同和首屏加载中心；用户已明确否定其视觉结果，不能把原检查记录当成整体设计验收。当前修正只对以下实测项目作结论，未部署。

- 页面109个已分类操作（含隐藏弹层）均为 `arc`；上游primary不再映射为蓝色。三个标注按钮、API弹层动作及iframe导入/优选/保存/关闭/网络警告确认均实测透明中性、18px角，禁用状态保留。登录360px同样中性18px/44px。导航、关闭及表头继续遵循专项几何。
- 1167×816：展开264px；菜单32px高、13/20px文字、24px图标列/16px SVG、6px12px内距、2px行距；筛选34px/8px；静态标题11px，概览独立。折叠72px时菜单面40×32px，图标与footer中心均x=35.5px；分组使用4px中性点。
- 筛选按叶子/分组匹配，ECH缩写可用；非空无匹配在原菜单轨道显示无结果；Escape清空并恢复，/从折叠轨道展开并聚焦。当前章节按顶栏下112px阅读起点和页面底部判定，不再按占屏面积误选余额。
- 390×844与360×800：抽屉300px、品牌/footer64px、菜单32px、原生auto纵滚、无可见滚动条/槽和页面横溢；首次Escape清空筛选不关抽屉，再次Escape关闭并返回触发器焦点。桌面折叠与手机文字状态分离。
- 3秒慢GET：1167×816点阵盒与实际图形均20×20px，中心(583.5,408)；360×800中心(180,400)。侧栏/顶栏随整壳隐藏；请求完成后点阵撤除，再执行Shift5。没有按内容区偏移或行内baseline误差。
- iframe表现观察器在DOM就绪且body存在后才挂载，pagehide释放；补齐无body/销毁回归。干净浏览器会话开关iframe后，仅见fixture第三方Cloudflare/国内探测失败，未见注入SyntaxError/TypeError；不把网络限制改成可用。
- `npm run verify`：47项组件合同、生成脚本语法、分类执行、筛选恢复、scrollspy及原业务保护通过；另有注入边界外逐字节未变检查。源码检查不能替代这些浏览器证据。
- 标准默认弧边、侧栏、填写框、提示信息、加载反馈的分类注释已在模板/JS/CSS责任处同步。统一中性操作是用户明确的项目决定，不改共享设计系统的强调/高亮/删除类别。Worker保留原生平面锚点适配，未引入或宣称等同Vue/React Shell的Motion运行时；没有新增样式类型。

## 区域逐项责任

| 区域 | 修正与保护 |
| --- | --- |
| 页面壳 | 透明包装不算模块；移除上游固定定位、内层滚动、入场scale和装饰线 |
| 标题/正文 | Fraunces/思源宋体与Inter/资源圆体分工；真实自托管Inter/Courier Prime，等宽字面统一125.53% |
| 主模块/子卡 | 一级250、内部255；无基础描边/阴影，展示卡hover只加中性阴影 |
| 侧栏/顶栏 | 264/72/300px；品牌/footer64px；玻璃材质；16px SVG、32px菜单行、34px筛选；移动关闭与独立菜单滚动 |
| 11项导航 | 概览、余额、网络、节点链接、优选生成、详细配置、ECH、CDN、转换、通知、日志逐个核对目标；异步余额缺失仍保留槽位，不错位重绑 |
| 操作按钮 | 所有页面/弹层/iframe操作统一默认中性18px弧边；32/44px、13/20/500、键盘焦点与disabled；保留功能性`!`及风险确认 |
| 99个表单元素 | 原始name/value/处理器保留；通用输入使用`:where`降低权重，不再压过认证、复制与手机专项 |
| 复制栏/行编辑器 | 只读中性focus、实际Courier Prime、32/44px；原行号、换行、测试与保存不替换 |
| 选择/复选/单选 | 原生模型保留；选择器中性focus，长选项全文辅助文本；Checkbox16/4px、Radio16/8px |
| Cloudflare余额 | 响应式内部白面、实际数值与百分比、Apple语义色、2px微量标记；loading/未配置/读取失败分开 |
| 网络与8张延迟卡 | 明确纵向卡片结构、完整站点名、独立曲线轨道、数值与单位分字族；状态点不发光 |
| 版本菜单 | 自包含布局，不依赖未编译Tailwind；256px/16px面板、8px偏移/视口夹取；正常/更新/测试版不混同；原生版本只读刷新与原更新动作委托 |
| 帮助/状态/代码 | 信息流程不使用紫蓝渐层；6px标签、加深语义文字；警告面与真正代码样本不混同 |
| 登录 | `.9fr/1.1fr`双栏、860px单列、原password/form/submit保留；手机输入40px/16px、按钮44px、错误固定28px |
| 加载/切屏 | 初始同源GET与body克隆终态→字体/媒体→双paint→移除20px点阵→KDS Shift5；不改变请求参数/原Response，不拦截写入 |
| 滚动 | 原生body；桌面16px轨道/8px滑块、Home/End/方向键/拖动取消；手机无轨道/右槽；移除第三方滚轮接管和悬空初始化引用 |
| 独立优选iframe | `<template>`会被解析为片段，不能依赖`</head>`/`</body>`插入；实际追加主题与独立分类脚本；保留原网络限制、检测和保存逻辑 |

## 32个管理弹层的基础样式审计

以下列表来自当前上游管理DOM。31个普通卡片统一白面/18px/视口内滚动；在线优选为独立全屏文档。此表表示基础与内部责任映射，不表示逐个完成真实第三方API、下载、写入或生产认证验收。

| DOM ID | 专项内容/责任 |
| --- | --- |
| `qrcodeModal` | 二维码与原关闭/复制动作 |
| `versionInfoModal` | 版本信息、状态牌、原生更新动作 |
| `versionChangelogModal` | 文档、列表与内部滚动 |
| `skipVerifyWarningModal` | 警告浅底、确认普通弧边 |
| `alpnWarningModal` | 警告信息与按钮组 |
| `echConflictModal` | 冲突说明与原选择动作 |
| `resetModal` | 风险由文案/确认表达，不用实心红按钮 |
| `clearTelegramModal` | 清除配置确认，原操作不接管 |
| `clearCloudflareModal` | 清除配置确认，原操作不接管 |
| `logsModal` | 代码/日志独立滚动 |
| `subAPIModal` | 原订阅后端字段与反馈 |
| `telegramConfigModal` | 原通知参数字段与禁用状态 |
| `cloudflareConfigModal` | 原统计参数字段与反馈 |
| `onlineOptimizeModal` | 0外距直角全屏、独立iframe主题/横滚边界 |
| `optimizeStartModal` | 3张选择卡、宽屏3列/手机1列、中性SVG |
| `localOptimizeModal` | 工具卡、二级页签、列表空/错状态 |
| `apiOptimizeModal` | 表单、结果编辑器与动作组 |
| `chainProxyModal` | 字段与路径说明，原代理业务不接管 |
| `proxyVerificationModal` | 验证结果状态与原确认 |
| `uuidSnippetModal` | 真实代码/预览，撤除霓虹装饰，不改生成流程 |
| `proxyIPHelpModal` | 文档、流程图与代码/提示分类 |
| `echHelpModal` | 二级页签、长文、内部滚动 |
| `authTokenHelpModal` | UUID/Token流程为信息类型，不冒充状态 |
| `hostsEditModal` | 原列表/确认与窄屏布局 |
| `pathTemplateConfigModal` | 路径模板字段、全文与按钮组 |
| `getMoreProxyIPModal` | 原列表/API/选择模型，局部滚动 |
| `exploreSocks5Modal` | 原列表/API/选择模型，局部滚动 |
| `exploreHTTPModal` | 原列表/API/选择模型，局部滚动 |
| `exploreHTTPSModal` | 原列表/API/选择模型，局部滚动 |
| `transportGrpcModal` | 功能说明与确认动作 |
| `ssTLSDisableModal` | 警告说明与确认动作 |
| `hostsMismatchModal` | 域名配置提示与原关闭逻辑 |

## 其余已有基线证据（不等于当前整体设计验收）

- 基线 `c7a82d6` 的 `npm run verify`：Worker行为、认证/代理/订阅保护、41项组件合同、生成脚本语法、真实字体文件头、请求/Response身份、无head/body模板插入、异步导航槽位与索引通过。
- 生成JS的检查独立于`node --check _worker.js`，防止外层模板字符串合法而输出浏览器JS无效。
- 本地fixture真实浏览器：1440×1000、1280×900、1024×900、768×900、390×844、360×800，页面横向溢出均0；展开表单越界0；未分类`.btn`为0。
- 桌面侧栏264px、折叠72px；手机Drawer300px、品牌/footer64px、菜单原生auto滚动且scrollbar-width none；桌面右槽16px、手机0。
- 11项导航逐一读取实际锚点标题并匹配；8张延迟卡在1440px均为column，标题单行20px、header与graph同为226px，不再被曲线挤成逐字竖排。
- 登录360px：输入40px/16px、按钮44px、反馈28px；模拟400错误前后按钮矩形完全相同。未输入真实凭据或保存生产数据。
- 只读复制栏：桌面32px、Courier Prime、边线`#d1cfc5`、focus shadow none；滚动条End/Home的真实ARIA位置为100/0。
- 浏览器`document.fonts.check`对Inter、Courier Prime、资源圆体中文和思源宋体中文返回true；与文件存在/有效文件头检查分开记录。
- 3秒慢首屏GET期间：20px九点阵实际绘制，8个偏移阴影与原点渐层可见，采样相位`0.996472`及其他对角线`0.665549/0.203528`为连续中间值；pending保持，完成后点阵/遮罩/pending移除。
- 独立iframe已实际打开：`data-kds-embedded`存在、body白底、16个按钮分类、页面横向溢出0、网络限制弹层白底18px；原“不符合网络环境不能在线优选”限制仍有效，未绕过。
- 普通弹层已实测手机内部滚动、焦点进入容器而非危险确认、Escape/Tab责任；其余弹层按上表共享基础计算值检查。可选`version-ping.browser.mjs`改为独立KDS合同，但本轮未通过外部Playwright执行，不能算已跑测试。
- 清洁浏览器会话未出现注入层TypeError/SyntaxError/MutationObserver/RangeError。上游第三方网络探测在fixture中的失败/warn单独保留，不伪称全控制台零错误或代理性能已验证。

截图位于本地忽略目录`tmp/visual-audit/`，不是生产证据。没有部署本轮修复；没有逐个验证真实保存、第三方服务和所有条件分支。

## See Also

- [Frontend Injection](../modules/frontend-injection.md)
- [Testing](testing.md)
- [Deployment](deployment.md)
- [Wiki Index](../_index.md)
