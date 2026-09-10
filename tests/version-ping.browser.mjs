import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const frontend = resolve(process.env.SUB2_FRONTEND);
const referenceRequire = createRequire(resolve(frontend, 'package.json'));
const browserRequire = createRequire(resolve(process.env.BROWSER_MODULE_ROOT, 'package.json'));
const { chromium } = browserRequire('playwright');
const postcss = referenceRequire('postcss');
const tailwind = referenceRequire('tailwindcss');
const config = (await import(pathToFileURL(resolve(frontend, 'tailwind.config.js')))).default;
const component = await readFile(resolve(frontend, 'src/components/common/VersionBadge.vue'), 'utf8');
const referenceStyle = await readFile(resolve(frontend, 'src/style.css'), 'utf8');
const indicator = component.match(/<span v-if="hasUpdate" class="relative flex h-2 w-2">[\s\S]*?<\/span>\s*<\/span>/)[0].replace(' v-if="hasUpdate"', '');
const referenceCss = (await postcss([tailwind({ ...config, content: [{ raw: component, extension: 'vue' }] })]).process(referenceStyle, { from: resolve(frontend, 'src/style.css') })).css;
const worker = process.env.WORKER_SOURCE_REF
  ? execFileSync('git', ['show', `${process.env.WORKER_SOURCE_REF}:_worker.js`], { encoding: 'utf8' })
  : await readFile(new URL('../_worker.js', import.meta.url), 'utf8');
const start = worker.indexOf('async function 注入前端页面');
const end = worker.indexOf('//////////////////////////////////////////////////////HTML伪装页面', start);
const context = { Response, Headers, Version: '2026-08-11 14:45:22' };
vm.runInNewContext(worker.slice(start, end) + '\nglobalThis.inject = 注入前端页面;', context);
const rendered = await (await context.inject(new Response('<html><head></head><body></body></html>', { headers: { 'Content-Type': 'text/html' } }), 'admin')).text();
const targetCss = rendered.match(/<style id="edgetunnel-kreeper-co-theme">([\s\S]*?)<\/style>/)[1];
const targetIndicator = indicator.replace('class="relative flex h-2 w-2"', 'class="relative flex h-2 w-2" data-testid="et-zero-version-update-indicator"');
const shell = content => `<div class="sidebar-brand"><div class="relative"><button>${content}</button></div></div>`;
const browser = await chromium.launch({ headless: true, channel: 'chrome' });
const report = [];
try {
  const reference = await browser.newPage();
  const target = await browser.newPage();
  for (const page of [reference, target]) await page.route('**/*', route => route.abort());
  await reference.setContent(`<style>${referenceCss}</style>${shell(indicator)}`);
  await target.setContent(`<style>${targetCss}</style><body data-et-page="admin">${shell(targetIndicator)}</body>`);
  const sample = async (page, time) => page.evaluate(time => {
    const outer = document.querySelector('.relative.flex.h-2.w-2');
    const ping = outer.firstElementChild;
    const animation = ping.getAnimations()[0];
    animation.pause();
    animation.currentTime = time;
    const measure = node => {
      const css = getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return { width: rect.width, height: rect.height, opacity: Number(css.opacity), color: css.backgroundColor, display: css.display, position: css.position };
    };
    return { outer: measure(outer), ping: measure(ping), dot: measure(outer.lastElementChild) };
  }, time);
  for (const width of [390, 1440]) {
    for (const page of [reference, target]) await page.setViewportSize({ width, height: 900 });
    for (const time of [0, 250, 500, 750, 999]) {
      const expected = await sample(reference, time);
      const actual = await sample(target, time);
      report.push({ width, time, expected, actual });
      assert.deepEqual(actual, expected, `Sub2API ping mismatch at ${width}px / ${time}ms`);
    }
  }
  await target.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await target.locator('.animate-ping').evaluate(node => getComputedStyle(node).animationName), 'none');
  console.log('PASS: Sub2API source CSS parity at 10 sampled frames; reduced motion disables ping.');
} finally {
  if (process.env.PING_REPORT) await writeFile(process.env.PING_REPORT, JSON.stringify(report, null, 2));
  await browser.close();
}
