// Optional offline art evidence from the same Canvas functions and real
// Aurora plan. Uses an already-installed local Canvas implementation, no
// browser, no game state, no new runtime dependency, no generated geography.
import {createRequire} from "node:module";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {resolve} from "node:path";
import {extendArrivalCourtyard,ARRIVAL_EXTENSION_LABELS} from "../src/arrival-court-plan.js";
import {ATLAS_ARRIVAL_LANDMARKS} from "../src/ui/atlas-landmarks.js";
import {atlasScale,atlasProjection,preferredAtlasTurn,atlasFocusView,paintAtlasOverview,atlasOverviewBounds,paintIllustratedAtlas} from "../src/ui/illustrated-atlas.js";
import {paintAtlasLabels,paintAtlasCompass,paintAtlasMarginSeal,paintAtlasPaper} from "../src/ui/atlas-cartography.js";
import {findGuidePath,paintGuidePath} from "../src/mission-guidance.js";
const require=createRequire(import.meta.url),{createCanvas}=require(process.env.AURORA_CANVAS_PATH??"@napi-rs/canvas");
const out=resolve(process.argv[2]??"/tmp/aurora-atlas-study");mkdirSync(out,{recursive:true});
const map=extendArrivalCourtyard(JSON.parse(readFileSync(new URL("../public/assets/courtyard_meta.json",import.meta.url),"utf8"))),b=map.bounds;
const labels=[["Portal da Academia",0,-10.8],["Mural",8.6,-.2],["Pátio central",0,9],...ARRIVAL_EXTENSION_LABELS];
const contains=(r,x,z,m)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
const blocked=(x,z)=>!map.walkable.some(r=>contains(r,x,z,.34))||map.obstacles.some(r=>contains(r,x,z,-.34));
function render(id,w,h,at,target,focused){
 const canvas=createCanvas(w*2,h*2),ctx=canvas.getContext("2d");ctx.scale(2,2);
 const turn=preferredAtlasTurn(b,w,h),frame=focused?atlasFocusView(b,w,h,at,target,turn):{zoom:1,pan:{x:0,y:0}};
 const {scale:s,project,area}=atlasProjection(b,w,h,frame.zoom,frame.pan,turn);
 paintAtlasPaper(ctx,w,h);paintIllustratedAtlas(ctx,map,area,s,w,h,{exterior:true,landmarks:ATLAS_ARRIVAL_LANDMARKS});
 if(target){const path=findGuidePath(at,target,b,blocked);if(path?.length>1){ctx.save();ctx.beginPath();path.forEach((v,i)=>{const p=project(v.x,v.z);if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);});ctx.strokeStyle="#785c30a6";ctx.lineWidth=3.7;ctx.stroke();ctx.restore();}paintGuidePath(ctx,path,project);const a=project(target.x,target.z);ctx.beginPath();ctx.arc(a.x,a.y,5.5,0,2*Math.PI);ctx.strokeStyle="#b87525";ctx.lineWidth=2.5;ctx.stroke();}
 const [x,y,rw,rh]=area(b),inset=atlasOverviewBounds(w,h,frame.zoom),seal=paintAtlasMarginSeal(ctx,w,h,{x,y,w:rw,h:rh},[inset].filter(Boolean)),pp=project(at.x,at.z);
 paintAtlasLabels(ctx,labels,project,w,h,s,frame.zoom,pp,[inset,seal].filter(Boolean));
 ctx.save();ctx.translate(pp.x,pp.y);ctx.rotate(turn*Math.PI/2);ctx.fillStyle="#167c7a";ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,2);ctx.lineTo(-5,5);ctx.lineTo(0,-7);ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle="#fff5d6";ctx.stroke();ctx.restore();
 paintAtlasOverview(ctx,map,w,h,frame.zoom,frame.pan,turn);paintAtlasCompass(ctx,w,turn);
 writeFileSync(resolve(out,id+".png"),canvas.toBuffer("image/png"));
}
render("paisagem-patio-foco",565,168,{x:0,z:.2},map.anchors.portal,true);
render("paisagem-pavilhoes-foco",565,168,{x:0,z:27.1},null,true);
render("paisagem-setor-inteiro",565,168,{x:0,z:.2},map.anchors.portal,false);
render("retrato-setor-inteiro",340,320,{x:0,z:.2},map.anchors.portal,false);
console.log("LOCAL_CANVAS_ART_STUDY_ONLY_NOT_GAMEPLAY",out);
