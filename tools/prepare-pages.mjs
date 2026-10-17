// 品牌标识 / 数字展示：生产包必须同时携带Worker和自托管字体，禁止直接上传整个仓库。
import { cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const directory = await mkdtemp(join(tmpdir(), 'edgetunnel-pages-'));
await cp(resolve(root, '_worker.js'), join(directory, '_worker.js'));
await cp(resolve(root, 'public'), directory, { recursive: true });
// Pages advanced模式静态资源必须也经过Worker白名单，不能让路由排除规则绕过认证。
await writeFile(join(directory, '_routes.json'), JSON.stringify({ version: 1, include: ['/*'], exclude: [] }, null, 2));
for (const file of ['inter.ttf', 'courier-prime.ttf', 'courier-prime-bold.ttf']) {
  const bytes = await readFile(join(directory, '__kreeper-fonts', file));
  if (bytes.readUInt32BE(0) !== 0x00010000) throw new Error(`Invalid TrueType font: ${file}`);
}
console.log(directory);
