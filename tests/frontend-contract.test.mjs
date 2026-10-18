import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = await readFile(resolve(repoRoot, '_worker.js'), 'utf8');
const injectionStart = source.indexOf('async function 注入前端页面');
const injectionEnd = source.indexOf('//////////////////////////////////////////////////////HTML伪装页面', injectionStart);
assert.notEqual(injectionStart, -1, 'frontend injection function must exist');
assert.notEqual(injectionEnd, -1, 'frontend injection boundary must exist');
const injection = source.slice(injectionStart, injectionEnd);
const cssStart = injection.indexOf('<style id="edgetunnel-kreeper-co-theme">') + '<style id="edgetunnel-kreeper-co-theme">'.length;
const cssEnd = injection.indexOf('</style>', cssStart);
assert.ok(cssStart > 0 && cssEnd > cssStart, 'KDS stylesheet must be injected once');

const css = injection.slice(cssStart, cssEnd).replace(/\s*([{}:;,])\s*/g, '$1').replace(/\s+/g, ' ');
// 契约测试覆盖组件责任而不是只断言主题颜色出现；浏览器计算值另行实测。
const contracts = [
  [/body\[data-et-page\] input:where\(:not/, '输入以body页面范围击败上游描边，保留专项/手机覆盖'],
  [/html\[data-kds-embedded\] \.network-warning-modal\{[^}]*background:#fff!important/, '内嵌网络限制提示也必须使用KDS弹层'],
  [/--kds-bg:\s*#fff/, '页面白底'],
  [/--kds-card:\s*#fafafa/, '一级模块250浅灰'],
  [/--kds-surface:\s*#fff/, '二级模块白底'],
  [/--kds-accent:\s*#007aff/, 'Apple蓝主交互'],
  [/--kds-warning:\s*#ff9500/, 'Apple警告色'],
  [/--kds-danger:\s*#ff3b30/, 'Apple危险色'],
  [/--et-font-sans:\s*"Inter","Resource Han Rounded CN"/, '双语正文角色'],
  [/--et-font-serif:\s*"Fraunces","Source Han Serif SC",serif/, '双语标题角色'],
  [/--et-font-mono:\s*"Courier Prime"/, '等宽角色有真实字体名称'],
  [/src:url\("\/__kreeper-fonts\/inter.ttf"\)/, 'Inter真实资源'],
  [/size-adjust:125.53%/, '等宽字面校准'],
  [/\.card-container\{[^}]*background:transparent!important/, '布局壳不冒充一级模块'],
  [/\.module,\.et-usage-panel\{[^}]*background:var\(--kds-card\)!important/, '主模块层级'],
  [/\[data-kds-surface\][^{]*\{[^}]*background:#fff!important/, '嵌套卡片层级'],
  [/\.sidebar\.et-zero-rail\{[^}]*display:flex!important[^}]*width:264px/, '侧栏完整flex与264px'],
  [/body\.et-zero-sidebar-collapsed \.sidebar\.et-zero-rail\{width:72px/, '72px折叠'],
  [/\.sidebar-header\{[^}]*flex:0 0 64px!important/, '品牌固定64px'],
  [/\.sidebar-nav\{[^}]*overflow-y:auto!important/, '侧栏独立原生滚动'],
  [/\.sidebar-footer\{[^}]*flex:0 0 64px/, '底部折叠入口固定高度'],
  [/\.sidebar-version-dropdown\{[^}]*position:fixed[^}]*border-radius:16px/, '版本菜单完整几何'],
  [/--kds-glass:linear-gradient\(180deg,rgba\(255,255,255,.16\)/, '顶栏玻璃材质'],
  [/\.kds-auth-layout\{[^}]*grid-template-columns:.9fr 1.1fr/, '认证双栏'],
  [/@media\(max-width:860px\)/, '认证860断点'],
  [/@media\(max-width:768px\)/, '壳768断点'],
  [/body\.et-zero-mobile-open \.sidebar\.et-zero-rail\{transform:translateX\(0\)!important/, '移动抽屉可打开'],
  [/\.kds-page-scrollbar\{[^}]*width:16px/, '桌面16px轨道'],
  [/\.kds-page-scrollbar__thumb\{[^}]*width:8px/, '8px真实滚动滑块'],
  [/select:focus\{[^}]*border-color:#d1cfc5!important[^}]*box-shadow:none!important/, '选择器保持中性'],
  [/body\[data-et-page\] input\[readonly\]:focus,body\[data-et-page\] textarea\[readonly\]:focus\{[^}]*box-shadow:none!important/, '只读不冒充编辑焦点'],
  [/input\[type="checkbox"\]\{border-radius:4px!important/, '复选框4px'],
  [/\[data-kds-button\]\{[^}]*min-height:32px!important[^}]*font:500 13px\/20px/, '桌面按钮完整几何'],
  [/@media\(pointer:coarse\),\(max-width:480px\)\{[^}]*min-height:44px!important/, '44px触摸目标'],
  [/\[data-kds-button\]\{[^}]*border-radius:18px!important[^}]*background:transparent!important/, '用户指定所有操作默认中性弧边'],
  [/\[data-kds-button\]:disabled\{[^}]*cursor:not-allowed!important/, '禁用状态'],
  [/\.modal-overlay \.modal\{[^}]*max-height:calc\(100dvh - 48px\)!important[^}]*overflow-y:auto!important/, '所有弹层视口夹取与滚动'],
  [/\[data-kds-badge\][^{]*\{[^}]*border-radius:6px!important/, '6px标签统一几何'],
  [/\.et-usage-panel__form\{display:grid/, '用量卡独立表单布局'],
  [/\.dot-matrix-loader::before/, 'DotMatrix真实九点图形'],
  [/html\[data-kds-embedded\]/, '内嵌优选页不是主题盲区'],
  [/\.sidebar-filter input\[type="search"\]\{[^}]*height:34px!important[^}]*border-radius:8px!important/, '导航筛选34px/8px专项几何'],
  [/\.sidebar \.et-zero-rail-link\{[^}]*grid-template-columns:24px minmax\(0,1fr\) 16px!important[^}]*height:32px!important[^}]*margin:0 0 2px!important[^}]*font:500 13px\/20px/, '侧栏32px行、24px图标列、13px字，不是通用动作按钮'],
  [/\.sidebar-initial svg\{width:16px;height:16px/, '导航SVG16px'],
  [/body\.et-zero-sidebar-collapsed \.sidebar-nav\{[^}]*scrollbar-gutter:stable both-edges/, '折叠原生槽对称'],
  [/\.kds-page-loading\{[^}]*left:50%;top:50dvh;display:flex[^}]*width:20px;height:20px;line-height:0/, '整壳加载按全视口中心，无行内基线偏差'],
  [/html\.shift5-route-transition-pending \.et-zero-shell/, '整页刷新连同侧栏顶栏一起门控'],
];
for (const [pattern, message] of contracts) assert.match(css, pattern, message);
assert.doesNotMatch(css, /::(?:before|after)::(?:before|after)/, '非法重复伪元素会让加载器源码存在但实际不绘制');
for (const forbidden of ['#f5f4ed', '#c96442', '#d97757', 'Smiley Sans Body', '--et-terracotta']) {
  assert.ok(!css.includes(forbidden), 'retired paper/terracotta styling must not remain: ' + forbidden);
}
assert.ok(!/html\.dark-mode \.(active|active\s*,)/.test(css), 'theme must not recolor every global active state');
assert.match(injection, /id="edgetunnel-kreeper-co-theme"/, 'theme style locator must remain stable');
assert.match(injection, /brandText = 'KreepEdge'/, 'existing public brand presentation must remain');
assert.match(injection, /function ensureEtShell\(\)/, 'existing navigation shell restoration must remain');
assert.match(injection, /function rebuildEtRail\(\)/, 'existing section navigation must remain');
assert.match(injection, /fetch\('\/admin\/usage\.json', \{ credentials: 'same-origin', cache: 'no-store' \}\)/, 'Cloudflare usage panel must keep the authenticated usage endpoint');
assert.match(injection, /fetch\('\/admin\/cf-usage-config\.json', \{ credentials: 'same-origin', cache: 'no-store' \}\)/, 'usage configuration must remain masked on read');
assert.match(injection, /fetch\('\/admin\/cf\.json', \{ method: 'POST'/, 'usage configuration must keep the existing authenticated save endpoint');
assert.match(injection, /function patchEtOnlineOptimizeLibrary\(\)/, 'the existing online optimizer compatibility library must remain');
assert.match(injection, /https:\/\/raw\.githubusercontent\.com\/cmliu\/ACL4SSR\/main\/baipiao\.txt/, 'the reverse-proxy optimizer source must remain unchanged');
for (const forbiddenHook of ['saveProxy', 'confirmProxyAddress', 'confirmSelectProxy', 'markModified', 'saveSub', 'saveOptimizeResults']) {
  assert.doesNotMatch(injection, new RegExp(forbiddenHook), 'injection must not intercept upstream business handler: ' + forbiddenHook);
}
assert.doesNotMatch(injection, /\/admin\/oci-node\.json|\/oci-usage|OCI 节点|OCI 出站/, 'admin view must not add retired OCI paths or data');
for (const category of ['展示卡片', '展示信息模块', '数字展示', '普通按钮', '标准默认弧边按钮', '强调按钮', '填写框', '选择下拉菜单', '复制栏', '复选框', '单选框', '侧边栏', '顶栏', '页面滚动条', '加载反馈', '提示信息', '警告信息', '品牌标识']) {
  assert.ok(injection.includes(category + '：') || injection.includes(category + ' /') || injection.includes('/ ' + category), '分类责任注释缺失: ' + category);
}
assert.doesNotMatch(injection, /anthropic|lenis@|w-\[220px\]/, '旧主题类名、第三方滚轮接管和220px侧栏不得残留');
assert.match(injection, /function applyEtDesignSystem/, '动态内容必须统一分类');
assert.match(injection, /setupEtAuthentication/, '认证模板必须实际接入');
assert.match(injection, /template.innerHTML \+= '<style data-kds-embedded-style>'/, 'template片段主题必须不依赖已被HTML解析移除的head/body标签');
assert.match(injection, /role="scrollbar"/, '滚动位置可被键盘和辅助技术操作');
assert.match(injection, /pointercancel/, '拖动取消必须清理');
assert.doesNotMatch(css, /\[data-kds-button="(?:highlight|delete|text)"\]/, '未标注的动作不得恢复高亮弧边/删除/文字变体');
assert.doesNotMatch(css, /left:calc\(50%\s*\+/, '整页刷新禁止按侧栏偏移加载器');
assert.match(injection, /function filterEtRail\(\)/, '筛选不是仅有输入框的装饰');
assert.match(injection, /aria-current/, '当前锚点同时有可访问状态');
console.log(`Frontend injection contract tests passed: ${contracts.length} component contracts + classification and behavior guards`);
