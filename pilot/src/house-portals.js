import {officeBay} from "./administrative-wings.js";
// Original house entrance models on the existing hall walls. The thresholds
// are ordinary streamed sector connections, not invented walkable geometry.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer} from '@babylonjs/core';
import {houseResidences,canEnterResidence} from './house-residence.js';
const F=Object.freeze;
const placements={aurora:{x:12.65,z:-44.6,wallX:14.10,wallZ:-44.6,yaw:-Math.PI/2},brumafria:{x:-12.65,z:-44.6,wallX:-14.10,wallZ:-44.6,yaw:Math.PI/2},raizalta:{x:11.7,z:-29.95,wallX:11.7,wallZ:-31.65,yaw:0}};
export const HOUSE_PORTALS=F(houseResidences.map(h=>F({id:`house-portal-${h.id}`,kind:'house-portal',house:h.id,destination:h.sector,label:`Entrada · ${h.name}`,wing:h.wing,radius:1.45,...placements[h.id]})));
export const housePortalByHouse=id=>HOUSE_PORTALS.find(p=>p.house===id)??null;
export const housePortalById=id=>HOUSE_PORTALS.find(p=>p.id===id)??null;
export function housePortalAvailable(id,position,state,blocked){const a=housePortalById(id);if(!a||typeof blocked!=='function'||!Number.isFinite(position?.x)||!Number.isFinite(position?.z)||Math.abs(position.y??0)>.12||blocked(position.x,position.z)||Math.hypot(position.x-a.x,position.z-a.z)>a.radius)return {ok:false,reason:'approach'};return canEnterResidence(a.house,state)?{ok:true,portal:a}:{ok:false,reason:'permission',portal:a};}
// Existing reception east boundary: x=13.5 walkable limit, x=10.1 existing
// visual office wall, z=-32..-12 floor. All new enclosing wall faces live on
// or beyond the old boundary. Ceiling is high enough to preserve camera and
// door clearance. No additional path, transport, collision or permission.
export const RAIZALTA_VESTIBULE=F({xMin:10.1,xMax:13.74,zMin:-31.85,zMax:-11.92,roofY:4.24,outerFace:13.64,innerFace:10.27,entryGapMinZ:-31.42,entryGapMaxZ:-28.35,entryArchY:3.28});
export function mountHousePortals(scene,parent){
 const root=new TransformNode('Aurora • três entradas das casas',scene);root.parent=parent;const mat=new StandardMaterial('Aurora • portas artesanais compartilhadas',scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.10,.10,.10);mat.emissiveColor=new Color3(.045,.045,.045);
 const doors=new Map();let disposed=false;
 function tint(mesh,hex){const c=Color3.FromHexString(hex),colors=new Float32Array(mesh.getTotalVertices()*4);for(let i=0;i<colors.length;i+=4){colors[i]=c.r;colors[i+1]=c.g;colors[i+2]=c.b;colors[i+3]=1}mesh.setVerticesData(VertexBuffer.ColorKind,colors);if(mesh.isVerticesDataPresent(VertexBuffer.UVKind))mesh.removeVerticesData(VertexBuffer.UVKind);return mesh;}
 function box(arr,hex,x,y,z,w,h,d,rz=0){const m=MeshBuilder.CreateBox('house trim',{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.z=rz;arr.push(tint(m,hex));}
 function gem(arr,hex,x,y,z,w,h,d,rz=Math.PI/4){box(arr,hex,x,y,z,w,h,d,rz);}
 function batch(parts,node,name){const m=Mesh.MergeMeshes(parts,true,true);m.name=name;m.parent=node;m.material=mat;m.isPickable=false;m.checkCollisions=false;return m;}
 for(const a of HOUSE_PORTALS){const h=houseResidences.find(h=>h.id===a.house),node=new TransformNode(a.label,scene);node.parent=root;node.position.set(a.wallX,0,a.wallZ);node.rotation.y=a.yaw;if(a.house==='brumafria')node.scaling.y=.74;const stat=[],leaves=[];
  const stone=h.stone,metal=h.accent,wood=h.wood;
  // Ground-level approach mosaic remains visible in the classic camera, even
  // when an upper gallery partially hides a door facade. Purely visual: no
  // changes to the walkable surface or blocker geometry.
  box(stat,wood,0,.013,1.35,2.05,.026,1.56);
  box(stat,h.rug,0,.027,1.35,1.90,.018,1.41);
  for(const side of [-1,1]){
   box(stat,metal,side*.87,.040,1.35,.044,.016,1.31);
   box(stat,metal,0,.040,1.35+side*.63,1.78,.016,.044);
  }
  const tile=(x,z,w,d,angle=0,c=metal)=>{const m=MeshBuilder.CreateBox('house mosaic crest',{width:w,height:.018,depth:d},scene);m.position.set(x,.048,z);m.rotation.y=angle;stat.push(tint(m,c));};
  if(h.theme==='sol'){tile(0,1.35,.42,.42,Math.PI/4);for(let i=0;i<8;i++){const t=i*Math.PI/4;tile(Math.cos(t)*.41,1.35+Math.sin(t)*.41,.15,.064,-t);}}
  else if(h.theme==='cristal'){tile(0,1.35,.52,.52,Math.PI/4);tile(0,1.35,.29,.29,Math.PI/4,h.rug);for(const side of [-1,1]){tile(side*.48,1.35,.15,.15,Math.PI/4);}}
  else{tile(0,1.35,.08,.73);for(const side of [-1,1]){tile(side*.23,1.20,.29,.18,-side*.65);tile(side*.19,1.48,.25,.16,side*.55);}tile(0,1.05,.19,.23);}
  box(stat,'#172632',0,1.48,.06,2.42,2.96,.12);box(stat,wood,0,.11,.14,2.70,.19,.28);box(stat,stone,0,3.10,.09,2.75,.24,.26);
  for(const side of [-1,1]){box(stat,stone,side*1.28,1.53,.08,.32,3.06,.30);box(stat,metal,side*1.12,1.47,.24,.08,2.84,.08);box(stat,wood,side*1.31,.16,.16,.5,.30,.44);box(stat,metal,side*1.31,2.93,.16,.52,.17,.4);}
  // Distinct original crown silhouettes: sunburst, frost crystal, leaf-and-root.
  // Shallow stone jamb field and relief return on the old solid wall.
  // They do not project into the centre of the walkable passage.
  if(a.house!=='raizalta'){
   for(const side of [-1,1]){
    box(stat,'#7d8682',side*1.52,1.55,.035,.16,3.02,.16);
    box(stat,'#baa17d',side*1.52,.17,.08,.23,.23,.16);
    for(const y of [.80,1.55,2.30])box(stat,'#52606b',side*1.52,y,.10,.16,.045,.06);
   }
  }
  const cy=3.42;
  if(h.theme==='sol'){
   for(let i=0;i<9;i++){const t=Math.PI*i/8;box(stat,metal,Math.cos(t)*1.0,3.05+Math.sin(t)*.68,.10,.31,.18,.20,-t);}
   gem(stat,metal,0,cy,.26,.48,.48,.13);for(let i=0;i<8;i++){const t=i*Math.PI/4;box(stat,metal,Math.cos(t)*.39,cy+Math.sin(t)*.39,.27,.18,.065,.09,t);}
  }else if(h.theme==='cristal'){
   // Brumafria sits below the real scenic west-gallery slab (underside
   // 2.44m). Its lintel is recessed, not a tall crown piercing the balcony.
   // The two detailed crystal crests on the leaves remain the primary motif.
   box(stat,stone,0,3.05,.16,2.16,.17,.13);
   for(const side of [-1,1]){gem(stat,metal,side*.80,3.12,.27,.14,.14,.09);box(stat,metal,side*.42,3.12,.25,.61,.045,.08);}
   gem(stat,metal,0,3.10,.30,.25,.25,.12);gem(stat,'#81b5d3',0,3.10,.38,.13,.13,.075);
  }else{
   for(const side of [-1,1]){box(stat,wood,side*.64,3.32,.22,1.26,.16,.26,-side*.50);gem(stat,h.primary,side*.36,cy+.05,.31,.38,.21,.12,side*.68);gem(stat,metal,side*.68,cy-.22,.27,.27,.13,.10,side*.55);}
   box(stat,metal,0,cy-.11,.28,.08,.70,.11);gem(stat,h.primary,0,cy+.31,.34,.26,.45,.13,.10);
  }
  batch(stat,node,'Casa '+a.house+' • portal e brasão');
  for(const side of [-1,1]){const n=new TransformNode('Folha '+side,node.getScene());n.parent=node;n.position.x=side*.54;const parts=[];box(parts,h.primary,0,1.48,.20,1.02,2.82,.17);box(parts,wood,0,1.48,.31,.86,2.56,.08);box(parts,h.primary,0,1.30,.38,.72,1.20,.075);box(parts,h.primary,0,2.28,.38,.72,.52,.075);for(const y of [.24,1.95,2.80])box(parts,metal,0,y,.42,.86,.055,.055);gem(parts,metal,-side*.32,1.48,.44,.11,.11,.09);
   // The carved lower-height house emblems travel with each moving leaf.
   // Unlike the tall crowning ornaments they remain readable under beams.
   const emblemY=2.28,emblemZ=.445;
   gem(parts,metal,0,emblemY,emblemZ,.36,.36,.055,Math.PI/4);
   gem(parts,h.wood,0,emblemY,emblemZ+.038,.30,.30,.034,Math.PI/4);
   if(h.theme==='sol'){
    gem(parts,metal,0,emblemY,emblemZ+.062,.16,.16,.035);
    for(let i=0;i<8;i++){const t=i*Math.PI/4;box(parts,metal,Math.cos(t)*.123,emblemY+Math.sin(t)*.123,emblemZ+.068,.075,.022,.035,t);}
   }else if(h.theme==='cristal'){
    gem(parts,'#81b5d3',0,emblemY,emblemZ+.065,.12,.12,.037);
    for(let i=0;i<6;i++){const t=i*Math.PI/3;box(parts,metal,Math.cos(t)*.09,emblemY+Math.sin(t)*.09,emblemZ+.063,.13,.026,.039,t);}
   }else{
    box(parts,metal,0,emblemY,emblemZ+.064,.028,.27,.04);
    for(const sign of [-1,1]){
     gem(parts,h.primary,sign*.066,emblemY+.027,emblemZ+.069,.15,.082,.043,sign*.66);
     box(parts,metal,sign*.073,emblemY+.027,emblemZ+.094,.080,.015,.025,sign*.66);
    }
    gem(parts,metal,0,emblemY+.10,emblemZ+.067,.084,.084,.036);
   }
   // Different moving lower panels for each house.
   if(h.theme==="sol"){
     for(let i=-2;i<=2;i++)box(parts,metal,i*.16,.62-.055*i*i,.434,.045,.66,.042,-i*.24);
   }else if(h.theme==="cristal"){
     for(const y of [.49,.86,1.23])gem(parts,metal,0,y,.448,.28,.28,.045);
   }else{
     box(parts,metal,0,.86,.44,.046,1.12,.044);
     for(let i=0;i<5;i++)gem(parts,metal,i%2?.13:-.13,.5+i*.18,.45,.28,.095,.037,i%2?.56:-.56);
   }
   batch(parts,n,'Casa '+a.house+' • folha móvel '+side);leaves.push({node:n,side});}
  doors.set(a.house,{node,leaves,progress:0,opening:false});
 }
 // A previously open cutaway of the east reception corridor left black
 // void outside its existing floor and an undecorated office wall. Close
 // that exact corridor, not an invented hallway, with batched cantaria,
 // dado panelling and a coffered ceiling. Classic cutaway is ray-selective.
 const v=RAIZALTA_VESTIBULE,low=[],outside=[],inside=[],cover=[],span=v.zMax-v.zMin,mid=(v.zMin+v.zMax)/2,corridorWidth=v.xMax-v.xMin;
 const shell=new TransformNode('Raizalta • vestíbulo junto à recepção',scene);shell.parent=root;
 // Outer wall is just outside the real walkable edge; end cap is outside
 // the floor at the end of the same corridor.
 for(const [a,b] of [[v.zMin,officeBay.min],[officeBay.max,v.zMax]]){
   const center=(a+b)/2;
   box(low,'#7b8581',v.xMax,.46,center,.20,.92,b-a);
   box(low,'#544438',v.xMax-.11,.17,center,.065,.27,b-a);
   box(low,'#b39d73',v.xMax-.15,.88,center,.13,.10,b-a);
   box(outside,'#929b96',v.xMax,.92+(v.roofY-.92)/2,center,.20,v.roofY-.92,b-a);
 }
 box(low,'#7b8581',13.62,-.025,mid,.24,.06,span);


 box(low,'#7b8581',(v.xMin+v.xMax)/2,.46,v.zMax,corridorWidth,.92,.17);
 box(low,'#544438',(v.xMin+v.xMax)/2,.17,v.zMax-.10,corridorWidth,.27,.065);
 // Dress the existing solid southern arch wall rather than leaving a dark
 // blue plane behind the green door. The cladding sits behind all door
 // leaves and jambs, within the old wall silhouette.
 const portalWallZ=-31.71;
 box(low,'#929b96',(v.xMin+v.xMax)/2,2.12,portalWallZ,corridorWidth,4.24,.13);
 box(low,'#c4b18c',(v.xMin+v.xMax)/2,4.05,portalWallZ+.10,corridorWidth,.18,.12);
 for(const x of [v.xMin+.17,v.xMax-.17]){
  box(low,'#7d8980',x,2.07,portalWallZ+.105,.19,3.91,.11);
  box(low,'#b29b72',x,.19,portalWallZ+.16,.30,.26,.15);
  box(low,'#b29b72',x,3.96,portalWallZ+.16,.30,.19,.15);
 }
 // A few masonry-joint cuts are visible alongside the main pilasters.
 for(const y of [.50,1.15,1.80,2.45,3.10,3.75]){
  for(const x of [v.xMin+.30,v.xMax-.30])box(low,'#64706c',x,y,portalWallZ+.107,.25,.035,.035);
 }
 // High surfaces preserve a realistic ceiling in the actual third-person
 // view while they are omitted only if the classic camera ray intersects.
 const upperH=v.roofY-.92;

 box(outside,'#929b96',(v.xMin+v.xMax)/2,.92+upperH/2,v.zMax,corridorWidth,upperH,.17);
 box(outside,'#c4b18c',v.xMax-.14,3.97,mid,.16,.18,span);
 box(outside,'#c4b18c',(v.xMin+v.xMax)/2,3.97,v.zMax-.12,corridorWidth,.18,.12);
 // Recessed wall fields with inset panels and restrained relief. Each field
 // belongs to the same corridor wall; no false doors or rooms are implied.
 for(let i=0;i<6;i++){
  const z=v.zMin+(i+.5)*span/6;
  if(z>officeBay.min&&z<officeBay.max)continue;
  box(outside,'#646f6d',v.xMax-.111,2.18,z,.026,2.38,2.67);
  box(outside,'#9ca59b',v.xMax-.143,2.18,z,.033,2.19,2.48);
  box(outside,'#bbac88',v.xMax-.18,3.29,z,.07,.075,2.56);
  box(outside,'#bbac88',v.xMax-.18,1.05,z,.07,.075,2.56);
  for(const dz of [-1.24,1.24])box(outside,'#bbac88',v.xMax-.175,2.18,z+dz,.065,2.30,.07);
  // Wainscot pilasters fit the real wall footprint, outside traversable X.
  box(low,'#78634b',v.xMax-.12,.49,z,.05,.61,2.48);
  for(const dz of [-1.30,1.30])box(low,'#b3a078',v.xMax-.15,.51,z+dz,.065,.67,.08);
 }
 // The inward-facing finish is attached to the existing 2.20m office wall.
 // It adds no freestanding footprint inside the navigable strip.
 // A real visual opening aligns with the existing walkable crossing at
 // z=-29.95. No player needs to phase through the prior decorative wall.
 for(const [a,b] of [[v.zMin,v.entryGapMinZ],[v.entryGapMaxZ,officeBay.min],[officeBay.max,v.zMax]]){
  const z=(a+b)/2,len=b-a;
  box(low,'#705b45',v.xMin+.19,.49,z,.045,.87,len);
  box(low,'#ad9368',v.xMin+.23,.98,z,.075,.095,len);
  box(inside,'#929b96',v.xMin,3.22,z,.34,2.04,len);
 }
 const gapMid=(v.entryGapMaxZ+v.entryGapMinZ)/2,gapWidth=v.entryGapMaxZ-v.entryGapMinZ;
 box(inside,'#929b96',v.xMin,(v.roofY+v.entryArchY)/2,gapMid,.34,v.roofY-v.entryArchY,gapWidth);
 for(const z of [v.entryGapMinZ,v.entryGapMaxZ]){
  box(low,'#929b96',v.xMin,.56,z,.37,1.12,.22);
  box(low,'#c4b18c',v.xMin,.17,z,.40,.26,.30);
  box(inside,'#929b96',v.xMin,1.98,z,.37,1.72,.22);
  box(inside,'#c4b18c',v.xMin,2.76,z,.43,.18,.32);
 }
 // Two short curved archivolts keep the threshold open below them.
 const half=gapWidth/2-.10;
 for(const side of [-1,1]){
  let prev=[gapMid+side*half,2.76];
  for(let i=1;i<=5;i++){
   const t=Math.PI*i/10,next=[gapMid+side*half*Math.cos(t),2.76+.51*Math.sin(t)];
   const dz=next[0]-prev[0],dy=next[1]-prev[1];
   const m=MeshBuilder.CreateBox('Raizalta passage archivolt',{width:.43,height:.15,depth:Math.hypot(dz,dy)+.038},scene);m.position.set(v.xMin,(prev[1]+next[1])/2,(prev[0]+next[0])/2);m.rotation.x=-Math.atan2(dy,dz);inside.push(tint(m,i%2?'#bea77c':'#929b96'));prev=next;
  }
 }
 box(inside,'#c4b18c',v.xMin+.22,3.97,mid,.10,.18,span);
 for(let i=1;i<6;i++){
  const z=v.zMin+(i+.5)*span/6;
  if(z>officeBay.min&&z<officeBay.max)continue;
  box(inside,'#a4aaa0',v.xMin+.189,2.40,z,.038,2.44,2.55);
  box(inside,'#c4b18c',v.xMin+.23,3.62,z,.07,.075,2.64);
  box(inside,'#c4b18c',v.xMin+.23,1.19,z,.07,.075,2.64);
  for(const dz of [-1.31,1.31])box(inside,'#c4b18c',v.xMin+.23,2.40,z+dz,.075,2.44,.08);
  if(i%2===0){
   box(inside,'#5b4634',v.xMin+.255,2.26,z,.10,.93,.67);
   box(inside,'#8eaa87',v.xMin+.316,2.26,z,.025,.78,.52);
   const crest=MeshBuilder.CreateBox('Vestibule leaf relief',{width:.037,height:.35,depth:.35},scene);crest.position.set(v.xMin+.34,2.26,z);crest.rotation.x=Math.PI/4;inside.push(tint(crest,'#d8b377'));
  }
 }
 // Real ceiling boards, ribs, and coffers span from one wall to the other.
 // All sections share one vertex-colour material, no extra texture or light.
 const xmid=(v.xMin+v.xMax)/2;
 box(cover,'#806951',xmid,v.roofY,mid,corridorWidth,.16,span);
 for(let i=0;i<7;i++){
  const z=v.zMin+i*span/6;
  box(cover,'#5b4634',xmid,v.roofY-.18,z,3.48,.20,.16);
  box(cover,'#b19a6f',xmid,v.roofY-.29,z,3.44,.045,.13);
  if(i<6)box(cover,'#ae9770',xmid,v.roofY-.095,z+span/12,2.70,.05,span/6-.27);
 }
 for(const x of [v.xMin+.31,v.xMax-.29])box(cover,'#5b4634',x,v.roofY-.13,mid,.17,.16,span);
 const lowShell=batch(low,shell,'Raizalta • base e lambris do vestíbulo'),outerShell=batch(outside,shell,'Raizalta • cantaria exterior'),innerShell=batch(inside,shell,'Raizalta • painéis da recepção'),ceilShell=batch(cover,shell,'Raizalta • teto de vigas');
 // Segment of the actual camera-to-player ray (player centre, not feet).
 function rayAt(axis,value,p,c){const den=c[axis]-p[axis];if(Math.abs(den)<.001)return null;const t=(value-p[axis])/den;if(t<=0||t>=1)return null;const py=(p.y??0)+1.0;return {x:p.x+(c.x-p.x)*t,z:p.z+(c.z-p.z)*t,y:py+(c.y-py)*t};}
 function updateView(p,c,{nearMode=false}={}){
  if(disposed||!p||!c)return;
  const local=p.x>=v.xMin-.35&&p.x<=v.xMax+.1&&p.z>=v.zMin-.1&&p.z<=v.zMax+.1;
  const inSpan=r=>r&&r.z>=v.zMin-.18&&r.z<=v.zMax+.18&&r.y>=.90&&r.y<=v.roofY+.10;
  const outHit=inSpan(rayAt('x',v.xMax,p,c)),innerRay=rayAt('x',v.xMin,p,c),inHit=inSpan(innerRay)&&!(innerRay.z>v.entryGapMinZ+.15&&innerRay.z<v.entryGapMaxZ-.15&&innerRay.y<v.entryArchY-.20);
  const end=rayAt('z',v.zMax,p,c),endHit=!!end&&end.x>=v.xMin&&end.x<=v.xMax&&end.y<=v.roofY;
  const py=(p.y??0)+1.0,t=(v.roofY-py)/(c.y-py||.0001),roofHit=t>0&&t<1&&(p.x+(c.x-p.x)*t)>=v.xMin-.15&&(p.x+(c.x-p.x)*t)<=v.xMax+.15&&(p.z+(c.z-p.z)*t)>=v.zMin&&(p.z+(c.z-p.z)*t)<=v.zMax;
  // A real near camera inside the alcove needs the whole room. The normal
  // classic camera uses selective cutaway without removing the floor.
  const visibility=[[outerShell,!(outHit||endHit)||(nearMode&&local&&c.x<=v.xMax&&c.z<=v.zMax)],[innerShell,!inHit||(nearMode&&local&&c.x>=v.xMin)],[ceilShell,!roofHit||(nearMode&&local&&c.y<v.roofY)]];
  for(const [mesh,visible] of visibility)if(mesh.isEnabled()!==visible)mesh.setEnabled(visible);
 }
 function open(house){const d=doors.get(house);if(!d||disposed)return false;d.opening=true;return true;}
 function update(dt){for(const d of doors.values()){if(!d.opening||d.progress>=1)continue;d.progress=Math.min(1,d.progress+Math.max(0,Math.min(.1,dt))*3.5);const smooth=d.progress*d.progress*(3-2*d.progress);for(const l of d.leaves)l.node.position.x=l.side*(.54+.70*smooth);}}
 return {root,open,update,updateView,snapshot:()=>({alcove:{outer:outerShell.isEnabled(),inner:innerShell.isEnabled(),ceiling:ceilShell.isEnabled(),base:lowShell.isEnabled(),brumafriaHeightScale:.74},doors:[...doors.entries()].map(([house,d])=>({house,progress:d.progress,opening:d.opening,visible:d.node.isEnabled()})),lights:0,batches:root.getChildMeshes().length}),dispose(){if(disposed)return;disposed=true;root.dispose(false,false);mat.dispose();}};
}

// The entrance symbols are independent from the collision-avoiding labels:
// even on a zoomed-out atlas where two long names overlap, all three actual
// threshold locations remain visible. Locked residence interiors stay hidden.
export function housePortalAtlasEntries(canVisit){
 return HOUSE_PORTALS.map(a=>{const h=houseResidences.find(h=>h.id===a.house);return {...a,initial:h.name.split(" ").at(-1)[0],color:h.primary,allowed:canVisit(a.house)===true};});
}
export function paintHousePortalPins(ctx,entries,project,width,height){
 ctx.save();let count=0;
 for(const a of entries){
  const p=project(a.wallX,a.wallZ);if(p.x<12||p.x>width-12||p.y<12||p.y>height-12)continue;
  ctx.fillStyle=a.color;ctx.strokeStyle="#463822";ctx.lineWidth=1.4;
  ctx.fillRect(p.x-8,p.y-9,16,18);ctx.strokeRect(p.x-8,p.y-9,16,18);
  ctx.fillStyle="#f7e9bc";ctx.font="bold 11px system-ui,sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(a.initial,p.x,p.y+.5);
  if(!a.allowed){ctx.fillStyle="#a56729";ctx.strokeStyle="#f7e9bc";ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x+7,p.y+7,3.1,0,Math.PI*2);ctx.fill();ctx.stroke();}
  count++;
 }
 ctx.restore();return count;
}
export function syncHousePortalLegend(doc,canvas,entries){
 let legend=doc.getElementById("atlasHousePortalLegend");
 if(!legend){legend=doc.createElement("ul");legend.id="atlasHousePortalLegend";legend.setAttribute("aria-label","Entradas físicas das comunais");legend.style.cssText="padding:6px 0;margin:0;list-style:none;display:none;gap:4px;flex-wrap:wrap;font-size:11px;line-height:1.35";canvas.after(legend);}
 legend.replaceChildren();
 legend.hidden=entries.length===0;legend.style.display=entries.length?"flex":"none";
 for(const a of entries){const li=doc.createElement("li");li.dataset.housePortal=a.house;li.dataset.status=a.allowed?"open":"sealed";li.style.cssText="padding:4px 6px;border:1px solid #ae9465;border-radius:7px;color:#f3e8c4;background:#1c343f";const glyph=doc.createElement("strong");glyph.textContent=a.initial;glyph.style.cssText="display:inline-block;background:"+a.color+";color:#fff;border:1px solid #bba16e;border-radius:3px;padding:0 4px;margin-right:4px";li.append(glyph,doc.createTextNode(a.label.replace("Entrada · ","")+" · "+a.wing+" · "+(a.allowed?"Autorizada":"Selada")));legend.append(li);}
 return legend;
}
