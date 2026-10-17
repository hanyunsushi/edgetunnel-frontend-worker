// 可选独立浏览器回归；不再要求Sub2API/Tailwind，也不把旧amber色当成KDS合同。
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
if (!process.env.BROWSER_MODULE_ROOT) throw new Error('Set BROWSER_MODULE_ROOT to an existing Playwright installation');
const { chromium } = createRequire(resolve(process.env.BROWSER_MODULE_ROOT, 'package.json'))('playwright');
const source = await readFile(new URL('../_worker.js', import.meta.url), 'utf8');
const context = { Response, Headers, Version: '2026-08-11' };
vm.runInNewContext(source.slice(source.indexOf('async function 注入前端页面'), source.indexOf('//////////////////////////////////////////////////////HTML伪装页面')) + ';globalThis.inject=注入前端页面', context);
const html = await (await context.inject(new Response('<html><head></head><body></body></html>', { headers: { 'Content-Type': 'text/html' } }))).text();
const css = html.match(/<style id="edgetunnel-kreeper-co-theme">([\s\S]*?)<\/style>/)[1];
const browser = await chromium.launch({ headless: true });
const report = [];
try {
  const page = await browser.newPage();
  await page.route('**/*', route => route.abort());
  await page.setContent(`<style>${css}</style><span data-testid="et-zero-version-update-indicator"><span></span><span></span></span>`);
  for (const width of [1440, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const time of [0, 250, 500, 750, 999]) {
      const frame = await page.locator('[data-testid="et-zero-version-update-indicator"]').evaluate((root, time) => {
        const ping = root.firstElementChild, dot = root.lastElementChild;
        const animation = ping.getAnimations()[0]; animation.pause(); animation.currentTime = time;
        return { rootWidth: root.getBoundingClientRect().width, dotWidth: dot.getBoundingClientRect().width, pingWidth: ping.getBoundingClientRect().width, opacity: Number(getComputedStyle(ping).opacity), color: getComputedStyle(dot).backgroundColor };
      }, time);
      assert.equal(frame.rootWidth, 8); assert.equal(frame.dotWidth, 8);
      assert.equal(frame.color, 'rgb(255, 149, 0)');
      assert.ok(frame.pingWidth >= 8 && frame.pingWidth <= 16);
      if (time >= 750) assert.equal(frame.opacity, 0);
      report.push({ width, time, ...frame });
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('[data-testid="et-zero-version-update-indicator"]>span:first-child').evaluate(x => getComputedStyle(x).animationName), 'none');
  console.log('KDS version indicator geometry, semantic color, fade and reduced-motion checks passed');
} finally {
  if (process.env.PING_REPORT) await writeFile(process.env.PING_REPORT, JSON.stringify(report, null, 2));
  await browser.close();
}
