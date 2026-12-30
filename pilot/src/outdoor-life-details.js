// Additive visual-only specimens. Every ground object is anchored to an existing
// solid fixture or inaccessible water; no gameplay actors/collision are changed.
import {Color3,Mesh,StandardMaterial,VertexData,Matrix,Quaternion,Vector3} from "@babylonjs/core";
import {RESERVE_FIXTURES,ORNAMENTAL_LAKE as lake} from "./garden-reserve-plan.js";
import {wings} from "./reserve-wings.js";
import {gardenAnnexes} from "./garden-expansion.js";

export const OUTDOOR_DETAIL_BUDGET=Object.freeze({groups:4,triangles:5200,instances:120,radius:21,updateMs:100});
export function outdoorLifePlan(greenhouses){
 const items=[];const add=(kind,zone,x,y,z,scale=1,angle=0,extra={})=>items.push(Object.freeze({id:"garden-life-"+items.length,kind,zone,x,y,z,scale,angle,...extra}));
 for(const g of greenhouses){
   for(const s of [-1,1])for(const [i,z] of [-4.35,-1.5,1.4].entries())add("hanging","garden",g.x+s*3.86,2.03,z,.74,s*Math.PI/2,{owner:g.id,phase:i});
   for(const side of [-1,1])for(const z of [-3.2,.15])add("trellis","garden",g.x+side*4.035,.52,z,.68,side*Math.PI/2,{owner:g.id,role:"wall-trellis"});
   for(const [i,z] of [-7,-.7].entries())add("bird","garden",g.x,4.85,z,.76,i*1.3,{owner:g.id,phase:i,radius:2.4});
 }
 for(const a of gardenAnnexes){
   for(const s of [-1,1])for(const [i,z] of [-19,-16.2,-13.4,-10.6].entries())add("hanging","garden",a.x+s*4.39,2.35,z,.92,s*Math.PI/2,{owner:a.id,phase:i});
   for(const side of [-1,1])for(const z of [-17.6,-14.8,-12])add("trellis","garden",a.x+side*4.45,.48,z,.90,side*Math.PI/2,{owner:a.id,role:"wall-trellis"});
   for(const z of [-22.8,-24.6])add("bird","garden",a.x,3.2,z,.83,a.x*.07,{owner:a.id,radius:3.7});
 }
 for(const p of RESERVE_FIXTURES){
   const zone=p.z<-43.4?"lake":"reserve";
   if(p.kind==="bed")for(const dx of [-1.65,-.55,.55,1.65])for(const dz of [-1.16,0,1.16])add("flora",zone,p.x+dx,.417,p.z+dz,.49+.10*(Math.abs(dx*10+dz*7)%3),dx*2+dz,{owner:p.id,anchor:p,role:"specimen"});
   if(p.kind==="bed"){for(const dx of [-1.82,1.82])for(const dz of [-.58,.58])add("flora",zone,p.x+dx,.417,p.z+dz,.51,dx+dz,{owner:p.id,anchor:p,role:"border-plant",stretch:[.72,.68,1.16]});for(const dx of [-.95,.95])for(const dz of [-1.31,1.31])add("flora",zone,p.x+dx,.417,p.z+dz,.50,dx+dz,{owner:p.id,anchor:p,role:"border-plant",stretch:[1.12,.56,.7]});}
   if(p.kind==="tree"){for(let j=0;j<4;j++){const a=j*Math.PI/2+.5;add("flora",zone,p.x+Math.cos(a)*.42,.48,p.z+Math.sin(a)*.42,.75,a,{owner:p.id,anchor:p,role:"tree-underplant",stretch:[1.15,.46,1.1]});}}
   if(p.kind==="tree")for(let i=0;i<6;i++){const a=i*Math.PI/3;add("flora",zone,p.x+Math.cos(a)*.86,2.76+(i%2)*.4,p.z+Math.sin(a)*.86,.65,a,{owner:p.id,role:"moving-leaf"});}
 }
 for(const w of wings){
   const zone=w.side<0?"west":"east";
   for(const [i,p] of w.items.entries()){
     if(p.kind==="tree"){const h=w.side<0?4.8+i*.44:3.2+i*.28;for(let j=0;j<4;j++){const a=j*Math.PI/2;add("flora",zone,p.x+Math.cos(a)*1.16,h-.1+(j%2)*.65,p.z+Math.sin(a)*1.16,.86,a,{role:"moving-leaf",owner:w.id+"-tree-"+i});}}
     if(p.kind==="collection"){
       for(const dz of [-.81,0,.81])for(const dx of [-1.39,-.87,-.34,.34,.87,1.39])add("flora",zone,p.x+dx,.567,p.z+dz,.36+Math.abs(dx*7%2)*.09,dx+dz,{role:"specimen",owner:w.id+"-collection-"+i,anchor:p});
       for(const dx of [-1.38,1.38])add("flora",zone,p.x+dx,.567,p.z+.43,.42,dx,{role:"specimen",owner:w.id+"-collection-"+i,anchor:p});
     }
   }
   for(const z of [-41.5,-38.5,-34.5,-31])add("hanging",zone,w.side*33.83,.46,z,.82,w.side*Math.PI/2,{owner:w.id,role:"perimeter-pot"});
   for(let i=0;i<4;i++)add("bird",zone,w.side*(18+i*4),4.7+i*.4,-36.4,.8,i*2,{owner:w.id,radius:2.7});
 }
 for(const s of [-1,1]){for(const z of [-41,-39,-31.6,-30])add("hanging","reserve",s*13.33,1.09,z,.86,s*Math.PI/2,{owner:"reserve-rail",role:"perimeter-pot"});for(const z of [-47,-49.5,-53.5,-56])add("hanging","lake",s*13.34,1.09,z,.95,s*Math.PI/2,{owner:"lake-rail",role:"perimeter-pot"});for(const z of [-48.9,-52.1,-55.3])add("lily","lake",s*3.1,lake.surfaceY+.023,z,.62,z,{owner:lake.id,role:"water-flower",stretch:[1.1,1.35,.8]});}
 for(const s of [-1,1])for(const x of [3.8,6.65])for(const z of [-47.5,-50.5,-53.9,-56.2])add("lily","lake",s*x,lake.surfaceY+.021,z,.77+.07*(Math.abs(z)%3),x+z,{owner:lake.id});
 for(let i=0;i<4;i++)add("bird","reserve",(i-1.5)*5,3.9+i*.18,-36.2,.88,i*2,{owner:"reserve",radius:2.7});
 for(let i=0;i<4;i++)add("bird","lake",(i%2?1:-1)*5,4.1+(i%2)*.3,-48-i*2.4,.82,i*2,{owner:"lake",radius:2.8});
 return Object.freeze(items);
}
function shape(kind){
 const positions=[],colors=[],indices=[],normals=[];
 const tri=(a,b,c,hex)=>{const index=positions.length/3;positions.push(...a,...b,...c);indices.push(index,index+1,index+2);const col=Color3.FromHexString(hex);for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b,1);};
 const faceted=(x,y,z,r,h,hex,n=5)=>{for(let i=0;i<n;i++){const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;tri([x,y+h,z],[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],hex);}};
 const leaf=(angle,h,r,hex)=>{const x=Math.cos(angle),z=Math.sin(angle),a=[0,h,0],b=[x*r*.52-z*.10,h+.14,z*r*.52+x*.10],c=[x*r,h+.27,z*r],d=[x*r*.51+z*.13,h+.12,z*r*.51-x*.13],ridge=[x*r*.50,h+.21,z*r*.50];tri(a,b,ridge,hex);tri(b,c,ridge,hex);tri(c,d,ridge,"#507D55");tri(d,a,ridge,"#6FA166");};
 if(kind==="flora"||kind==="hanging"){
   if(kind==="hanging"){faceted(0,0,0,.24,-.25,"#AA7754",7);faceted(0,.012,0,.25,.09,"#7A5939",7);faceted(0,-.15,0,.18,-.32,"#8F6644",7);}
   for(let i=0;i<4;i++)leaf(i*Math.PI/2,.03+(i%2)*.09,.29,i%2?"#80A76E":"#557F51");
   faceted(0,.22,0,.035,.34,"#587A4E",4);faceted(0,.42,0,.12,.14,"#D9B486",5);
 }else if(kind==="trellis"){
   const beam=(x,y,z,w,h,d,hex)=>{const a=[x-w/2,y-h/2,z-d/2],b=[x+w/2,y-h/2,z-d/2],c=[x+w/2,y+h/2,z-d/2],dd=[x-w/2,y+h/2,z-d/2],e=[a[0],a[1],z+d/2],f=[b[0],b[1],z+d/2],g=[c[0],c[1],z+d/2],hh=[dd[0],dd[1],z+d/2];for(const [p,q,r,t] of [[a,b,c,dd],[e,hh,g,f],[a,e,f,b],[dd,c,g,hh],[a,dd,hh,e],[b,f,g,c]]){tri(p,q,r,hex);tri(p,r,t,hex);}};
   for(const x of [-.34,.34])beam(x,.65,0,.052,1.30,.052,"#78634A");for(const y of [.19,.61,1.03])beam(0,y,0,.73,.048,.048,"#A18C60");
   for(const [i,x] of [-.23,.05,.23,-.14].entries()){const y=.25+i*.25;leaf(i*2.4,y,.23,i%2?"#82A86A":"#668F57");faceted(x,y+.13,.085,.071,.13,i%2?"#D2A578":"#B8C789",5);}
 }else if(kind==="lily"){
   faceted(0,0,0,.30,.018,"#548D62",7);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;tri([0,.035,0],[Math.cos(a)*.13,.12,Math.sin(a)*.13],[Math.cos(a+.65)*.13,.09,Math.sin(a+.65)*.13],i%2?"#E6B7BC":"#FFF0DB");}faceted(0,.04,0,.045,.095,"#D7A95C");
 }else {
   const head=[0,.09,.32],tail=[0,.03,-.28],left=[-.08,0,.04],right=[.08,0,.04],back=[0,.13,.05],belly=[0,-.07,.05];
   tri(head,left,back,"#617A83");tri(head,back,right,"#819D9C");tri(tail,back,left,"#52696F");tri(tail,right,back,"#789398");tri(head,belly,left,"#B5AC89");tri(head,right,belly,"#C3B68E");tri(tail,left,belly,"#70888C");tri(tail,belly,right,"#607D87");
   for(const s of [-1,1]){const root=[s*.055,0,.08],tip=[s*.48,.13,-.12],bend=[s*.24,.10,.02],end=[s*.18,-.025,-.22];tri(root,bend,tip,"#90ACAC");tri(root,tip,end,"#526E7B");tri(root,end,bend,"#75959C");}
   const beak=[0,.075,.42];tri(head,[-.04,.04,.29],beak,"#BE9858");tri(head,beak,[.04,.04,.29],"#D5B46F");
 }
 VertexData.ComputeNormals(positions,indices,normals);return {positions,colors,indices,normals,triangles:indices.length/3};
}
const prefabs=Object.fromEntries(["flora","hanging","lily","bird","trellis"].map(k=>[k,shape(k)]));
export function createOutdoorLifeDetails(scene,parent,greenhouses){
 const records=outdoorLifePlan(greenhouses),meshes=new Map(),buffers=new Map();let material=null,last=-Infinity,key="",active=[],disposed=false,stats={groups:0,instances:0,triangles:0,residentMeshes:0,materials:0,animationUpdates:0};
 const pos=new Vector3(),scale=new Vector3(),rot=new Quaternion(),matrix=new Matrix();
 function clear(){for(const mesh of meshes.values())mesh.dispose(false,false);meshes.clear();buffers.clear();material?.dispose();material=null;key="";last=-Infinity;active=[];stats={...stats,groups:0,instances:0,triangles:0,residentMeshes:0,materials:0};}
 function instantiate(kind){if(!material){material=new StandardMaterial("Jardins • vida ornamental",scene);material.diffuseColor=Color3.White();material.specularColor=new Color3(.10,.08,.075);material.backFaceCulling=false;}
  const mesh=new Mesh("Jardins • vida "+kind,scene),vd=new VertexData();Object.assign(vd,prefabs[kind]);vd.applyToMesh(mesh);mesh.parent=parent;mesh.material=material;mesh.useVertexColors=true;mesh.isPickable=false;mesh.checkCollisions=false;meshes.set(kind,mesh);return mesh;}
 function eligible(p,position,chunks){return (p.zone==="garden"?position.z>-29.3:chunks.includes(p.zone))&&Math.hypot(position.x-p.x,position.z-p.z)<=OUTDOOR_DETAIL_BUDGET.radius;}
 return {update(position,chunks=[],now=performance.now()){
   if(disposed||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)){if(!disposed)clear();return;}
   if(now-last<OUTDOOR_DETAIL_BUDGET.updateMs)return;last=now;
   const chosen=records.filter(p=>eligible(p,position,chunks)).sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z));
   const next=[],activeKinds=new Set();let triangles=0;const take=p=>{const n=prefabs[p.kind].triangles;if(next.length>=OUTDOOR_DETAIL_BUDGET.instances||triangles+n>OUTDOOR_DETAIL_BUDGET.triangles||(!activeKinds.has(p.kind)&&activeKinds.size>=OUTDOOR_DETAIL_BUDGET.groups))return;next.push(p);activeKinds.add(p.kind);triangles+=n;};
   // Keep all nearby visual families represented (including birds) before filling by distance.
   for(const kind of new Set(chosen.map(p=>p.kind))){const p=chosen.find(p=>p.kind===kind);take(p);}
   const picked=new Set(next.map(p=>p.id));for(const p of chosen)if(!picked.has(p.id))take(p);
   const nextKey=next.map(p=>p.id).sort().join("|");const changed=nextKey!==key;key=nextKey;if(changed)active=next;
   const time=now*.001;
   for(const kind of Object.keys(prefabs)){
     const entries=active.filter(p=>p.kind===kind);
     if(!entries.length){if(meshes.has(kind)){meshes.get(kind).dispose(false,false);meshes.delete(kind);buffers.delete(kind);}continue;}
     const mesh=meshes.get(kind)??instantiate(kind),existing=buffers.get(kind),buffer=existing?.length===entries.length*16?existing:new Float32Array(entries.length*16),reuse=buffer===existing&&mesh.thinInstanceCount===entries.length,matrices=reuse?mesh.thinInstanceGetWorldMatrices():null;
     for(const [i,p] of entries.entries()){
       const t=time*.7+p.angle,flight=kind==="bird";let x=p.x,z=p.z,y=p.y;
       if(flight){x+=Math.sin(t)*p.radius;z+=Math.cos(t)*p.radius*.42;y+=Math.sin(t*2)*.29;}
       pos.set(x,y,z);const stretch=p.stretch??(kind==="flora"?[.85+Math.abs(Math.sin(p.angle))*.3,.82+Math.abs(Math.cos(p.angle))*.45,.86+Math.abs(Math.cos(p.angle))*.22]:[1,1,1]);scale.set(p.scale*stretch[0],p.scale*stretch[1],p.scale*stretch[2]);
       Quaternion.RotationYawPitchRollToRef(flight?Math.atan2(Math.cos(t),-Math.sin(t)*.42):p.angle,flight?Math.sin(t*2)*.12:kind==="trellis"?0:Math.sin(t*1.6+i)*.045,flight?Math.cos(t)*.22:kind==="trellis"?0:Math.sin(t*1.1+i)*.085,rot);
       const destination=reuse?matrices[i]:matrix;Matrix.ComposeToRef(scale,rot,pos,destination);if(reuse)mesh.thinInstanceSetMatrixAt(i,destination,false);else destination.copyToArray(buffer,i*16);
     }
     if(!reuse){mesh.thinInstanceSetBuffer("matrix",buffer,16,false);buffers.set(kind,buffer);}
     else mesh.thinInstanceBufferUpdated("matrix");
     mesh.thinInstanceRefreshBoundingInfo();
   }
   if(meshes.size===0&&material){material.dispose();material=null;}
   stats={groups:meshes.size,instances:active.length,triangles, residentMeshes:meshes.size,materials:material?1:0,animationUpdates:stats.animationUpdates+1};
 },snapshot:()=>({...stats}),records,dispose(){if(disposed)return;clear();disposed=true;}};
}
