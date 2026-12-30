import {build} from "esbuild";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
const out=process.env.AURORA_CAPTURE_DIR;await mkdir(out,{recursive:true});
const {outputFiles}=await build({entryPoints:["scripts/scales-review.js"],bundle:true,format:"esm",write:false,minify:true,define:{STUDENT:JSON.stringify((await readFile("public/assets/aurora_protagonist_rig.glb")).toString("base64"))}});
const html=out+"/Escalas.html";
await writeFile(html,`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>Academia Aurora · Estudos de arquitetura</title><style>body{margin:0;background:#0d1921;color:#fee1af;font:16px system-ui}canvas{width:100%;display:block;touch-action:none}header{padding:12px;display:flex;align-items:center;justify-content:space-evenly;gap:10px;flex-wrap:wrap}select,button{color:white;background:#244455;border:1px solid #c6a96d;padding:9px;border-radius:8px}</style><header>ACADEMIA AURORA · ESTUDO 3D<select aria-label="Ambiente"></select><button>Alternar câmera</button>Arraste para girar · Fora da campanha</header><canvas width="1920" height="1080"></canvas><script type="module">${outputFiles[0].text.replaceAll("</script","<\\/script")}</script></html>`);
const b=await chromium.launch({executablePath:process.env.AURORA_CHROMIUM_PATH,args:["--no-sandbox","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try{
 const page=await b.newPage({viewport:{width:1920,height:1080}});
 page.on("pageerror",e=>console.error(e.message));
 await page.setContent(await readFile(html,"utf8"),{timeout:120000});await page.waitForFunction(()=>!!window.inspectScale,null,{timeout:90000});
 for(const year of [1,8,7,2,3,4,5,6])for(const near of [false,true]){
   const {png,...metrics}=await page.evaluate(a=>window.inspectScale(...a),[year,near]);
   assert(metrics.w===1920&&metrics.h===1080&&metrics.lights===3);
   await writeFile(out+"/"+year+"-"+(near?"near":"classic")+".png",Buffer.from(png.split(",")[1],"base64"));
   console.log(year,near,metrics);
 }
}finally{await b.close();}
