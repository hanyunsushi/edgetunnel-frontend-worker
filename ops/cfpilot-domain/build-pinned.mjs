import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// The caller supplies a patched CFPilot v0.70.0 checkout with dependencies
// installed and the Worker panel generated. Do not package any credentials.
const [checkout, output] = process.argv.slice(2);
if (!checkout || !output) throw new Error('Usage: node build-pinned.mjs <patched-checkout> <output-directory>');
const root = resolve(checkout);
const out = resolve(output);
const core = join(root, 'packages/worker-core');
const { version } = JSON.parse(readFileSync(join(core, 'package.json'), 'utf8'));
if (version !== '0.70.0') throw new Error('This patch is pinned to CFPilot v0.70.0');
const { TXT_LIST_SENTINEL } = await import(pathToFileURL(join(core, 'scripts/sentinel.mjs')).href);
const { build } = createRequire(join(root, 'package.json'))('esbuild');
const router = join(dirname(fileURLToPath(import.meta.url)), 'router.mjs');
const options = {
  bundle: true, format: 'esm', platform: 'neutral', target: 'es2022',
  minify: true, legalComments: 'none', external: ['cloudflare:sockets'],
  define: {
    'process.env.NODE_ENV': '"production"',
    __CFP_BUILD__: '"cfpilot-ph-build"',
    __CFP_PKG_VERSION__: JSON.stringify(version),
    __CFP_SENTINEL__: JSON.stringify(TXT_LIST_SENTINEL),
  },
};

const data = await build({
  ...options, write: false,
  stdin: {
    contents: `import data from ${JSON.stringify(join(core, 'src/entry-data.ts'))};
import { cfpilotDomain } from ${JSON.stringify(router)};
export default cfpilotDomain(data);`,
    resolveDir: root,
  },
});
const control = await build({ ...options, write: false, entryPoints: [join(core, 'src/entry-control.ts')] });
const release = createHash('sha256')
  .update(data.outputFiles[0].contents).update(control.outputFiles[0].contents)
  .digest('hex').slice(0, 12);
const buildId = `local-ph-${release}`;
for (const [plane, bundle] of [['data', data], ['control', control]]) {
  const destination = join(out, plane);
  mkdirSync(destination, { recursive: true });
  writeFileSync(join(destination, '_worker.js'), bundle.outputFiles[0].text.replaceAll('cfpilot-ph-build', buildId));
}
console.log(buildId);
