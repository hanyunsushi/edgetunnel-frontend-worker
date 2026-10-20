---
title: Kreeper Frontend Design Audit
updated: 2026-10-20
sources:
  - _worker.js#注入前端页面
  - tests/frontend-contract.test.mjs
  - tests/frontend-loading.test.mjs
  - tools/prepare-pages.mjs
---

# 前端设计复审

本页是组件责任与证据矩阵，不是生产发布记录。发布状态由 [权威文档](../../agent.md) 与 [部署指南](deployment.md) 维护。本轮仅为 Worker 原生注入层适配，未引入 QingZhou 的账号/API；仅侧栏导航接入指定的 React Motion 运行时。

## 设计来源和检查方式

- 已读取 Kreeper skill 的基础、分类、排版、按钮、表单、侧栏、顶栏、滚动、浮层、内容、认证、响应式、加载、动效与维护规范。
- 已实际读取 [AWS Cloudscape Typography](https://cloudscape.design/foundation/visual-foundation/typography/) 的 typeface、monospace、type styles 和 fallback 章节。四种中英字族是 Kreeper 适配；Courier Prime 是官方列表中的实现选择，不冒称 AWS 强制此字族。页面没有新增分类图表，未把 Apple 状态色替换为 AWS 数据系列色。
- 本宿主未提供 CodeGraph 工具，复审从已知 `_worker.js` 注入边界、上游完整HTML/模板、具体源码与本地浏览器进行；没有重建或伪造索引状态。
- CSS、生成的HTML与JS表现适配器均增加既有中文分类注释。未出现需新增的样式类型；未修改共享设计系统规范。人工维护的README仍含旧Anthropic说明，本轮按文档所有权规则未自动改写，不能把它用作当前视觉权威。选择器为保留原生模型的DOM表现适配，不冒称Naive组件。

## 当前四项修正的验收边界

旧尺寸/字符串合同遗漏了真实CSS优先级、原生下拉面板和侧栏动画，不能把其通过等同整体设计验收。当前源有以下明确责任：

- 模式切换为普通强调：Apple蓝/白字、8px角、桌面32px；其余动作默认中性18px弧边，原disabled/处理器/确认流程保留。这是用户明确的项目决定，不改共享设计规范。
- 通用表单规则用 `body[data-et-page]` 范围击败上游 `.form-group input/select/textarea` 的2px important描边；常态/hover为1px `#d1cfc5`、白面、无shadow，输入focus仅1px蓝边+1px inset，不留橙色外晕。复制栏所有状态保持中性。
- 选择器保留原DOM父节点、标签、name/value/options与原事件；旁置combobox/listbox表现。面板16px/12px内距，选项40px（触摸44px）、8px角、中性选中/悬浮面、完整长文本、方向键/首尾/输入搜索/Enter/Escape/Tab、禁用、视口夹取。只派发原生input/change，不接管保存。
- 侧栏实际执行指定React Motion源码：SharedLayoutBg整函数哈希核对；原spring 360/32/.6、200ms宽度、30ms标签错峰/20ms首延迟、x/opacity父子variants保持。只替换内容叶桥和现有锚点元数据，不重写动画为CSS近似，不引入青舟路由/账号。
- 标签闭合时保留文字DOM供退出动画；旧静态hover底色撤掉，Motion共享面在文字下滑动。源reduced-motion分支保留；原生滚动、264/72/300px、32px行、16pxSVG、筛选及64px品牌/footer合同继续有效。
- 浏览器1167×816：模式按钮实际蓝底/8px/32px；randomCount和LinkURL实际1px `rgb(209,207,197)`、白底、shadow none。ipMode打开后面板16px/12px、三项均40px；选“自定义”使原select.value变custom并隐藏随机数量，保存按钮按原处理器启用。
- 浏览器实际中间态：共享面top从233.57连续趋近236px，对应translateY -2.427→-0.499；展开文字同时采得不同opacity/x值（例如.9186/-1.63、.8452/-3.10、.7549/-4.90），并继续趋近终值，不仅检查animationName。折叠终态72px、图标/footer中心均x=35.5px；ECH筛选/无结果/Escape恢复及原href对应正常。
- 390px长选项两行完整显示，选项高度56.59/56.59/44px，菜单在视口内，页面横溢0；原select父节点仍form-group。桌面折叠转手机时恢复300px抽屉和完整标签；移动菜单内轨上距显式归零，不继承折叠态8px上距。
- 360px菜单宽308px、左右26px，长项两行、无页面横溢。登录360px输入40px/16px/1px无shadow，登录按钮44px默认弧边。内嵌优选body标记embedded，选择器与数字输入复用同一1px规则，原网络限制保留。
- 模拟低动态JavaScript分支实测折叠72px、标签transform none/opacity0；未改变操作系统偏好，不把它冒称CSS媒体偏好的真实设备验证。首屏慢GET仍以完整1167×816视口中心(583.5,408)显示20px点阵，整壳隐藏。
- 组件源、生成脚本、源/产物哈希、原请求/Response身份和业务保护由 `npm run verify` 验证。源码检查不代替浏览器证据，fixture不证明生产认证、真实保存、第三方网络探测或代理可用。

## 源码增量与依赖核对

以 `f447299` 工作树对照视觉重构前 `0d61f7f` 和生产源码 `43cdfd5`：

- `_worker.js` 在 `注入前端页面` 以外，除 9 行固定字体/许可证分发外逐字节相同；认证、代理、订阅、KV、QingZhou 回传及其他业务逻辑没有本轮差异。已有 Cloudflare 统计配置的读取、保存和清除函数也与两基线一致。
- 本轮并非纯 CSS：引入 357077 字节的 React/React DOM/Framer Motion 前端脚本，以及 12486 字节的组件 CSS；侧栏外还有原生 select 的表现桥、首屏 GET 准备观察器与可访问性交互。完整 Worker 为 931368 字节，生产基线为 467777 字节。该体积成本不能描述为“没有加运行时代码”。主页面与独立优选 iframe 复用同一脚本，模板字符串也携带其内容。
- 使用现存固定版本依赖在内存中重建，可执行脚本逐字节一致；许可段包含全部 6 个打包依赖，只有许可排列随安装路径变化。依赖为 React19.2.0、React DOM19.2.0、Framer Motion14.3.0、motion-dom14.3.0、motion-utils14.1.1、scheduler0.27.0，构建器为 esbuild0.25.12；没有引入青舟业务模块。
- 打包脚本内未检出 fetch、sendBeacon、XMLHttpRequest、WebSocket、eval、new Function、document.cookie、本地存储或 serviceWorker 的调用字面量；手写注入层相对基线未增加外部请求地址，撤掉 Lenis CDN 下载。SVG/XML 命名空间和库版权/错误文档 URL 不是数据接收接口。此项是源码差异与构建核对，不作绝对安全保证或生产流量结论。
- 首屏观察器仅跟踪三个同源 GET 的响应克隆终态，不发起额外请求，不记录响应内容；写入参数、原响应和旧统计保存函数保持原样。生产打包仍只有 Worker、三份字体、四份许可证和路由文件；临时媒体、审计文档、测试与索引不在发布目录。
- 入口旁的多语言“自称安全”长注释和“查杀特征码”段在 2026-05-20 的 `c0404a5` 已存在，本轮未新增或改动；注释的自我声明不能作为安全或平台合规证据。是否与 Pages `8000119` 有关没有证据。

本次完整 `npm run verify` 通过；只读重建未写回 Worker、未生成新审计附件，也未重新部署。

## 区域逐项责任

| 区域 | 修正与保护 |
| --- | --- |
| 页面壳 | 透明包装不算模块；移除上游固定定位、内层滚动、入场scale和装饰线 |
| 标题/正文 | Fraunces/思源宋体与Inter/资源圆体分工；真实自托管Inter/Courier Prime，等宽字面统一125.53% |
| 主模块/子卡 | 一级250、内部255；无基础描边/阴影，展示卡hover只加中性阴影 |
| 侧栏/顶栏 | 264/72/300px；品牌/footer64px；玻璃材质；16px SVG、32px菜单行、34px筛选；移动关闭与独立菜单滚动 |
| 11项导航 | 概览、余额、网络、节点链接、优选生成、详细配置、ECH、CDN、转换、通知、日志逐个核对目标；异步余额缺失仍保留槽位，不错位重绑 |
| 操作按钮 | 仅模式切换8px普通强调，其余页面/弹层/iframe操作默认中性18px弧边；32/44px、13/20/500、键盘焦点与disabled；保留功能性`!`及风险确认 |
| 99个表单元素 | 原始name/value/处理器保留；通用输入使用`:where`降低权重，不再压过认证、复制与手机专项 |
| 复制栏/行编辑器 | 只读中性focus、实际Courier Prime、32/44px；原行号、换行、测试与保存不替换 |
| 选择/复选/单选 | 原生模型保留；选择器旁置KDS面板、中性触发器，长选项完整换行；Checkbox16/4px、Radio16/8px |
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

本轮临时审计媒体、fixture、脚本和日志已清理，审计预览服务已停止；保留本页文字测量与限制。后续按 [项目规则](../../AGENTS.md) 不生成截图、录屏或动图。发布状态见 [部署指南](deployment.md#current-release-gate)；没有逐个验证真实保存、第三方服务和所有条件分支。

## See Also

- [Frontend Injection](../modules/frontend-injection.md)
- [Testing](testing.md)
- [Deployment](deployment.md)
- [Wiki Index](../_index.md)
