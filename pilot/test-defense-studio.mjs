import {chromium} from 'playwright';
import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out=process.env.AURORA_CAPTURE_DIR;
await mkdir(out,{recursive:true});
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import {Engine,Scene,ArcRotateCamera,Vector3,HemisphericLight,DirectionalLight,Color4} from "@babylonjs/core";
import {createDefenseCast} from "./src/defense-cast.js";
import {defenseFeedback} from "./src/defense-feedback.js";
const scene=new Scene(new Engine(document.querySelector("canvas"),true,{preserveDrawingBuffer:true}));
scene.clearColor=new Color4(.055,.09,.15,1);
const camera=new ArcRotateCamera("studio",Math.PI*.5,1.47,5.65,Vector3.Zero(),scene);
camera.fov=.62;
new HemisphericLight("sky",new Vector3(0,1,1),scene).intensity=.94;
new DirectionalLight("rim",new Vector3(-1,-1,-1),scene).intensity=.65;
const items=["book","instrument","armor","winged"].map(kind=>({kind,cast:createDefenseCast(scene,null)}));
const ui=defenseFeedback(scene,null,document.body);
window.draw=i=>{
 const phase=["idle","flight","telegraph","charge","impact","stunned","neutralized"][Math.floor(i/8)];
 items.forEach(({kind,cast},j)=>cast.draw({kind,position:new Vector3([2.37,1.06,-.36,-2.04][j],0,0),seconds:i/12,yaw:.21*Math.sin(i/8),progress:i%8/7,phase}));
 scene.render();
 return document.querySelector("canvas").toDataURL();
};
window.probe=()=>{
 for(const phase of ["telegraph","flight","miss","block","evade","impact"]){
   ui.draw({visible:true,phase,life:{value:80,max:100},resistance:{value:2,max:4},start:Vector3.Zero(),end:Vector3.Up(),progress:1});
   if(document.querySelectorAll("progress").length!==2)throw Error("HUD");
   if(phase==="flight"&&scene.getMeshByName("Trajeto").position.y!==1)throw Error("Endpoint");
   if(phase==="miss"&&scene.getMeshByName("Contato").isEnabled())throw Error("False contact");
 }
 ui.hide();if(document.querySelector("aside"))throw Error("HUD leak");ui.dispose();
};
`},bundle:true,write:false,minify:true});
const browser=await chromium.launch({executablePath:process.env.AURORA_CHROMIUM,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 await page.setContent('<canvas width="1280" height="720"></canvas>');
 await page.addScriptTag({content:outputFiles[0].text});
 await page.evaluate(()=>window.probe());
 for(let i=0;i<56;i++){
   const data=await page.evaluate(n=>window.draw(n),i);
   assert(data.startsWith("data:image/png"));
   await writeFile(out+"/stage"+i+".png",Buffer.from(data.split(",")[1],"base64"));
 }
 console.log("STUDIO_ONLY_CAST_HUD_ENDPOINT_PASS");
}finally{await browser.close();}
