import assert from "node:assert/strict";
import {ATLAS_ARRIVAL_LANDMARKS} from "./src/ui/atlas-landmarks.js";
import {ARRIVAL_PAVILIONS} from "./src/arrival-court-plan.js";
import {ATLAS_MAX_ZOOM,atlasScale,atlasProjection,preferredAtlasTurn,atlasFocusView,obstacleKind,paintIllustratedAtlas,paintAtlasOverview,atlasOverviewBounds} from "./src/ui/illustrated-atlas.js";
const b={minX:-18,maxX:18,minZ:-40,maxZ:60},w=530,h=170,at={x:5,z:35},fit=atlasScale(b,w,h),f=atlasFocusView(b,w,h,at);
assert(f.zoom>1&&f.zoom<=ATLAS_MAX_ZOOM);const s=atlasScale(b,w,h,f.zoom);
assert(Math.abs(w/2+((b.minX+b.maxX)/2-at.x)*s+f.pan.x-w/2)<1e-9);
assert(Math.abs(h/2+(at.z-(b.minZ+b.maxZ)/2)*s+f.pan.y-h/2)<1e-9);
assert.equal(atlasScale(b,w,h,1),fit);
assert.equal(preferredAtlasTurn(b,530,170),1);assert.equal(preferredAtlasTurn(b,300,620),0);
const rot=atlasProjection(b,w,h,2,{x:12,y:-9},1);
for(const q of [at,{x:b.minX,z:b.maxZ},{x:b.maxX,z:b.minZ}]){const p=rot.project(q.x,q.z),back=rot.inverse(p.x,p.y);assert(Math.abs(back.x-q.x)<1e-9);assert(Math.abs(back.z-q.z)<1e-9);}
const rr=rot.area({minX:-3,maxX:4,minZ:2,maxZ:12});assert(Math.abs(rr[2]/rot.scale-10)<1e-9);assert(Math.abs(rr[3]/rot.scale-7)<1e-9);
const center=rot.inverse(w/2,h/2),unt=atlasProjection(b,w,h,2,{x:0,y:0},0),centered=atlasProjection(b,w,h,2,unt.panFor(center),0).project(center.x,center.z);assert(Math.abs(centered.x-w/2)<1e-9&&Math.abs(centered.y-h/2)<1e-9);

const target={x:at.x-2,z:at.z-10},focused=atlasFocusView(b,w,h,at,target),fs=atlasScale(b,w,h,focused.zoom);
for(const p of [at,target]){const x=w/2+((b.minX+b.maxX)/2-p.x)*fs+focused.pan.x,y=h/2+(p.z-(b.minZ+b.maxZ)/2)*fs+focused.pan.y;assert(x>0&&x<w&&y>0&&y<h);}
const pavilions=ATLAS_ARRIVAL_LANDMARKS.filter(m=>m.kind==="pavilion");assert.equal(pavilions.length,ARRIVAL_PAVILIONS.length);for(const pavilion of ARRIVAL_PAVILIONS){const m=pavilions.find(r=>r.id==="pavilion-"+pavilion.id);assert.equal((m.minX+m.maxX)/2,pavilion.x);assert.equal((m.minZ+m.maxZ)/2,pavilion.z);}
assert(ATLAS_ARRIVAL_LANDMARKS.filter(m=>m.kind==="paver").length>100);assert.equal(ATLAS_ARRIVAL_LANDMARKS.find(m=>m.kind==="terrace").maxX,4.5);
assert.equal(atlasOverviewBounds(w,h,1),null);assert(atlasOverviewBounds(w,h,f.zoom));
assert.equal(obstacleKind("árvore-4"),"plant");assert.equal(obstacleKind("escadaria-leste"),"stairs");assert.equal(obstacleKind("academy"),"building");assert.equal(obstacleKind("estante-1"),"furniture");assert.equal(obstacleKind("unlabelled"),"solid");
const ops=[],noop=()=>{},ctx={save:noop,restore:noop,beginPath:noop,rect(...r){ops.push(["clip",...r])},clip:noop,fillRect(...r){ops.push(["fill",...r])},strokeRect(...r){ops.push(["outline",...r])},stroke:noop,fill:noop,arc:noop,moveTo:noop,lineTo:noop,fillText:noop};
const map={bounds:b,walkable:[{minX:-12,maxX:12,minZ:-20,maxZ:20}],waterAreas:[{minX:2,maxX:4,minZ:2,maxZ:6}],obstacles:[{id:"tree",minX:2,maxX:4,minZ:8,maxZ:10},{id:"academy",minX:-7,maxX:7,minZ:-26,maxZ:-20}],rooms:[{id:"locked-room",locked:true,minX:-7,maxX:7,minZ:-26,maxZ:-20}]};
const original=structuredClone(map),area=r=>[w/2+((b.minX+b.maxX)/2-r.maxX)*s+f.pan.x,h/2+(r.minZ-(b.minZ+b.maxZ)/2)*s+f.pan.y,(r.maxX-r.minX)*s,(r.maxZ-r.minZ)*s];
paintIllustratedAtlas(ctx,map,area,s,w,h,{exterior:true,rooms:map.rooms});assert.deepEqual(map,original);assert(ops.some(x=>x[0]==="clip"),"motifs clipped to plan bounds");assert(ops.every(row=>row.slice(1).every(Number.isFinite)));
const overview=paintAtlasOverview(ctx,map,w,h,f.zoom,f.pan);assert.deepEqual(overview,atlasOverviewBounds(w,h,f.zoom));assert.deepEqual(map,original);
console.log("ILLUSTRATED_ATLAS_EXACT_PROJECTION_FOCUS_CLIPPED_MOTIFS_OVERVIEW_LOCKED_ROOM_PRESERVATION_PASS");
