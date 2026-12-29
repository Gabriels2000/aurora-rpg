// Adjoining original academic wing shells, not duplicate playable sectors.
// The actual academicPlan assigns non-wide rooms alternately left/right;
// retain those source categories and IDs as visual inspiration only. Sector
// X/Z are local and cannot be transformed into a claimed global room route.
import {academicSectors} from './academic-sectors.js';
import {GALLERY_OUTER_EDGE} from './gallery-expansion.js';
import {ATRIUM_ELEVATIONS} from './lote8-vertical-nav.js';
import {TransformNode} from '@babylonjs/core';
const F=Object.freeze;
const footprint=F({innerX:14.35,outerX:GALLERY_OUTER_EDGE,north:-60.7,south:-30.1});
// Step back with elevation, but retain substantial attached volume up to the
// original observatory tier. Lower shell sits over the actual ground wings.
const widths=[GALLERY_OUTER_EDGE,45.0,40.2,36.8,33.7,30.2,26.6];
const fronts=[-30.35,-33.6,-35.9,-37.2,-38.4,-39.3,-40.0];
const backs=[-60.45,-60.18,-59.65,-59.15,-58.75,-58.30,-57.95];
const themes=[
 F({glass:'pale',trim:'trim',runner:'teal',style:'round',name:'Vida acadêmica'}),
 F({glass:'blue',trim:'shadow',runner:'wine',style:'pointed',name:'Defesa'}),
 F({glass:'violet',trim:'trim',runner:'teal',style:'pointed',name:'Magia'}),
 F({glass:'green',trim:'rust',runner:'green',style:'round',name:'Ciências'}),
 F({glass:'amber',trim:'wood',runner:'wine',style:'round',name:'Biblioteca'}),
 F({glass:'pale',trim:'trim',runner:'blue',style:'pointed',name:'Runas'}),
 F({glass:'blue',trim:'trim',runner:'violet',style:'pointed',name:'Observatório'})
];
export const ATRIUM_WING_BOUNDS=F({minX:-51.63,maxX:51.63,minZ:-60.8,maxZ:-30.10,minY:3.20,maxY:29.65});
export const ATRIUM_WING_OVERVIEW=F({target:F([0,13.7,-47.7]),alpha:Math.PI/2-.10,beta:1.17,minHalfHeight:22,minHalfWidth:52.5});
export const ATRIUM_WING_SHELL_LEVELS=F(Array.from({length:7},(_,i)=>{
 const level=i+2,def=academicSectors.find(s=>s.id===`academic-floor-${level}`),side=def.rooms.filter(r=>!r.wide),wide=def.rooms.find(r=>r.wide);
 return F({level,sectorId:def.id,y:i===0?3.58:ATRIUM_ELEVATIONS[i+1],top:i===6?26.18:ATRIUM_ELEVATIONS[i+2],inner:i===0?17.55:14.35,outer:widths[i],minZ:backs[i],maxZ:fronts[i],theme:themes[i],wideRoomId:wide?.id??null,scenicOnly:true,
  west:F(side.filter((_,j)=>j%2===0).map(r=>F({id:r.id,kind:r.kind,label:r.label}))),east:F(side.filter((_,j)=>j%2===1).map(r=>F({id:r.id,kind:r.kind,label:r.label}))) });
}));
export const ATRIUM_WING_CONTRACT=F({scenicOnly:true,accessibleRooms:0,actualGroundFootprint:footprint,source:'academicPlan deterministic side assignments; no global room coordinate claim',addedRoutes:0,nearTriangleBudget:14000,farTriangleBudget:8500});
function segmentHitsBox(camera,player,bounds,bodyHeight=1.05){
 const from=[camera.x,camera.y,camera.z],to=[player.x,(player.y??0)+bodyHeight,player.z],lo=[bounds.minX,bounds.minY,bounds.minZ],hi=[bounds.maxX,bounds.maxY,bounds.maxZ];let loT=0,hiT=1;
 for(let i=0;i<3;i++){const d=to[i]-from[i];if(Math.abs(d)<1e-7){if(from[i]<lo[i]||from[i]>hi[i])return false;continue;}let a=(lo[i]-from[i])/d,b=(hi[i]-from[i])/d;if(a>b)[a,b]=[b,a];loT=Math.max(loT,a);hiT=Math.min(hiT,b);if(loT>hiT)return false;}return hiT>0&&loT<1;
}
export function atriumWingVisibility(player,camera){
 if(!player||!camera||![player.x,player.z,camera.x,camera.y,camera.z].every(Number.isFinite)||player.z>-33)return F({west:false,east:false,lod:'far'});
 const lod=player.z<=-46&&Math.abs(player.x)<=28?'near':'far';
 // Camera-sightline cutaway can hide individual near wings over the live
 // ground floor. Test per stacked volume rather than the full tall AABB.
 // At upper landings the actual pitched roofs extend above the floor-shell
 // bounding boxes. Sweep head, torso and feet including real roof eaves.
 const upper=(player.y??0)>2.85,margin=upper?.35:0;
 const clear=side=>!ATRIUM_WING_SHELL_LEVELS.some(l=>{const box={minX:(side<0?-l.outer:l.inner)-margin,maxX:(side<0?-l.inner:l.outer)+margin,minY:l.y-.26,maxY:l.top+(upper?(l.level===8?3.12:.78):0),minZ:l.minZ-margin,maxZ:l.maxZ+margin};return (upper?[.25,1.05,1.8]:[1.05]).some(y=>segmentHitsBox(camera,player,box,y));});
 return F({west:clear(-1),east:clear(1),lod});
}
function arch(s,x,y,z,w,h,theme,detail){
 const spring=y+h*(theme.style==='round'?.54:.49),half=w/2,n=detail?3:2,points=[];
 for(const sign of [-1,1]){s.box('stone',x+sign*half,(y+spring)/2,z,.36,spring-y,.55);s.box(theme.trim,x+sign*half,spring-.05,z,.57,.15,.68);}
 for(let j=0;j<=n;j++){const t=j/n;points.push([x-half*(theme.style==='round'?Math.cos(t*Math.PI/2):1-t*t),spring+(y+h-spring)*(theme.style==='round'?Math.sin(t*Math.PI/2):t)]);}
 for(let j=n-1;j>=0;j--){const t=j/n;points.push([x+half*(theme.style==='round'?Math.cos(t*Math.PI/2):1-t*t),spring+(y+h-spring)*(theme.style==='round'?Math.sin(t*Math.PI/2):t)]);}
 s.archBandXY('stone',points,z,.30,.50);if(detail)s.box('trim',x,y+h-.01,z+.22,.22,.22,.12,0,Math.PI/4);
}
function sideWindow(s,b,g,side,x,y,z,w,h,theme,detail){
 const px=x+side*.23;g.box(theme.glass,x+side*.225,y,z,.06,h,w);
 s.box('trim',px,y-h/2,z,.46,.13,w+.28);
 if(detail){s.box('trim',px,y+h/2,z,.46,.15,w+.28);for(const dz of [-w/2,w/2])s.box('stone',px,y,z+dz,.35,h,.17);b.box('iron',x+side*.27,y,z,.08,h,.075);b.box('iron',x+side*.27,y,z,.08,.075,w);}
}
function motif(b,g,kind,x,y,z,theme,detail){
 // Original, generously sized silhouette fixtures behind the cutaway opening.
 // They are attached to scenic room floor/backplate; no actor or item reward.
 if(!detail){b.box('darkWood',x,y+1.05,z,1.65,1.46,.28);b.box(theme.runner,x,y+1.04,z+.19,.74,.65,.07);g.box('amber',x,y+1.86,z-.35,.18,.28,.18);return;}
 if(kind==='library'||kind==='archive'||kind==='study'||kind==='mezzanine'){
  b.box('darkWood',x,y+1.04,z,2.55,2.08,.55);for(const h of [.35,.91,1.47]){b.box('wood',x,y+h,z+.32,2.45,.085,.20);if(detail)for(let i=0;i<6;i++)b.box(['wine','teal','paper','green','rust'][i%5],x-1.02+i*.40,y+h+.19,z+.35,.33,.31+(i%3)*.045,.13);else b.box('paper',x,y+h+.19,z+.35,2.10,.31,.13);}
 }else if(kind==='arena'||kind==='training'||kind==='obstacles'||kind==='classroom'&&theme.name==='Defesa'){
  b.box('darkWood',x,y+1.02,z,1.30,1.42,.35);b.box('brass',x,y+1.09,z+.22,.85,.85,.09,0,Math.PI/4);b.box('iron',x,y+1.09,z+.29,.33,.33,.08,0,Math.PI/4);
  if(detail)for(const dx of [-.86,.86])b.box('wood',x+dx,y+.45,z+.12,.19,.9,.19);
 }else if(kind==='lab'||kind==='minerals'||kind==='demonstration'&&theme.name==='Ciências'){
  b.box('wood',x,y+.56,z,2.45,.22,.69);for(const dx of [-.91,.91])b.box('darkWood',x+dx,y+.25,z,.19,.50,.58);
  for(const [dx,c] of [[-.78,'green'],[0,'rust'],[.78,'teal']]){b.cylinder(c,x+dx,y+.92,z,.24,.37,.49,6);b.cylinder('brass',x+dx,y+1.20,z,.15,.15,.10,6);}
 }else if(kind==='observatory'){
  b.cylinder('darkWood',x,y+.09,z,.95,1.02,.18,8);b.box('wood',x,y+.57,z,.22,.95,.22);b.box('brass',x+.23,y+1.06,z,1.25,.28,.28,0,.42);b.cylinder('blue',x+.80,y+1.30,z,.28,.28,.31,8);
 }else if(kind==='runes'||theme.name==='Runas'){
  b.box('darkWood',x,y+1.18,z,1.76,1.45,.28);for(const dx of [-.52,0,.52])b.box('brass',x+dx,y+1.15,z+.18,.34,.34,.075,0,Math.PI/4);
 }else if(kind==='health'){
  b.box('wood',x,y+.35,z,1.58,.63,.82);b.box('pale',x,y+.73,z,1.49,.18,.74);b.box('teal',x,y+.83,z-.26,1.44,.12,.24);b.box('wood',x,y+.85,z-.40,1.6,.80,.13);
 }else{
  b.box('wood',x,y+.62,z,2.20,.18,.72);for(const dx of [-.76,.76])b.box('darkWood',x+dx,y+.30,z,.18,.60,.54);b.box(theme.runner,x,y+.77,z,.72,.08,.43);b.box('brass',x,y+1.45,z-.40,.50,.50,.07,0,Math.PI/4);
 }
 g.box('amber',x,y+1.86,z-.35,.18,.28,.18);b.box('iron',x,y+2.04,z-.35,.28,.075,.28);
}
function shellLevel(s,b,g,side,l,detail){
 const {y,top,inner,outer,minZ,maxZ,theme}=l,w=outer-inner,d=maxZ-minZ,cx=side*(inner+outer)/2,cz=(minZ+maxZ)/2,h=top-y;
 const sign=side,roomList=side<0?l.west:l.east;
 // Real continuous shell deck and back/outer walls. Each stepped level is
 // contained by the previous lower mass, never an isolated floating slab.
 s.box('stone',cx,y-.13,cz,w,.26,d+.10);s.box('shadow',cx,y-.28,maxZ-.10,w,.13,.42);s.box('trim',cx,y+.025,maxZ-.02,w+.04,.10,.20);
 s.box('stone',cx,y+h/2,minZ,w,h,.38);s.box('shadow',cx,top-.14,minZ,w,.23,.45);
 // Outer wall ribs with recessed windows facing the exterior. The interior
 // cutaway face remains framed by structural arcade, not a flat black void.
 s.box('stone',side*outer,y+h/2,cz,.38,h,d);
 const sideBays=2;
 for(let j=0;j<sideBays;j++){const z=minZ+(j+.5)*d/sideBays;sideWindow(s,b,g,side,side*outer,y+h*.50,z,1.18,h*.53,theme,detail);}
 // Partition actual shell mass by the canonical per-side room count. The
 // wide central room remains a separate loaded sector, not a false copy.
 const n=detail?Math.max(2,roomList.length):2,bayW=w/n;
 for(let j=0;j<n;j++){
  const u=inner+(j+.5)*bayW,x=side*u,archWidth=Math.min(bayW*.72,4.75),aY=y+.10,aH=h-.20,zFront=maxZ-.13;
  // Arches frame deep closed/partly cutaway niches, with believable posts
  // reaching supporting floor and cornice. Side partitions define rooms.
  s.box('stone',side*(inner+j*bayW),y+h/2,zFront,.52,h,.63);
  if(j===n-1)s.box('stone',side*outer,y+h/2,zFront,.53,h,.63);
  s.box('shadow',x,top-.11,zFront,bayW-.15,.19,.57);
  arch(s,x,aY,zFront,archWidth,aH,theme,detail);
  // Low cutaway sill/guard, not an approachable new opening.
  s.box('stone',x,y+.31,zFront,archWidth,.62,.34);b.box('wood',x,y+.68,zFront,archWidth,.13,.20);
  for(const dx of detail?[-archWidth*.35,0,archWidth*.35]:[0])b.box('iron',x+dx,y+.92,zFront,.09,.45,.09);
  // Separate full-height side partition runs backwards from each bay.
  if(j>0)s.box('shadow',side*(inner+j*bayW),y+h/2,maxZ-3.0,.30,h,5.8);
  const room=roomList[j%Math.max(1,roomList.length)];
  if(j===0){
   // A broad corridor return at the atrium wall, with sealed scenic inner
   // door panel; it is not a new traversal across the live shell.
   b.box(theme.runner,x,y+.02,maxZ-2.15,Math.min(2.4,bayW*.48),.05,3.55);
   b.box('darkWood',x,y+1.13,maxZ-4.15,1.52,2.10,.22);s.box('trim',x,y+2.22,maxZ-4.02,1.78,.19,.32);
   b.box('brass',x+.27,y+1.15,maxZ-3.99,.10,.15,.07);
  }else if(j===1)motif(b,g,room?.kind??'study',x,y,maxZ-2.55,theme,detail);else{b.box('darkWood',x,y+1.06,maxZ-3.0,1.65,2.0,.24);b.box(theme.runner,x,y+1.45,maxZ-2.86,.52,.52,.08,0,Math.PI/4);b.box('brass',x+.35,y+1.06,maxZ-2.80,.10,.15,.07);}
 }
 // Beam/cornice ties all piers into one actual roof/floor slab; decorative
 // inner connector sits behind atrium side wall, not in the playable shaft.
 s.box(theme.trim,cx,top-.06,maxZ-.02,w+.08,.15,.52);
 s.box('stone',side*(inner+.10),y+h/2,minZ+1.3,.36,h,2.6);
 // Exposed outer strip tapers beneath the next level. True sloped eaves
 // give each storey a distinct silhouette, not seven identical boxes.
 const next=ATRIUM_WING_SHELL_LEVELS.find(q=>q.level===l.level+1),nextOuter=next?.outer??inner;
 if(next){
  const strip=outer-nextOuter;if(strip>.15){const pitch=.54,ang=Math.atan2(pitch,strip);s.box(['roofSlate','roofBlue','roofPatina','roofUmber'][l.level%4],side*(nextOuter+strip/2),top+pitch/2,cz,Math.hypot(strip,pitch)+.10,.15,d+.10,0,-side*ang);b.box('wood',side*outer,top+.10,cz,.15,.14,d+.18);for(const u of detail?[.33,.66]:[.5]){const xx=side*(nextOuter+strip*u);b.box('iron',xx,top+pitch*(1-u)+.10,cz,.09,.08,d+.06);}}
 }else{
  const rise=2.85,half=w/2+.16,len=Math.hypot(half,rise),angle=Math.atan2(rise,half);
  for(const n of [-1,1]){s.box('roofSlate',cx+n*half/2,top+rise/2,cz,len+.10,.22,d+.50,0,-n*angle);if(detail)for(const u of [.33,.66])b.box('iron',cx+n*half*u,top+rise*(1-u)+.12,cz,.10,.09,d+.44);}
  b.box('wood',cx,top+rise,cz,.27,.21,d+.59);
  // Triangular end gable from actual masonry arch ribs and a recessed large
  // observatory window; no additional tower or fabricated door.
  for(const z of [maxZ+.03,minZ-.03])s.polygonXY('stone',z,[[cx-half,top],[cx+half,top],[cx,top+rise]],.28);
  s.beamXY('trim',cx-half,top,cx,top+rise,maxZ+.08,.30,.42);s.beamXY('trim',cx+half,top,cx,top+rise,maxZ+.08,.30,.42);
  s.box('shadow',cx,top+.60,maxZ+.01,Math.min(w*.46,3.0),1.18,.28);g.box('blue',cx,top+.60,maxZ+.18,Math.min(w*.40,2.6),.92,.08);b.box('iron',cx,top+.60,maxZ+.25,.06,.92,.08);
 }
}
function wing(s,b,g,side,detail){
 for(const l of ATRIUM_WING_SHELL_LEVELS)shellLevel(s,b,g,side,l,detail);
 // Level-2 setback clears the actual tall ground portal. Two nonwalkable
 // support ribs join its mass into the central atrium above the legacy arch,
 // while all level-3+ decks meet the outer wall directly.
 for(const z of [-55.9,-42.3]){s.box('stone',side*15.97,5.54,z,3.30,.46,.84);s.box('trim',side*15.97,5.77,z,3.38,.14,.95);s.box('stone',side*17.68,4.85,z,.48,2.54,.68);}
 // Crown beam meets the real outer wall cap (y3.35), providing explicit
 // lower support beneath the first shell deck; no ground-space obstacle.
 s.box('trim',side*footprint.outerX,3.42,(footprint.north+footprint.south)/2,.40,.20,footprint.south-footprint.north);
}
// Reuse the already loaded envelope masonry, fittings and emissive materials
// via its batch factory. No extra textures/materials/lights; no actor/collider.
export function mountAtriumWingShells(parent,makeBuilders){
 const root=new TransformNode('Átrio • alas acadêmicas adjacentes',parent.getScene());root.parent=parent;const groups={};let disposed=false,visibility={west:false,east:false,lod:'far'};
 for(const side of ['west','east'])for(const lod of ['near','far']){
  const node=new TransformNode(`Átrio • ala ${side}-${lod}`,parent.getScene());node.parent=root;const {s,b,g}=makeBuilders(`Átrio • ala ${side}-${lod}`);wing(s,b,g,side==='west'?-1:1,lod==='near');const meshes=[s.finish(node),b.finish(node),g.finish(node)].filter(Boolean);node.setEnabled(false);groups[`${side}-${lod}`]={node,meshes};
 }
 function updateView(player,camera){if(disposed)return;visibility=atriumWingVisibility(player,camera);for(const [k,v] of Object.entries(groups)){const [side,lod]=k.split('-');const visible=visibility[side]&&visibility.lod===lod;if(v.node.isEnabled()!==visible)v.node.setEnabled(visible);}}
 function snapshot(){const meshes=Object.values(groups).flatMap(d=>d.meshes),active=meshes.filter(m=>m.isEnabled());const count=items=>items.reduce((n,m)=>n+m.getTotalIndices()/3,0);return {visibility,levels:ATRIUM_WING_SHELL_LEVELS.length,scenicOnly:true,accessibleRooms:0,batches:meshes.length,activeBatches:active.length,triangles:count(meshes),activeTriangles:count(active),nearTriangles:count([...groups['west-near'].meshes,...groups['east-near'].meshes]),farTriangles:count([...groups['west-far'].meshes,...groups['east-far'].meshes]),estimatedVertexIndexBytes:meshes.reduce((sum,m)=>sum+4*(m.getTotalIndices()+m.getVerticesDataKinds().reduce((n,k)=>n+m.getVerticesData(k).length,0)),0),addedLights:0,addedTextures:0};}
 return {root,updateView,snapshot,dispose(){if(disposed)return;disposed=true;root.dispose(false,false);}};
}
