// Original field-cartography artwork, purely derived from supplied map bounds.
// No navigable geometry is added or altered. All motifs are clipped to the
// authoritative walkable/obstacle/room rectangles.
export const ATLAS_MAX_ZOOM=6;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const atlasRectValid=r=>r&&[r.minX,r.maxX,r.minZ,r.maxZ].every(Number.isFinite)&&r.minX<r.maxX&&r.minZ<r.maxZ;
export function atlasScale(bounds,w,h,zoom=1,turn=0){
 const pad=Math.min(24,Math.max(8,Math.min(w,h)*.075)),dx=bounds.maxX-bounds.minX,dz=bounds.maxZ-bounds.minZ;
 return Math.max(.001,Math.min((w-2*pad)/(turn?dz:dx),(h-2*pad)/(turn?dx:dz)))*zoom;
}
// Screen-space quarter-turn of the complete cartographic view. The
// transform and its inverse are shared by geometry, routes, markers,
// viewport overview and anchor placement; no separate distorted axes.
export function atlasProjection(bounds,w,h,zoom=1,pan={x:0,y:0},turn=0){
 const scale=atlasScale(bounds,w,h,zoom,turn),cx=(bounds.minX+bounds.maxX)/2,cz=(bounds.minZ+bounds.maxZ)/2;
 const offset=(x,z)=>turn?{x:-(z-cz),y:cx-x}:{x:cx-x,y:z-cz};
 const project=(x,z)=>{const p=offset(x,z);return {x:w/2+p.x*scale+pan.x,y:h/2+p.y*scale+pan.y};};
 const inverse=(x,y)=>{const u=(x-w/2-pan.x)/scale,v=(y-h/2-pan.y)/scale;return turn?{x:cx-v,z:cz-u}:{x:cx-u,z:cz+v};};
 const area=r=>{const a=project(r.minX,r.minZ),b=project(r.maxX,r.maxZ);return [Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(a.x-b.x),Math.abs(a.y-b.y)];};
 const panFor=point=>{const p=offset(point.x,point.z);return {x:-p.x*scale,y:-p.y*scale};};
 return {scale,project,inverse,area,panFor};
}
export function atlasFocusView(bounds,w,h,point,destination=null,turn=0){
 if(!atlasRectValid(bounds)||!point||!Number.isFinite(point.x)||!Number.isFinite(point.z))return {zoom:1,pan:{x:0,y:0}};
 const dx=bounds.maxX-bounds.minX,dz=bounds.maxZ-bounds.minZ,base=atlasScale(bounds,w,h,1,turn);
 let target=Math.min(w*.78/((turn?dz:dx)*.58),h*.90/((turn?dx:dz)*.19)),focus=point;
 if(destination&&Number.isFinite(destination.x)&&Number.isFinite(destination.z)){
  const mx=Math.abs(destination.x-point.x),mz=Math.abs(destination.z-point.z);
  if(Math.hypot(mx,mz)<Math.min(21,Math.max(dx,dz)*.35)){
   focus={x:(point.x+destination.x)/2,z:(point.z+destination.z)/2};
   target=Math.min(target,w*.80/Math.max(3,(turn?mz:mx)+5),h*.76/Math.max(3,(turn?mx:mz)+4));
  }
 }
 const zoom=clamp(target/base,1,ATLAS_MAX_ZOOM);
 return {zoom,pan:atlasProjection(bounds,w,h,zoom,{x:0,y:0},turn).panFor(focus)};
}
export function preferredAtlasTurn(bounds,w,h){
 return w>h*1.6&&(bounds.maxZ-bounds.minZ)>(bounds.maxX-bounds.minX)*1.3?1:0;
}
const hash=s=>{let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;};
function rectClip(ctx,rect,paint){
 const [x,y,w,h]=rect;if(w<.5||h<.5)return;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();paint(x,y,w,h);ctx.restore();
}
function visible(rect,w,h){const [x,y,rw,rh]=rect;return rw>0&&rh>0&&x<w&&y<h&&x+rw>0&&y+rh>0;}
function paved(ctx,r,scale,exterior,width,height){
 if(!visible(r,width,height))return;
 rectClip(ctx,r,(x,y,w,h)=>{
  ctx.fillStyle=exterior?"#82917a":"#bca681";ctx.fillRect(x,y,w,h);
  const tile=clamp(scale*1.72,7,19),step=tile*.79,startX=x+Math.max(0,Math.floor((-x)/tile))*tile,startY=y+Math.max(0,Math.floor((-y)/step))*step;
  for(let yy=startY,row=0;yy<Math.min(y+h,height);yy+=step,row++){
   for(let xx=startX-(row%2)*tile*.5;xx<Math.min(x+w,width);xx+=tile){
    const seed=hash(Math.round((xx-x)/tile)+":"+Math.round((yy-y)/step)),tone=seed%4;
    const a=1+(seed%3)*.2,b=1+((seed>>>5)%3)*.24,c=1+((seed>>>7)%3)*.2,d=1+((seed>>>9)%3)*.24;
    // Hand-cut stone silhouettes, rather than a perfect graph-paper grid.
    ctx.fillStyle=(exterior?["#b6b79d","#a3ad95","#c8c5aa","#9fa98f"]:["#c9b68f","#ddc9a3","#b8a581","#d4bd94"])[tone];
    const X=xx+a,Y=yy+b,W=tile-a-c,H=step-b-d;if(W<2||H<2)continue;
    ctx.beginPath();ctx.moveTo(X+W*.20,Y);ctx.lineTo(X+W*.78,Y+.35);ctx.lineTo(X+W,Y+H*.32);ctx.lineTo(X+W*.93,Y+H*.80);ctx.lineTo(X+W*.72,Y+H);ctx.lineTo(X+W*.19,Y+H-.15);ctx.lineTo(X,Y+H*.64);ctx.lineTo(X+.15,Y+H*.24);ctx.lineTo(X+W*.20,Y);ctx.fill();
    ctx.strokeStyle="#53654f55";ctx.lineWidth=.6;ctx.stroke();
    ctx.strokeStyle="#ece0ba75";ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(X+W*.23,Y+.7);ctx.lineTo(X+W*.72,Y+.85);ctx.stroke();
   }
  }
  ctx.strokeStyle="#6d735844";ctx.lineWidth=1.1;ctx.strokeRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));
 });ctx.strokeStyle="#665e48a0";ctx.lineWidth=1.1;ctx.strokeRect(...r);
}
function paintSurveyedGround(ctx,map,area,w,h,scale){
 const box=area(map.bounds);if(!visible(box,w,h))return;
 rectClip(ctx,box,(x,y,rw,rh)=>{
  // The outer inset is the surveyed terrain boundary, not another walkable
  // region. Brush flecks read as watercolor paper, never as fictitious trees.
  ctx.fillStyle="#78917a54";ctx.fillRect(x,y,rw,rh);
  const size=clamp(scale*1.5,6,15),startX=x+Math.max(0,Math.floor(-x/size))*size,startY=y+Math.max(0,Math.floor(-y/size))*size;
  for(let yy=startY;yy<Math.min(y+rh,h);yy+=size)for(let xx=startX;xx<Math.min(x+rw,w);xx+=size){
   const n=hash(Math.round((xx-x)/size)+":"+Math.round((yy-y)/size));
   ctx.fillStyle=n%2?"#6c8a6b18":"#d0cd9a25";ctx.beginPath();ctx.arc(xx+(n%6)*.3,yy+((n>>>6)%5)*.4,size*.68,0,Math.PI*2);ctx.fill();
  }
 });
}
export function obstacleKind(id=""){
 const name=String(id).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 if(/tree|arvore|bush|flower|planter|plant|hedge|veget|fern|folhag|arbusto|jardim|garden|canteiro/.test(name))return "plant";
 if(/stair|step|escada|degrau/.test(name))return "stairs";
 if(/wall|muralha|parede|column|pillar|coluna|pilar|parapet|fence|rail/.test(name))return "wall";
 if(/academy|castel|building|roof|tower|torre|facade|fachada|estufa|greenhouse|ala-/.test(name))return "building";
 if(/lantern|lamp|lanterna|lumin|torch|tocha/.test(name))return "lantern";
 if(/bench|table|mesa|banco|cart|shelf|estante|chair|cadeira|desk|bancada/.test(name))return "furniture";
 return "solid";
}
function paintObstacle(ctx,r,kind,scale,width,height){
 if(!visible(r,width,height))return;
 rectClip(ctx,r,(x,y,w,h)=>{
  const edge=Math.min(w,h);ctx.fillStyle=kind==="plant"?"#627f69":kind==="building"?"#667c78":kind==="wall"?"#786d58":kind==="furniture"?"#8e674d":kind==="stairs"?"#b5a17d":kind==="lantern"?"#c39a5e":"#8c7a60";ctx.fillRect(x,y,w,h);
  if(edge<3)return;
  if(kind==="plant"){
   const radius=Math.min(w,h)*.44;
   const swatches=["#365d50","#507b59","#76946c","#a1ae7c"];
   for(const [i,[dx,dy,rs]] of [[.11,.09,.64],[-.19,.06,.65],[.02,-.18,.73],[.18,-.10,.47],[-.02,.20,.46]].entries()){
    ctx.fillStyle=swatches[i%swatches.length];ctx.beginPath();ctx.arc(x+w*(.5+dx),y+h*(.5+dy),radius*rs,0,Math.PI*2);ctx.fill();
   }
   ctx.strokeStyle="#244d4666";ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x+w*.5,y+h*.18);ctx.lineTo(x+w*.47,y+h*.83);ctx.stroke();
  }else if(kind==="building"){
   // Engraved roof wash and central ridge remain in the actual footprint.
   ctx.fillStyle="#536c6b";ctx.fillRect(x+1,y+1,w-2,h-2);
   ctx.fillStyle="#8fa39a";ctx.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h*.26));
   const longX=w>=h,step=clamp(scale*.9,4,11);
   ctx.strokeStyle="#c5c5aa88";ctx.lineWidth=.7;
   for(let d=step/2;d<(longX?w:h);d+=step){ctx.beginPath();ctx.moveTo(longX?x+d:x,longX?y:y+d);ctx.lineTo(longX?x+d:x+w,longX?y+h:y+d);ctx.stroke();}
   ctx.strokeStyle="#b0a07d";ctx.lineWidth=1.35;ctx.beginPath();ctx.moveTo(longX?x+1:x+w/2,longX?y+h/2:y+1);ctx.lineTo(longX?x+w-1:x+w/2,longX?y+h/2:y+h-1);ctx.stroke();
   ctx.strokeStyle="#273f3e";ctx.lineWidth=1;ctx.strokeRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));
  }else if(kind==="stairs"||kind==="wall"){
   ctx.strokeStyle="#c5b590";ctx.lineWidth=.8;const step=clamp(scale*.8,3,9);
   const longX=w>=h;for(let d=0;d<(longX?w:h);d+=step){ctx.beginPath();ctx.moveTo(longX?x+d:x,longX?y:y+d);ctx.lineTo(longX?x+d:x+w,longX?y+h:y+d);ctx.stroke();}
   ctx.strokeStyle="#514b3c88";ctx.strokeRect(x+.6,y+.6,Math.max(0,w-1.2),Math.max(0,h-1.2));
  }else if(kind==="lantern"){
   ctx.fillStyle="#ffe2a5";ctx.beginPath();ctx.arc(x+w*.5,y+h*.5,edge*.35,0,2*Math.PI);ctx.fill();
   ctx.strokeStyle="#7c603c";ctx.lineWidth=.7;ctx.stroke();
  }else if(kind==="furniture"){
   ctx.fillStyle="#c7a77e";ctx.fillRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h*.39));ctx.strokeStyle="#5e4d3b";ctx.lineWidth=.7;ctx.strokeRect(x+1,y+1,Math.max(0,w-2),Math.max(0,h-2));
  }
 });ctx.strokeStyle="#5c5040b0";ctx.lineWidth=.8;ctx.strokeRect(...r);
}
function paintLandmark(ctx,r,kind,scale,w,h){
 if(!visible(r,w,h))return;
 rectClip(ctx,r,(x,y,rw,rh)=>{
  if(kind.startsWith("sanctuary-")){
   const cx=x+rw/2,cy=y+rh/2,rr=Math.min(rw,rh)*.46;
   ctx.fillStyle=kind==='sanctuary-ancient-tree'||kind==='sanctuary-luminous-bed'?'#749a72':'#b29a68';ctx.fillRect(x,y,rw,rh);
   if(kind==='sanctuary-ancient-tree'||kind==='sanctuary-luminous-bed'){
    for(let i=0;i<6;i++){const a=i*Math.PI*2/6;ctx.fillStyle=i%2?'#3c7d65':'#bdd2a0';ctx.beginPath();ctx.arc(cx+Math.cos(a)*rr*.44,cy+Math.sin(a)*rr*.44,rr*.42,0,Math.PI*2);ctx.fill();}
   }else {ctx.fillStyle=kind==='sanctuary-founder'?'#797a69':'#7d6c98';ctx.beginPath();ctx.moveTo(cx,cy-rr);ctx.lineTo(cx+rr*.76,cy);ctx.lineTo(cx,cy+rr);ctx.lineTo(cx-rr*.76,cy);ctx.closePath();ctx.fill();}
   ctx.strokeStyle='#e9d396';ctx.lineWidth=.8;ctx.strokeRect(x,y,rw,rh);return;
  }
  if(kind==="paver"){ctx.fillStyle="#c7b88f";ctx.fillRect(x,y,rw,rh);ctx.strokeStyle="#766c507d";ctx.lineWidth=.5;ctx.strokeRect(x,y,rw,rh);return;}
  if(kind==="pavilion"){
   ctx.fillStyle="#9caa9b";ctx.fillRect(x,y,rw,rh);ctx.strokeStyle="#e1d5b5";ctx.lineWidth=1;ctx.strokeRect(x+1,y+1,Math.max(0,rw-2),Math.max(0,rh-2));
   for(const t of [.25,.5,.75]){ctx.beginPath();ctx.moveTo(x+rw*t,y);ctx.lineTo(x+rw*t,y+rh);ctx.stroke();}
  }else if(kind==="terrace"){
   const cx=x+rw/2,cy=y+rh/2,rr=Math.min(rw,rh)/2;
   ctx.fillStyle="#809992";ctx.beginPath();ctx.arc(cx,cy,rr*.98,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle="#e5d6ac";ctx.lineWidth=Math.max(.7,Math.min(2,scale*.12));ctx.beginPath();ctx.arc(cx,cy,rr*.84,0,Math.PI*2);ctx.stroke();
   for(let i=0;i<20;i++){const theta=i*Math.PI/10;ctx.beginPath();ctx.moveTo(cx+Math.cos(theta)*rr*.78,cy+Math.sin(theta)*rr*.78);ctx.lineTo(cx+Math.cos(theta)*rr*.96,cy+Math.sin(theta)*rr*.96);ctx.stroke();}
  }
 });
}
export function paintIllustratedAtlas(ctx,map,area,scale,w,h,{exterior=false,rooms=[],landmarks=[]}={}){
 const toRect=raw=>atlasRectValid(raw)?area(raw):null;
 // Ground is a paper wash, NOT additional traversable terrain. All distinct
 // textured areas below are clipped to the supplied plan rectangles.
 // A muted forest-green wash stays subordinate to the surveyed geometry.
 if(exterior&&atlasRectValid(map.bounds))paintSurveyedGround(ctx,map,area,w,h,scale);
 for(const raw of map.walkable??[]){const r=toRect(raw);if(r)paved(ctx,r,scale,exterior,w,h);}
 for(const raw of rooms){if(raw.locked)continue;const r=toRect(raw);if(!r||!visible(r,w,h))continue;const color=["#8ea99c2c","#b5a2742e","#907f652b","#b0aa8b2f"][hash(raw.id??raw.label??"")%4];ctx.fillStyle=color;ctx.fillRect(...r);ctx.strokeStyle="#7d705649";ctx.lineWidth=.7;ctx.strokeRect(...r);}
 for(const raw of map.waterAreas??[]){const r=toRect(raw);if(!r||!visible(r,w,h))continue;rectClip(ctx,r,(x,y,rw,rh)=>{ctx.fillStyle="#789d9c";ctx.fillRect(x,y,rw,rh);ctx.strokeStyle="#cbd8bc99";ctx.lineWidth=.8;for(let yy=y+3;yy<y+rh;yy+=6){ctx.beginPath();for(let xx=x;xx<=x+rw;xx+=6){if(xx===x)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy+Math.sin((xx-x)*.12)*1.6);}ctx.stroke();}});ctx.strokeStyle="#507873";ctx.strokeRect(...r);}
 for(const mark of landmarks.filter(m=>!m.kind.startsWith('sanctuary-'))){const r=toRect(mark);if(r)paintLandmark(ctx,r,mark.kind,scale,w,h);}
 for(const raw of map.obstacles??[]){const r=toRect(raw);if(r)paintObstacle(ctx,r,obstacleKind(raw.id??raw.label),scale,w,h);}
 for(const mark of landmarks.filter(m=>m.kind.startsWith('sanctuary-'))){const r=toRect(mark);if(r)paintLandmark(ctx,r,mark.kind,scale,w,h);}
}
// Small cartographic overview of the *same* map, with exact projected
// viewport footprint. The caller adds a reserved label rectangle.
export function atlasOverviewBounds(w,h,zoom){
 if(zoom<1.25||w<320||h<130)return null;
 return {x:9,y:9,w:Math.min(106,w*.22),h:Math.min(69,h*.35)};
}
export function paintAtlasOverview(ctx,map,w,h,zoom,pan,turn=0){
 const box=atlasOverviewBounds(w,h,zoom);if(!box||!atlasRectValid(map.bounds))return null;
 const b=map.bounds,outer=box,inner={x:outer.x+5,y:outer.y+12,w:outer.w-10,h:outer.h-16},s=Math.min(inner.w/(b.maxX-b.minX),inner.h/(b.maxZ-b.minZ)),cx=(b.minX+b.maxX)/2,cz=(b.minZ+b.maxZ)/2,px=inner.x+inner.w/2,pz=inner.y+inner.h/2;
 const rr=r=>[px+(cx-r.maxX)*s,pz+(r.minZ-cz)*s,(r.maxX-r.minX)*s,(r.maxZ-r.minZ)*s];
 ctx.save();ctx.fillStyle="#eee2c3";ctx.fillRect(outer.x,outer.y,outer.w,outer.h);ctx.strokeStyle="#86724b";ctx.lineWidth=1.2;ctx.strokeRect(outer.x,outer.y,outer.w,outer.h);ctx.strokeStyle="#b9aa84";ctx.strokeRect(outer.x+2,outer.y+2,outer.w-4,outer.h-4);
 ctx.fillStyle="#665737";ctx.font="700 8px Georgia";ctx.fillText("VISTA DO SETOR · N↑",outer.x+5,outer.y+9);
 ctx.fillStyle="#c1b28c";for(const r of map.walkable??[])if(atlasRectValid(r))ctx.fillRect(...rr(r));
 ctx.fillStyle="#777461";for(const r of map.obstacles??[])if(atlasRectValid(r))ctx.fillRect(...rr(r));
 // Locked rooms never reveal interior furniture through the overview.
 ctx.fillStyle="#857e70";for(const r of map.rooms??[])if(r.locked&&atlasRectValid(r))ctx.fillRect(...rr(r));
 const projection=atlasProjection(b,w,h,zoom,pan,turn),a=projection.inverse(0,0),v=projection.inverse(w,h),view={minX:Math.min(a.x,v.x),maxX:Math.max(a.x,v.x),minZ:Math.min(a.z,v.z),maxZ:Math.max(a.z,v.z)};
 ctx.beginPath();ctx.rect(inner.x,inner.y,inner.w,inner.h);ctx.clip();ctx.strokeStyle="#236e6b";ctx.lineWidth=1.4;ctx.strokeRect(...rr(view));ctx.restore();return box;
}
