import {mountForbiddenSurfaces} from "./forbidden-library-surfaces.js";
import {styleColorsFor} from "./aurora-style-cards.js";
import {paintSurface} from "./surface-patina.js";
import {forbiddenRelics,mountForbiddenRelics} from "./forbidden-relics.js";
import {evaluateLessonGesture} from "./lesson-gesture.js";
import {verifiedDissipatioSelection,createDissipatioDisplay} from "./defense-dissipatio-foundation.js";
import {DISSIPATIO_LIBRARY_PATTERN} from "./dissipatio-ambient.js";
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode} from "@babylonjs/core";

export const FORBIDDEN_SECTOR="academic-floor-6",FORBIDDEN_ROOM="biblioteca_proibida",FORBIDDEN_GHOST="ghost_archive";
export const FORBIDDEN_IDS=Object.freeze({lamp:"forbidden-index-lamp",echo:"forbidden-index-echo",folio:"forbidden-index-folio"});
export const eligibleForbidden=f=>f?.registered===true&&f?.light===true&&f?.dissipatioDone===true&&f?.accessEvents?.includes("library-guidance")===true;
export function validForbiddenRecord(r){
 return r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===4&&r.version===1&&Number.isInteger(r.stage)&&r.stage>=1&&r.stage<=5&&Number.isInteger(r.infraction)&&r.infraction>=0&&r.infraction<=20&&typeof r.retreat==="boolean"&&(!r.retreat||r.infraction>0);
}
export const coherentForbidden=(r,f)=>validForbiddenRecord(r)&&(r===undefined||eligibleForbidden(f));
export const forbiddenNote=r=>r&&validForbiddenRecord(r)?{title:"O Índice Desaparecido",place:"Biblioteca Central · subnível antigo",detail:(["","O Guardião informou a cota N-17. Desça pela passagem atrás das estantes.","A cota N-17 foi iluminada. Dissipe os ecos sem tocar nos selos.","Ecos removidos. Confira o manuscrito N-17, sem retirar o acervo.","Manuscrito conferido. Volte ao Guardião pela mesma escadaria.","Índice N-17 conferido e informação entregue ao Guardião."])[r.stage]+(r.infraction?" Registro: advertência por acesso proibido.":"")}:null;
const rect=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ,forbidden:true});
export function appendForbiddenLibrary(north,walkable,obstacles,actor){
 const upper=north-1,lower=north-9,back=north-72,height=-3.0,width=16.0,upperHeight=.45;
 const chamber=rect(-width,width,back,lower+.8),shaft=rect(-2.26,2.26,lower-1,north+1.0);
 // The second storey is a physically elevated gallery overlooking the
 // main archive. Its own walkable footprint is disjoint from the lower
 // chamber except for a real 7m continuous stair surface. No ambiguous
 // overlapping floor or position-only teleport can grant access.
 const riseStart=15.0,riseEnd=21.6,stairZ=north-24,stair=rect(13.9,22.4,stairZ-2.0,stairZ+2.0);
 const gallery=rect(21.15,32.2,back+1.0,north-12.3);
 const bounds=rect(chamber.minX,gallery.maxX,back,north+1.0);
 walkable.push(shaft,chamber,stair,gallery);
 const boxes=[];
 function solid(id,x,z,w,d,h,y=height){const b={id,x,z,w,d,h,y};boxes.push(b);obstacles.push({...rect(x-w/2,x+w/2,z-d/2,z+d/2),id});}
 // Original mission furniture and patrol lines remain at the exact
 // accepted coordinates. Side wings are expanded beyond that old route.
 for(const x of [-4.1,4.1])for(const z of [north-13,north-19])solid("forbidden-shelf",x,z,2.5,1.2,2.9);
 for(const x of [-7.9,7.9])for(const z of [north-12,north-18,north-22])solid("forbidden-wallcase",x,z,1.0,2.5,3.5);
 solid("forbidden-reading",0,north-22,2.4,1.25,.86);
 solid("forbidden-desk",-4.1,north-22,2.2,1.35,.88);
 for(const x of [-11.0,11.0])for(const z of [north-16,north-28.5,north-32.4])solid("forbidden-long-wallcase",x,z,1.35,z<north-30?2.7:5.1,3.8);
 for(const x of [-14.2,14.2])for(const z of [north-13.3,north-19.0,north-31.0])solid("forbidden-wallcase",x,z,1.0,3.4,4.2);
 for(const x of [-6.0,6.0])solid("forbidden-long-shelf",x,north-33.5,5.6,1.2,3.8);
 for(const x of [-7,7])solid("forbidden-reading",x,north-27,2.8,1.5,.87);
 for(const x of [-12.8,12.8])solid("forbidden-locked-trunk",x,north-33.2,1.9,1.15,.97);
 // Upper gallery: tall rows, storage cases and reading stations, with a
 // 2m western circulation lane beside the overlooking balustrade.
 for(const z of [north-15.1,north-20.2,north-29.2,north-32.3])solid("forbidden-upper-wallcase",30.7,z,1.05,z<north-31?2.3:3.75,3.65,upperHeight);
 for(const z of [north-17.5,north-30.7])solid("forbidden-upper-long-shelf",26.5,z,1.45,5.0,3.4,upperHeight);
 solid("forbidden-reading",27.2,north-23.9,2.8,1.65,.84,upperHeight);
 solid("forbidden-locked-trunk",29.0,north-33.0,1.6,.85,.72,upperHeight);
 // Gabriel's walkability revision: retain both large physical levels and
 // the quest furniture, but open a 4.8m central aisle, wide cross aisles
 // and 2.7m upper cross-lanes. 90 total cases rather than 150.
 const lowerColumns=[-13.1,-8.0,-3.7,3.7,8.0,13.1];
 for(let row=0;row<8;row++){
   const z=north-37.8-row*4.4;
   for(let col=0;col<lowerColumns.length;col++){
     solid("forbidden-dense-shelf",lowerColumns[col],z,2.60,1.05,3.65+((row+col)%3)*.24);
   }
 }
 for(let row=0;row<6;row++){
   const z=north-38-row*5.65;
   for(let col=0;col<2;col++){
     solid("forbidden-upper-dense-shelf",24.6+col*4.9,z,2.20,1.12,3.28+((row+col)%3)*.17,upperHeight);
   }
 }
 const anchors={
   lamp:actor(FORBIDDEN_IDS.lamp,"Lanterna · marca N-17",-.95,north-10.4,{kind:"forbidden-index",radius:1.25,approach:true}),
   echo:actor(FORBIDDEN_IDS.echo,"Ecos do índice · N-17",2.0,north-18.1,{kind:"forbidden-index",radius:1.20,approach:true}),
   folio:actor(FORBIDDEN_IDS.folio,"Manuscrito N-17 · índice antigo",0,north-20.35,{kind:"forbidden-index",radius:1.20,approach:true})
 };
 const relics=forbiddenRelics(north,height,upperHeight,actor);
 return Object.freeze({north,upper,lower,back,width,shaft,chamber,stair,gallery,bounds,riseStart,riseEnd,stairZ,upperHeight,relics,boxes:Object.freeze(boxes.map(Object.freeze)),anchors:Object.freeze(anchors),height});
}
const insideRect=(r,x,z)=>r&&x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ;
export function forbiddenHeight(p,x,z){const f=p?.forbidden;if(!f)return 0;
 if(insideRect(f.stair,x,z))return f.height+(f.upperHeight-f.height)*Math.min(1,Math.max(0,(x-f.riseStart)/(f.riseEnd-f.riseStart)));
 if(insideRect(f.gallery,x,z))return f.upperHeight;
 if(insideRect(f.shaft,x,z)&&z>f.lower)return Math.min(0,Math.max(f.height,f.height*(f.upper-z)/(f.upper-f.lower)));
 if(insideRect(f.chamber,x,z))return f.height;
 return Math.min(0,Math.max(f.height,f.height*(f.upper-z)/(f.upper-f.lower)));
}
export const inForbidden=(f,x,z)=>!!f&&z<f.north&&[f.shaft,f.chamber,f.stair,f.gallery].some(r=>insideRect(r,x,z));
export const forbiddenLevel=(f,x,z)=>inForbidden(f,x,z)?insideRect(f.gallery,x,z)&&!insideRect(f.chamber,x,z)?"upper":insideRect(f.stair,x,z)&&x>=f.riseStart?"stair":"lower":null;
export function clearSight(x,z,tx,tz,blocked){const d=Math.hypot(tx-x,tz-z),n=Math.max(1,Math.ceil(d/.18));for(let i=1;i<n;i++){const p=i/n;if(blocked(x+(tx-x)*p,z+(tz-z)*p))return false;}return true;}
export function detectedByPatrol(position,guards,blocked){
 if(!position||typeof blocked!=="function")return null;
 return guards.find(g=>{const dx=position.x-g.x,dz=position.z-g.z,d=Math.hypot(dx,dz);return d<4.5&&(d<=.2||(g.fx*dx+g.fz*dz)/d>.42)&&clearSight(g.x,g.z,position.x,position.z,blocked);})??null;
}
export function forbiddenAction(record,facts,{type,actor,position,room,layout,blocked,points,selectionReceipt,guards}={}){
 const no={handled:true,changed:false,record},say=message=>({...no,message,ok:false});
 if(!coherentForbidden(record,facts)||!eligibleForbidden(facts))return say("O Guardião exige a orientação da Biblioteca e o domínio prático de Lumen e Dissipatio Minor.");
 if(room!==FORBIDDEN_SECTOR)return {...no,handled:false};
 const add=(stage,message,extra={})=>({...no,ok:true,changed:true,record:{version:1,stage,infraction:record?.infraction??0,retreat:false,...extra},message});
 if(actor?.id===FORBIDDEN_GHOST){
   if(!Number.isFinite(actor.x)||!Number.isFinite(actor.z)||!position||Math.abs(position.y??0)>.24||Math.hypot(position.x-actor.x,position.z-actor.z)>1.75||typeof blocked!=="function"||blocked(position.x,position.z)||!clearSight(position.x,position.z,actor.x,actor.z,blocked))return say("Aproxime-se da manifestação real do Guardião.");
   if(type==="accept"&&!record)return add(1,"Procure a estante no fundo da Biblioteca; atrás dela há uma escadaria antiga. A escola não autoriza a entrada. Localize a cota N-17, não retire o manuscrito e evite a ronda.");
   if(record?.stage===4&&type==="return")return add(5,"O Guardião confirma a cota N-17: o Índice Desaparecido está registrado. Você preservou o manuscrito e o mistério continua aberto.");
   return {...no,ok:true,offer:!record?"accept":record.stage===4?"return":null,message:record?forbiddenNote(record).detail:"O Guardião sussurra: uma referência N-17 desapareceu dos índices modernos. Posso indicar a entrada antiga, mas a ala é proibida pela escola."};
 }
 if(!record||!layout)return say("A passagem exige a pista do Guardião.");
 if(type==="retreat"&&record.retreat&&position.z>=layout.north+.4&&Math.abs(position.y??0)<.24&&!blocked(position.x,position.z))return add(record.stage,"Você voltou à Biblioteca Central; a advertência permanece registrada.");
 if(type==="caught"&&!record.retreat&&Math.abs(position.y-layout.height)<.3&&inForbidden(layout,position.x,position.z)&&Array.isArray(guards)&&detectedByPatrol(position,guards,blocked))return add(record.stage,"Você foi visto na ala proibida. Volte pela escadaria; o acervo permanece intacto.",{infraction:Math.min(20,record.infraction+1),retreat:true});
 if(record.retreat)return say("A ronda flagrou você. Regresse à Biblioteca Central antes de retomar.");
 const relic=layout.relics?.find(d=>d.id===actor?.id);
 if(relic){
  const a=relic.anchor;
  if(type!=="interact"||!position||!Number.isFinite(position.y)||Math.abs(position.y-relic.floor)>.24||Math.hypot(a.x-position.x,a.z-position.z)>a.radius||blocked(position.x,position.z)||!clearSight(position.x,position.z,a.x,a.z,blocked))return say("Aproxime-se do objeto no seu próprio pavimento para examinar.");
  return {...no,ok:true,message:relic.message,title:relic.label};
 }
 const a=Object.values(layout.anchors).find(a=>a.id===actor?.id);
 if(!a||!position||Math.hypot(a.x-position.x,a.z-position.z)>a.radius||Math.abs(position.y-layout.height)>.24||blocked(position.x,position.z)||!clearSight(position.x,position.z,a.x,a.z,blocked))return say("Aproxime-se fisicamente do alvo pelo corredor livre.");
 if(a.id===FORBIDDEN_IDS.lamp){if(record.stage===1&&type==="lumen")return add(2,"Lumen revelou N-17 na pedra. Siga até o suporte de ecos e use Dissipatio Minor.");return say(record.stage>1?"A marca N-17 já está iluminada.":"Use Lumen na lanterna para revelar a referência.");}
 if(a.id===FORBIDDEN_IDS.echo){if(record.stage!==2)return say(record.stage>2?"Os ecos já foram dissipados.":"Ilumine primeiro a cota N-17.");if(type==="interact")return {...no,ok:true,dissipatio:true,pattern:DISSIPATIO_LIBRARY_PATTERN,message:"Compare os ecos com a referência e trace Dissipatio Minor. As marcas protegidas devem permanecer intactas."};
  if(type!=="dissipatio"||!verifiedDissipatioSelection(selectionReceipt)||!evaluateLessonGesture(DISSIPATIO_LIBRARY_PATTERN,points).ok)return say("A seleção e o gesto de Dissipatio ainda não foram verificados.");return add(3,"Ecos removidos. Localize e confira o manuscrito N-17; não o retire.");
 }
 if(a.id===FORBIDDEN_IDS.folio&&type==="interact"){if(record.stage===3)return add(4,"A cota N-17 corresponde ao Índice Desaparecido. Manuscrito conferido sem retirar da estante. Retorne ao Guardião.");return say(record.stage>3?"O manuscrito foi conferido.":"A marca deve ser iluminada e os ecos dissipados primeiro.");}
 return say("Ação não disponível.");
}
export function mountForbiddenLibrary(scene,parent,layout,record){
 if(!layout)return null;
 const f=layout,root=new TransformNode("Biblioteca Proibida · subnível físico",scene);root.parent=parent;
 const batches=new Map(),shell=[],materials=[],stackZones=new Map();let stackZone=null;
 function mat(id,hex,em=0){const m=new StandardMaterial("forbidden-"+id,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.06,.06,.06);if(em)m.emissiveColor=m.diffuseColor.scale(em);materials.push(m);return m;}
 const [stoneTone,darkTone,woodTone,brassTone]=styleColorsFor("academic-floor-6","biblioteca_proibida");
 const stone=mat("weathered-stone",stoneTone),dark=mat("dark-joints",darkTone),wood=mat("old-oak",woodTone),brass=mat("tarnished-brass",brassTone),paper=mat("old-paper","#c4b28c"),wine=mat("faded-wine","#7b3e43"),green=mat("faded-green","#456364"),ash=mat("cobweb","#989c9d"),amber=mat("amber","#e9b966",.5);
 const surfaces=mountForbiddenSurfaces(scene,{wood,stone,paper,wine,green});
 function batch(m,o,x,y,z,rz=0,ry=0,cut=false,rx=0,art={}){o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.material=m;if(m===stone)paintSurface(o,"ancient-stone",x*7+y*3+z);surfaces.map(o,m,x,y,z,art);if(m===wood)surfaces.neutralWood(o);const key=(cut?"shell:":"main:")+(stackZone?.id??"core")+":"+m.name;if(!batches.has(key))batches.set(key,{material:m,cut,zone:stackZone,parts:[]});batches.get(key).parts.push(o);return o;}
 const solid=(m,x,y,z,w,h,d,rz=0,ry=0,cut=false,rx=0,art={})=>batch(m,MeshBuilder.CreateBox("forbidden-part",{width:w,height:h,depth:d},scene),x,y,z,rz,ry,cut,rx,art);
 // Only visible faces of the tightly packed new spines are modelled;
 // each row still has occasional fully three-dimensional books. The oak
 // bookcase volume, trim, shelves and physical collision are unchanged.
 const spine=(m,x,y,z,w,h,face)=>batch(m,MeshBuilder.CreatePlane("forbidden-spine-face",{width:w,height:h,sideOrientation:Mesh.DOUBLESIDE},scene),x,y,z,0,face>0?Math.PI:0,false,0,{spine:true});
 const floor=f.height,mid=(f.back+f.lower)/2,north=f.north;
 // Visible masonry stairs with rail, risers and actual continuous height map.
 const run=f.upper-f.lower,N=16,tread=run/N,rise=-floor/N;
 for(let i=0;i<N;i++){const z=f.upper-(i+.5)*tread,y=-rise*(i+.5);solid(stone,0,y-.18,z,4.36,.36,tread+.035);solid(brass,0,y+.013,z+tread/2-.035,4.29,.026,.055);if(i%2===0)for(const s of [-1,1])solid(wood,s*1.95,y+.48,z,.12,.96,.13);}
 for(const s of [-1,1]){solid(wood,s*1.95,(floor/2)+.95,(f.upper+f.lower)/2,.16,.13,Math.hypot(run,floor),0,0,false,-Math.atan2(-floor,run));solid(dark,s*2.23,-.8,(f.upper+f.lower)/2,.16,4.3,run+1,0,0,true);}
 solid(dark,0,floor/2+3.35,(f.upper+f.lower)/2,4.55,.34,Math.hypot(run,floor),0,0,true,-Math.atan2(-floor,run));
 solid(stone,0,-.18,f.north-.5,4.36,.36,1.2);
 const W=f.width*2,D=f.lower-f.back+1.1,g=f.gallery,gx=(g.minX+g.maxX)/2,gz=(g.minZ+g.maxZ)/2,gw=g.maxX-g.minX,gd=g.maxZ-g.minZ,high=f.upperHeight,ceiling=5.25;
 solid(stone,0,floor-.18,mid,W,.36,D);
 // Original continuous flags, smaller recessed joints and perimeter trims.
 for(let i=0;i<Math.ceil(D/1.55);i++){const z=f.back+.6+i*1.55;solid(dark,0,floor+.012,z,W-.25,.023,.038);for(let j=0;j<Math.ceil(W/2.1);j++)solid(dark,-f.width+.8+j*2.1+(i%2)*.18,floor+.012,z+.72,.034,.023,1.38);}
 for(const sx of [-1,1])solid(brass,sx*(f.width-.7),floor+.024,mid,.08,.025,D-.7);
 // Distinct adjoining second-floor gallery, supported by actual masonry
 // piers and a broad, walkable eastward stair. Upper railing looks back
 // down into the lower archive; the two storeys share the vaulted roof.
 solid(wood,gx,high-.15,gz,gw,.30,gd);
 for(let i=0;i<Math.ceil(gd/1.55);i++)solid(dark,gx,high+.012,g.minZ+.6+i*1.55,gw-.2,.024,.042);
 const sideRun=f.riseEnd-f.riseStart,steps=20,stepW=sideRun/steps,dy=(high-floor)/steps;
 for(let j=0;j<steps;j++){const x=f.riseStart+(j+.5)*stepW,y=floor+(j+.5)*dy;solid(stone,x,y-.18,f.stairZ,stepW+.02,.36,3.88);solid(brass,x-stepW*.45,y+.012,f.stairZ,.042,.024,3.82);if(j%2===0)for(const s of [-1,1])solid(wood,x,y+.48,f.stairZ+s*1.84,.12,.96,.12);}
 for(const s of [-1,1])solid(wood,(f.riseStart+f.riseEnd)/2,(floor+high)/2+.96,f.stairZ+s*1.84,Math.hypot(sideRun,high-floor),.13,.15,Math.atan2(high-floor,sideRun));
 solid(stone,14.5,floor-.16,f.stairZ,1.55,.32,3.88);solid(stone,21.95,high-.16,f.stairZ,.83,.32,3.88);
 // Balustrades use the real perimeter. The stairs' west/east openings
 // remain physically unobstructed and are never traversable off the edge.
 function rail(x1,z1,x2,z2,y){const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);if(L<.1)return;const angle=Math.atan2(-dz,dx);for(const yy of [.12,1.02])solid(wood,(x1+x2)/2,y+yy,(z1+z2)/2,L,.13,.16,0,angle);for(let t=0;t<=Math.ceil(L/.72);t++){const a=t/Math.ceil(L/.72);solid(brass,x1+dx*a,y+.55,z1+dz*a,.08,.86,.08);}}
 rail(g.minX+.10,g.minZ+.25,g.minX+.10,f.stairZ-2.12,high);
 rail(g.minX+.10,f.stairZ+2.12,g.minX+.10,g.maxZ-.25,high);
 rail(f.width-.10,f.back+.3,f.width-.10,f.stairZ-2.12,floor);
 rail(f.width-.10,f.stairZ+2.12,f.width-.10,north-12.3,floor);
 solid(stone,g.minX+1.15,(floor+high)/2,gz,.34,high-floor,gd);
 for(let z=g.minZ+1.7;z<g.maxZ;z+=4.9){
  solid(stone,g.minX+.45,(floor+high)/2,z,.70,high-floor,.70);
  solid(brass,g.minX+.45,high-.16,z,.92,.20,.92);
  solid(wood,g.minX+.38,high+.15,z,.92,.22,.92);
 }
 // Exterior masonry section. The upper gallery-facing side is open to
 // the central volume, not an exterior cliff or a visible sky box.
 const wallH=ceiling-floor;
 solid(stone,-f.width-.04,floor+.40,mid,.38,.8,D);
 solid(stone,-f.width-.04,floor+.8+(wallH-.8)/2,mid,.38,wallH-.8,D,0,0,true);
 solid(stone,g.maxX+.04,high+.40,gz,.38,.8,gd);
 solid(stone,g.maxX+.04,high+.8+(ceiling-high-.8)/2,gz,.38,ceiling-high-.8,gd,0,0,true);
 // Join the lower and upper gallery perimeter in a single enclosing shell.
 const rightFront=north-12.3;
 solid(stone,f.width+.02,floor+1.8,(f.lower+rightFront)/2,.38,3.6,f.lower-rightFront+.15,0,0,true);
 solid(stone,0,floor+.4,f.back,W+.3,.8,.38);
 solid(stone,0,floor+.8+(wallH-.8)/2,f.back,W+.3,wallH-.8,.38,0,0,true);
 for(const zz of [g.minZ,g.maxZ]){solid(stone,gx,high+.4,zz,gw+.2,.8,.38);solid(stone,gx,high+.8+(ceiling-high-.8)/2,zz,gw+.2,ceiling-high-.8,.38,0,0,true);solid(stone,(f.width+g.minX)/2,(floor+ceiling)/2,zz,g.minX-f.width+.25,ceiling-floor,.36,0,0,true);}
 for(const s of [-1,1]){
  const x=s*(f.width+2.26)/2,w=f.width-2.26;
  solid(stone,x,floor+.4,f.lower,w,.8,.35);solid(stone,x,floor+.8+(wallH-.8)/2,f.lower,w,wallH-.8,.35,0,0,true);
 }
 solid(stone,0,floor+4.1,f.lower,4.55,1.1,.44,0,0,true);
 // Segmented arch framing the stair mouth, with a gilded inner edge.
 for(const s of [-1,1]){
  solid(stone,s*2.1,floor+1.05,f.lower-.13,.45,2.1,.55,0,0,true);
  for(let j=0;j<5;j++){const a0=j*Math.PI/10,a1=(j+1)*Math.PI/10,x0=s*2.1*Math.cos(a0),x1=s*2.1*Math.cos(a1),y0=floor+2.1+1.7*Math.sin(a0),y1=floor+2.1+1.7*Math.sin(a1);
   const angle=Math.atan2(y1-y0,x1-x0);solid(stone,(x0+x1)/2,(y0+y1)/2,f.lower-.13,Math.hypot(x1-x0,y1-y0)+.05,.34,.52,angle,0,true);solid(brass,(x0+x1)/2,(y0+y1)/2,f.lower-.41,Math.hypot(x1-x0,y1-y0),.055,.065,angle,0,true);}
 }
 // Shared vaulted ceiling and weathered joint art, cut away in classic.
 solid(dark,(g.maxX-f.width)/2,ceiling+.13,mid,g.maxX+f.width+.35,.31,D+.15,0,0,true);
 for(let j=0;j<Math.ceil(wallH/.55);j++){const y=floor+.38+j*.54,cut=j>0;solid(dark,0,y,f.back+.201,W-.30,.022,.022,0,0,cut);for(let i=0;i<Math.ceil(W/1.5);i++)solid(dark,-f.width+.75+1.5*i+(j%2)*.30,y-.22,f.back+.203,.023,.43,.025,0,0,cut);}
 for(let z=f.lower-2;z>f.back+1;z-=5.8){solid(stone,-f.width+.3,ceiling-1.62,z,.70,3.10,.64,0,0,true);solid(wood,(g.maxX-f.width)/2,ceiling-.24,z,g.maxX+f.width,.34,.32,0,0,true);solid(brass,0,ceiling-.47,z,.72,.20,.72,0,0,true);}
 // Long, double-faced shelves with separately coloured spine rows,
 // structural posts, moulding and old solid oak cabinets. Static pieces
 // are merged by shared material so shelf count does not multiply draws.
 for(const b of f.boxes){
  const y0=b.y,dense=b.id.includes("dense-shelf");
  if(dense){
    const zoneId=(y0===high?"upper":"lower")+":"+(b.z<north-53?"rear":"front");
    if(!stackZones.has(zoneId))stackZones.set(zoneId,{id:zoneId,minX:b.x-b.w/2,maxX:b.x+b.w/2,minZ:b.z-b.d/2,maxZ:b.z+b.d/2,meshes:[]});
    stackZone=stackZones.get(zoneId);
    stackZone.minX=Math.min(stackZone.minX,b.x-b.w/2);stackZone.maxX=Math.max(stackZone.maxX,b.x+b.w/2);
    stackZone.minZ=Math.min(stackZone.minZ,b.z-b.d/2);stackZone.maxZ=Math.max(stackZone.maxZ,b.z+b.d/2);
  }else stackZone=null;
  if(b.id.includes("shelf")||b.id.includes("wallcase")){
   const horizontal=b.w>b.d,len=horizontal?b.w:b.d,levels=Math.max(4,Math.floor(b.h/.60)),spacing=(b.h-.24)/levels,count=dense?6:Math.max(5,Math.min(13,Math.floor(len/.42)));
   solid(wood,b.x,y0+b.h/2,b.z,b.w,b.h,b.d,0,0,false,0,{core:true,horizontal});
   for(const sx of [-1,1])solid(wood,b.x+(horizontal?sx*(b.w/2-.09):sx*(b.w/2+.02)),y0+b.h*.5,b.z+(horizontal?0:sx*.0),.14,b.h+.12,horizontal?b.d+.18:b.d+.08);
   for(let level=0;level<levels;level++){
    const y=y0+.18+level*spacing;solid(level%3===0?brass:wood,b.x,y,b.z,b.w+.15,.09,b.d+.15);
    for(const face of [-1,1])for(let k=0;k<count;k++){const u=(k+.5)/count-.5,spineH=spacing*(.60+.22*((k+level)%3)/2),m=[paper,wine,green,paper,wine][(k+level+(face===1?0:2))%5];if(dense&&horizontal&&(k+level)%6!==0){spine(m,b.x+u*b.w,y+.09+spineH/2,b.z+face*(b.d/2+.045),b.w/count*.84,spineH,face);}
      else solid(m,b.x+(horizontal?u*b.w:face*(b.w/2+.045)),y+.09+spineH/2,b.z+(horizontal?face*(b.d/2+.045):u*b.d),horizontal?b.w/count*.84:.115,spineH,horizontal?.115:b.d/count*.84,0,0,false,0,{spine:true});}
   }
   solid(brass,b.x,y0+b.h+.07,b.z,b.w+.22,.13,b.d+.22);solid(dark,b.x,y0+.10,b.z,b.w+.18,.14,b.d+.18);
   if(dense)for(const face of [-1,1]){solid(brass,b.x,y0+b.h-.08,b.z+face*(b.d/2+.10),.43,.16,.065);solid(dark,b.x,y0+b.h-.08,b.z+face*(b.d/2+.14),.30,.075,.018);}

  }else if(b.id.includes("trunk")){
   solid(wood,b.x,y0+b.h/2,b.z,b.w,b.h,b.d);for(const s of [-1,1])solid(brass,b.x+s*b.w*.27,y0+b.h/2,b.z,.12,b.h+.06,b.d+.08);solid(brass,b.x,y0+b.h*.74,b.z+b.d*.52,.22,.24,.07);solid(dark,b.x,y0+b.h*.70,b.z,b.w+.04,.07,b.d+.04);
  }else{
   solid(wood,b.x,y0+b.h-.07,b.z,b.w,.14,b.d);for(const sx of [-1,1])for(const sz of [-1,1])solid(wood,b.x+sx*(b.w/2-.14),y0+.40,b.z+sz*(b.d/2-.14),.17,.8,.17);
   solid(b.id==="forbidden-reading"?wine:green,b.x,y0+b.h+.04,b.z,.62,.08,.76);solid(paper,b.x,y0+b.h+.09,b.z,.52,.02,.66);
   solid(brass,b.x-b.w*.32,y0+b.h+.23,b.z+.15,.14,.36,.14);solid(amber,b.x-b.w*.32,y0+b.h+.45,b.z+.15,.11,.12,.11);
   solid(green,b.x+b.w*.27,y0+b.h+.07,b.z-.15,.38,.09,.52,.0,.12);
  }
 }
 stackZone=null;
 // Dusty webs are genuine original line geometry on the old stone and
 // bookcase corners. Multiple layers at different heights make their age
 // readable only in the immersive camera; no translucent full-screen pass.
 for(const sx of [-1,1])for(const zz of [f.back+.32,f.lower-3,f.lower-12,f.lower-20]){
  const x=sx*(f.width-.72),y=floor+4.9;for(let i=0;i<6;i++){const a=i*Math.PI/10;solid(ash,x+sx*.75*Math.cos(a),y-.75*Math.sin(a),zz,1.5,.014,.014,-sx*a,0,true);}
  for(let j=1;j<=4;j++)for(let i=0;i<5;i++){const a0=i*Math.PI/10,a1=(i+1)*Math.PI/10,r=.3*j,x0=x+sx*r*Math.cos(a0),x1=x+sx*r*Math.cos(a1),y0=y-r*Math.sin(a0),y1=y-r*Math.sin(a1);solid(ash,(x0+x1)/2,(y0+y1)/2,zz,Math.hypot(x1-x0,y1-y0),.013,.013,Math.atan2(y1-y0,x1-x0),0,true);}
 }
 for(const zz of [g.minZ+.45,g.maxZ-.4]){const x=g.maxX-.6,y=high+3.5;for(let i=0;i<6;i++)solid(ash,x-.6*Math.cos(i*Math.PI/10),y-.6*Math.sin(i*Math.PI/10),zz,1.2,.016,.015,i*Math.PI/10,0,true);}
 solid(brass,f.anchors.lamp.x,floor+.45,f.anchors.lamp.z,.27,.9,.27);solid(dark,f.anchors.lamp.x,floor+1.04,f.anchors.lamp.z,.32,.34,.32);solid(brass,f.anchors.lamp.x,floor+1.22,f.anchors.lamp.z,.39,.07,.39);
 solid(stone,2,floor+.43,f.anchors.echo.z-.55,.75,.86,.75);solid(brass,2,floor+.9,f.anchors.echo.z-.55,1,.10,1);
 // Dedicated, collision-free study alcoves. Inlaid floor marks are kept
 // flush and merged with existing room materials. Every viewing bay is
 // a genuine unobstructed rectangle, not a new object or invisible wall.
 for(const d of f.relics){
   const b=d.zone,x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2,w=b.maxX-b.minX,dep=b.maxZ-b.minZ,y=d.floor;
   const hue=d.id.endsWith("grimoire")?wine:d.id.endsWith("astrolabe")?green:dark;
   solid(dark,x,y+.025,z,w,.026,dep);solid(hue,x,y+.041,z,w-.16,.018,dep-.16);
   for(const edge of [-1,1]){
     solid(brass,x,y+.052,z+edge*(dep/2-.13),w-.24,.015,.045);
     solid(brass,x+edge*(w/2-.13),y+.052,z,.045,.015,dep-.24);
     for(const side of [-1,1])solid(brass,x+side*(w/2-.32),y+.055,z+edge*(dep/2-.32),.15,.015,.15,0,Math.PI/4);
   }
   // A small radial insignia identifies the exam spot from either camera.
   for(let i=0;i<8;i++){const a=i*Math.PI/4;solid(brass,x+.36*Math.cos(a),y+.055,z+.36*Math.sin(a),.18,.015,.045,0,-a);}
 }
 const merged=[];
 for(const {material,cut,zone,parts} of batches.values()){const mesh=Mesh.MergeMeshes(parts,true,true);if(mesh){mesh.name="forbidden-"+(cut?"shell-":"")+material.name;mesh.parent=root;mesh.material=material;mesh.isPickable=false;mesh.freezeWorldMatrix();merged.push(mesh);if(zone)zone.meshes.push(mesh);if(cut)shell.push(mesh);}}
 // Two shared meshes supply the winged books; rigid objects are purely
 // decorative, never harmful and never change quest/state/permissions.
 const coverSource=MeshBuilder.CreateBox("forbidden-flight-cover-source",{width:.62,height:.09,depth:.46},scene),pagesSource=MeshBuilder.CreateBox("forbidden-flight-pages-source",{width:.56,height:.09,depth:.40},scene);
 surfaces.map(coverSource,wine,0,0,0);surfaces.map(pagesSource,paper,0,0,0);coverSource.material=wine;pagesSource.material=paper;coverSource.isVisible=false;pagesSource.isVisible=false;coverSource.parent=root;pagesSource.parent=root;coverSource.isPickable=false;pagesSource.isPickable=false;
 // All flying-book centres stay at least 2.95m above their own
 // walkable floor. Even at the lowest bob, their cover stays >2.7m
 // high, clearing heads and guards. Paths follow actual clear aisles.
 const flightAnchors=[[-6.0,floor+2.95,f.north-15.5],[6.0,floor+3.05,f.north-24.6],[0,floor+3.3,f.north-28.2],[-8.9,floor+3.2,f.north-30.9],[24.1,high+2.95,f.north-17],[28.5,high+3.05,f.north-27.0],[24.0,high+3.15,f.north-32.0]];
 const flying=flightAnchors.map((a,i)=>{const cover=coverSource.createInstance("forbidden-enchanted-book-cover-"+i),pages=pagesSource.createInstance("forbidden-enchanted-book-pages-"+i);for(const m of [cover,pages]){m.parent=root;m.isVisible=true;m.isPickable=false;m.setEnabled(false);}return {a,cover,pages};});
 const lamp=MeshBuilder.CreateSphere("forbidden-lamp-mark",{diameter:.25,segments:5},scene);lamp.parent=root;lamp.material=amber;lamp.position.set(f.anchors.lamp.x,floor+1.4,f.anchors.lamp.z);
 const echoes=createDissipatioDisplay(scene,root);echoes.root.position.set(2,floor+1.05,f.anchors.echo.z-.55);
 const relicWorld=mountForbiddenRelics(scene,root,f.relics,{paper,brass,wood,wine,green,amber,dark});
 const guards=[];
 // Distinct, animated low-poly patrol silhouettes with no added lights.
 const guardMats=[mat("keeper-cloak","#715541"),mat("librarian-cloak","#42606b"),mat("rosto","#c39c77"),mat("hair","#685545")];
 for(const [i,name] of ["Breno Fendral · Zelador","Elina Cendral · Bibliotecária"].entries()){
  const node=new TransformNode("forbidden-guard-"+i,scene);node.parent=root;
  function place(mesh,m,x,y,z){mesh.parent=node;mesh.position.set(x,y,z);mesh.material=m;return mesh;}
  function part(id,m,w,h,d,x,y,z){return place(MeshBuilder.CreateBox(id,{width:w,height:h,depth:d},scene),m,x,y,z);}
  function sphere(id,m,x,y,z,w,h,d){const mesh=MeshBuilder.CreateSphere(id,{diameter:1,segments:7},scene);mesh.scaling.set(w,h,d);return place(mesh,m,x,y,z);}
  function taper(id,m,x,y,z,dt,db,h,depth=1){const mesh=MeshBuilder.CreateCylinder(id,{diameterTop:dt,diameterBottom:db,height:h,tessellation:8},scene);mesh.scaling.z=depth;return place(mesh,m,x,y,z);}
  taper("coat",guardMats[i],0,.93,0,.60,i===0?.48:.67,.78,.73);
  sphere("head",guardMats[2],0,1.53,0,.37,.42,.36);
  sphere("hair",guardMats[3],0,1.71,-.018,.39,.19,.39);
  if(i===1)sphere("bun",guardMats[3],0,1.73,-.15,.20,.24,.24);
  for(const s of [-1,1]){sphere("eye",dark,s*.073,1.57,.164,.039,.049,.024);if(i===1)part("spectacle",brass,.105,.016,.018,s*.073,1.60,.18);const arm=taper("arm",guardMats[i],s*.32,1.0,0,.18,.13,.52);arm.rotation.z=s*.16;sphere("hand",guardMats[2],s*.36,.71,.0,.15,.17,.15);}
  part("coat-front",brass,.045,.45,.025,0,.98,.236);
  for(const y of [.89,1.04,1.19])sphere("coat-button",brass,0,y,.23,.065,.065,.03);
  const legs=[taper("leg",dark,-.15,.34,0,.16,.13,.52),taper("leg",dark,.15,.34,0,.16,.13,.52)];
  for(const s of [-1,1])sphere("boot",wood,s*.15,.12,.055,.18,.21,.29);
  // Merge all rigid parts by existing material; keep only legs separate
  // for cheap locomotion. Guard detail consumes a handful of draw calls.
  const grouped=new Map();
  for(const mesh of node.getChildMeshes(false).filter(m=>!legs.includes(m))){if(!grouped.has(mesh.material))grouped.set(mesh.material,[]);grouped.get(mesh.material).push(mesh);}
  for(const [material,parts] of grouped)if(parts.length>1){const merged=Mesh.MergeMeshes(parts,true,true);if(merged){merged.parent=node;merged.material=material;merged.isPickable=false;}}
  guards.push({node,legs,name,x:0,z:0,fx:1,fz:0});
 }
 let prior=null,patrolTime=0,lastUpdate=null,visibleSector=true;
 function refresh(r){lamp.setEnabled((r?.stage??0)>=2);if((r?.stage??0)>=3)echoes.restoreCleared(true);else echoes.restoreCleared(false);prior=r;}
 refresh(record);
 return {layout:f,refresh,guards,echoes,relicStatus:relicWorld.status,inspectRelic:relicWorld.inspect,animateEcho(receipt,now,r){prior=r;lamp.setEnabled(true);return echoes.begin(receipt,now);},meshes:merged,stackStatus:()=>Array.from(stackZones.values(),z=>({id:z.id,batches:z.meshes.length,active:z.meshes.filter(m=>m.isEnabled()).length})),isSectorVisible:()=>visibleSector,flyingStatus:()=>({count:flying.length,minHeadClearance:Math.min(...flying.map(b=>b.a[1]-(b.a[0]>=g.minX?high:floor)-.18-.05)),active:flying.filter(b=>b.cover.isEnabled()&&b.cover.isVisible).length,visibleMeshes:scene.getActiveMeshes().data.slice(0,scene.getActiveMeshes().length).filter(m=>m?.name?.startsWith("forbidden-enchanted-book")).length,positions:flying.map(b=>b.cover.position.asArray())}),update(position,camera,now,r){if(r!==prior)refresh(r);const near=camera?.mode===0;
   // The large annex is never processed while exploring the distant main
   // Library. Keep the opening and both levels visible from the genuine
   // doorway or inside; suspend decorative patrol/flight animation outside.
   const shown=inForbidden(f,position.x,position.z)||position.z<f.north+(near?9:20);
   if(shown!==visibleSector){visibleSector=shown;root.setEnabled(shown);}
   if(!shown){lastUpdate=now;return;}
   for(const m of shell)m.setEnabled(near);
   // Group static archive rows into four shared-material spatial batches.
   // The original mission area remains visible; remote rear stacks are
   // disabled only outside a conservative viewing distance.
   for(const zone of stackZones.values()){
      const dx=Math.max(0,zone.minX-position.x,position.x-zone.maxX),dz=Math.max(0,zone.minZ-position.z,position.z-zone.maxZ);
      const show=Math.hypot(dx,dz)<(near?27:37);
      for(const mesh of zone.meshes)if(mesh.isEnabled(false)!==show)mesh.setEnabled(show);
   }
   patrolTime+=lastUpdate===null?0:Math.min(.05,Math.max(0,(now-lastUpdate)*.001));lastUpdate=now;const t=patrolTime;for(let i=0;i<guards.length;i++){const g=guards[i],phase=t*.42+i*2.15,x=Math.sin(phase)*5.8,z=f.north-(i===0?15.7:20.3);g.x=x;g.z=z;g.fx=Math.cos(phase)>=0?1:-1;g.fz=0;g.node.position.set(x,floor,z);g.node.rotation.y=g.fx*Math.PI/2;g.legs[0].rotation.x=.38*Math.sin(t*8+i);g.legs[1].rotation.x=-g.legs[0].rotation.x;g.node.setEnabled(inForbidden(f,position.x,position.z));}
   for(let i=0;i<flying.length;i++){const b=flying[i],distance=Math.hypot(position.x-b.a[0],position.z-b.a[2]),visible=inForbidden(f,position.x,position.z)&&(near?distance<15:distance<23);b.cover.setEnabled(visible);b.pages.setEnabled(visible);if(!visible)continue;const phase=t*(.72+i*.035)+i*1.7,x=b.a[0]+Math.sin(phase)*.92,y=b.a[1]+Math.sin(phase*1.3)*.18,z=b.a[2]+Math.cos(phase)*.52;const roll=.24*Math.sin(phase*2.4);b.cover.position.set(x,y,z);b.pages.position.set(x,y+.077,z);b.cover.rotation.set(.17*Math.sin(phase),phase*.52,roll);b.pages.rotation.copyFrom(b.cover.rotation);}
   relicWorld.update(position,near,t,inForbidden(f,position.x,position.z));
   echoes.update(now);
 },dispose(){echoes.dispose();root.dispose(false,false);relicWorld.dispose();for(const m of materials)m.dispose();surfaces.dispose();}};
}
