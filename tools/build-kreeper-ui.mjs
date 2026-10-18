// 侧边栏 / 选择下拉菜单：构建独立表现包，嵌入注入函数；不改Worker业务区或增加远端脚本依赖。
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
const root=new URL('../',import.meta.url);
const dir=new URL('frontend/kreeper/',root);
const files=(await readdir(dir)).filter(file=>/\.(tsx?|css|json)$/.test(file)&&file!=='bundle.json').sort();
const hash=createHash('sha256');
for(const file of files){hash.update(file);hash.update(await readFile(new URL(file,dir)));}
hash.update(await readFile(new URL('frontend/package.json',root)));
hash.update(await readFile(new URL(import.meta.url)));
const sourceHash=hash.digest('hex');
const workerURL=new URL('_worker.js',root),worker=await readFile(workerURL,'utf8');
const markerStart='\t// KDS_COMPONENT_BUNDLE_START',markerEnd='\t// KDS_COMPONENT_BUNDLE_END';
if(process.argv.includes('--check')){
 const manifest=JSON.parse(await readFile(new URL('bundle.json',dir),'utf8'));
 if(manifest.sourceHash!==sourceHash)throw new Error('Kreeper UI source changed; run npm run ui:build');
 const segment=worker.slice(worker.indexOf(markerStart),worker.indexOf(markerEnd));
 if(createHash('sha256').update(segment).digest('hex')!==manifest.injectionHash)throw new Error('Embedded Kreeper UI bundle does not match source manifest');
 console.log('Kreeper presentation source and embedded bundle hashes match');
}else{
 const moduleRoot=process.env.KREEPER_BUILD_MODULES?resolve(process.env.KREEPER_BUILD_MODULES):new URL('frontend/node_modules/',root).pathname;
 const require=createRequire(resolve(moduleRoot,'_kreeper-build.cjs'));
 for(const [name,version]of Object.entries({'react':'19.2.0','react-dom':'19.2.0','framer-motion':'14.3.0','motion-dom':'14.3.0','motion-utils':'14.1.1','scheduler':'0.27.0','esbuild':'0.25.12'}))if(JSON.parse(await readFile(resolve(moduleRoot,name,'package.json'),'utf8')).version!==version)throw new Error(name+' version must be '+version);
 const {build}=require('esbuild');
 const result=await build({entryPoints:[new URL('index.ts',dir).pathname],bundle:true,write:false,metafile:true,format:'iife',platform:'browser',target:'es2022',minify:true,jsx:'automatic',legalComments:'inline',nodePaths:[moduleRoot],define:{'process.env.NODE_ENV':'"production"'}});
 const packageDirs=new Set(Object.keys(result.metafile.inputs).filter(path=>path.includes('/node_modules/')).map(path=>{const full=resolve(path),index=full.lastIndexOf('/node_modules/')+14,parts=full.slice(index).split('/');return full.slice(0,index)+parts.slice(0,parts[0].startsWith('@')?2:1).join('/')}));
 const notices=[];
 for(const directory of [...packageDirs].sort()){
  const info=JSON.parse(await readFile(resolve(directory,'package.json'),'utf8'));
  let license;
  for(const name of ['LICENSE','LICENSE.md','LICENSE.txt']){try{license=await readFile(resolve(directory,name),'utf8');break}catch{}}
  if(!license)throw new Error('Missing bundled license: '+info.name);
  notices.push(info.name+' '+info.version+'\n'+license);
 }
 const js=('/*! Bundled runtime notices\n'+notices.join('\n\n').replace(/\*\//g,'* /')+'\n*/\n'+result.outputFiles[0].text).replace(/<\/script/gi,'<\\/script');
 const css=(await readFile(new URL('sidebar-motion.css',dir),'utf8'))+'\n'+await readFile(new URL('style.css',dir),'utf8');
 const segment=markerStart+'\n\tconst 前端组件脚本 = '+JSON.stringify(js)+';\n\tconst 前端组件样式 = '+JSON.stringify(css)+';\n';
 const start=worker.indexOf(markerStart),end=worker.indexOf(markerEnd);
 if(start<0||end<0)throw new Error('KDS bundle injection markers missing');
 await writeFile(workerURL,worker.slice(0,start)+segment+worker.slice(end));
 await writeFile(new URL('bundle.json',dir),JSON.stringify({sourceHash,injectionHash:createHash('sha256').update(segment).digest('hex'),bytes:Buffer.byteLength(js),versions:{react:'19.2.0','react-dom':'19.2.0',framerMotion:'14.3.0'}},null,2)+'\n');
 console.log('Embedded Kreeper UI: '+Buffer.byteLength(js)+' bytes');
}
