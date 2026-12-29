import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const root=path.resolve(process.argv[2]||'dist');
const digest=v=>createHash('sha256').update(v).digest('hex');
async function walk(dir){const files=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())files.push(...await walk(p));else if(e.isFile())files.push(p)}return files;}
const entries=[];
for(const file of (await walk(root)).sort()){
 const rel=path.relative(root,file).split(path.sep).join('/');
 if(['sw.js','offline-manifest.json'].includes(rel)||rel.endsWith('.map'))continue;
 const data=await readFile(file);
 entries.push({url:'/'+rel,bytes:data.length,sha256:digest(data),shell:rel==='index.html'||rel==='offline.html'||rel==='manifest.webmanifest'||rel==='favicon.ico'||rel.startsWith('icons/')||/^assets\/[^/]+\.(js|css)$/.test(rel)});
}
const version=digest(JSON.stringify(entries)).slice(0,24);
const manifest={version,entries,packs:[{id:'current-build-shared',label:'Conteúdo compartilhado desta versão',bytes:entries.reduce((sum,e)=>sum+e.bytes,0),urls:entries.map(e=>e.url)}]};
const worker=await readFile(new URL('./offline-worker-template.js',import.meta.url),'utf8');
await writeFile(path.join(root,'offline-manifest.json'),JSON.stringify(manifest,null,2));
await writeFile(path.join(root,'sw.js'),`const MANIFEST=${JSON.stringify(manifest)};\n${worker}`);
console.log('AURORA_OFFLINE_MANIFEST',version,entries.length,manifest.packs[0].bytes);
