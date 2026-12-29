import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root=await mkdtemp(join(tmpdir(),'aurora-pwa-'));
try{
 await mkdir(join(root,'assets'));await writeFile(join(root,'index.html'),'Aurora');await writeFile(join(root,'offline.html'),'Offline');await writeFile(join(root,'assets','game-A.js'),'console.log(1)');await writeFile(join(root,'assets','room.glb'),Buffer.from([1,2,3]));
 const generate=()=>execFileSync(process.execPath,['scripts/build-offline-manifest.mjs',root],{encoding:'utf8'});
 generate();const first=JSON.parse(await readFile(join(root,'offline-manifest.json'),'utf8'));
 assert.equal(first.entries.length,4);assert.equal(first.packs[0].bytes,first.entries.reduce((n,e)=>n+e.bytes,0));
 assert.equal(first.entries.find(e=>e.url.endsWith('.glb')).shell,false);assert.equal(first.entries.find(e=>e.url.endsWith('.js')).shell,true);
 for(const e of first.entries){const b=await readFile(join(root,e.url.slice(1)));assert.equal(e.sha256,createHash('sha256').update(b).digest('hex'));assert.equal(e.bytes,b.length);}
 generate();assert.equal(JSON.parse(await readFile(join(root,'offline-manifest.json'),'utf8')).version,first.version);
 await writeFile(join(root,'assets','room.glb'),Buffer.from([1,2,4]));generate();assert.notEqual(JSON.parse(await readFile(join(root,'offline-manifest.json'),'utf8')).version,first.version);
 execFileSync(process.execPath,['--check',join(root,'sw.js')]);
 const worker=await readFile(join(root,'sw.js'),'utf8');assert(!worker.includes('skipWaiting('));assert(worker.includes('crypto.subtle.digest'));assert(worker.includes("req.method==='HEAD'"));assert(worker.includes("headers.set('content-length',String(entry.bytes))"));assert(worker.includes('CACHE'));assert(!worker.includes('localStorage.clear'));assert(worker.includes('active.cancelled'));
 const manifest=JSON.parse(await readFile('public/manifest.webmanifest','utf8'));assert.equal(manifest.id,'/');assert.equal(manifest.display,'standalone');for(const icon of manifest.icons){const b=await readFile('public'+icon.src);const [w,h]=icon.sizes.split('x').map(Number);assert.equal(b.readUInt32BE(16),w);assert.equal(b.readUInt32BE(20),h);}
 console.log('LOTE8_PWA_MANIFEST_INTEGRITY_PASS',first.entries.length,first.packs[0].bytes);
}finally{await rm(root,{recursive:true,force:true});}
