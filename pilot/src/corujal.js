import {AERIAL_PORTALS,cutAerialPortals} from "./aerial-bridge-geometry.js";
import {styleColorsFor} from "./aurora-style-cards.js";
import {CORUJALUME_MARKS} from "./creature-encounter.js";
// Original tower annex. No new spells, pet, correspondence, or calendar grants.
// Three physical levels use a non-overlapping heightfield, so the existing
// X/Z save and deterministic player collision remain authoritative.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,RawTexture,Texture,VertexBuffer,VertexData} from "@babylonjs/core";
import {academicArrivalComplete} from "./academic-sectors.js";
export const CORUJAL_ID="messenger-tower";
export const CORUJAL_LABEL="Torre dos Mensageiros · Corujal";
export const CORUJAL_PARENT="academic-floor-2";
export const CORUJAL_LINK=Object.freeze({id:"corujal-link",label:"Torre dos Mensageiros · Corujal",x:-18.8,z:-8.6,radius:1.5,kind:"corujal-link"});
const rect=(minX,maxX,minZ,maxZ)=>Object.freeze({minX,maxX,minZ,maxZ});
const box=(id,x,z,w,d)=>Object.freeze({id,...rect(x-w/2,x+w/2,z-d/2,z+d/2)});
const contains=(r,x,z,m=0)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
const level1=rect(-11,-3.0,-8,10),level2=rect(3,11,1,10),level3=rect(3,11,-14,-6);
const flight1=rect(-3.5,3.5,5,9),flight2=rect(5,9,-6.5,1.5);
const legacyWalkable=Object.freeze([level1,level2,level3,flight1,flight2,rect(-4,4,5,9),rect(5,9,-7,2)]);
// Two genuine half-turn stairways in separate external tower bays. Each
// footprint is unique in X/Z; the existing portable save needs no new height
// field and neither old stairway nor permissions is replaced.
export const CORUJAL_CURVES=Object.freeze([
 Object.freeze({id:'corujal-curved-south',cx:0,cz:9.65,radius:7,halfWidth:1.42,startY:0,orientation:'south'}),
 Object.freeze({id:'corujal-curved-east',cx:10.65,cz:-2.4,radius:6,halfWidth:1.42,startY:3,orientation:'east'})
]);
export const CORUJAL_CURVE_STEPS=18;
export function corujalCurvePoint(c,theta,r=c.radius){
 return c.orientation==='south'?{x:c.cx-r*Math.cos(theta),z:c.cz+r*Math.sin(theta)}:{x:c.cx+r*Math.sin(theta),z:c.cz+r*Math.cos(theta)};
}
function curveCoordinates(c,x,z){
 const dx=x-c.cx,dz=z-c.cz,u=c.orientation==='south'?-dx:dz,v=c.orientation==='south'?dz:dx;
 if(v<0)return null;return {theta:Math.atan2(v,u),r:Math.hypot(u,v)};
}
function curveAt(x,z,margin=.34){
 for(const c of CORUJAL_CURVES){const q=curveCoordinates(c,x,z);if(q&&Math.abs(q.r-c.radius)<=c.halfWidth-margin)return {c,...q};}return null;
}
// Map approximation: small tiles tracing the real annulus, not a fake
// rectangular room. Exact collision below remains authoritative.
const curveMapTiles=CORUJAL_CURVES.flatMap(c=>Array.from({length:37},(_,i)=>{const p=corujalCurvePoint(c,i*Math.PI/36);return rect(p.x-.91,p.x+.91,p.z-.91,p.z+.91);}));
const walkable=Object.freeze([...legacyWalkable,...curveMapTiles]);
const obstacles=Object.freeze([box("registry", -9.3,-5.4,1.9,1.0),box("parcel-shelves",-9.7,2.3,1.8,3.1),
 box("middle-table",9.6,6.3,1.9,2.1),box("perch-west",3.85,-11.3,1.2,3.0),box("perch-east",10.15,-11.3,1.2,3.0),box("feed-bin",7,-12.5,2.0,1.0)]);
const entry=Object.freeze({x:-7,z:7}),exit=Object.freeze({id:"corujal-exit",label:"Voltar à orientação",x:-7,z:8.8,radius:1.6,kind:"corujal-return"});
const actors=Object.freeze([exit,Object.freeze({id:"corujal-desk",label:"Vestíbulo dos Mensageiros",x:-7,z:-4.8,radius:1.5,kind:"corujal-info",message:"Vestíbulo de circulação e armazenamento. A correspondência e sua eventual entrega não fazem parte desta etapa."}),
 Object.freeze({id:"corujal-middle",label:"Galeria de preparação",x:7,z:5,radius:1.45,kind:"corujal-info",message:"Galeria intermediária. Suba a segunda escadaria para observar as corujas; os objetos ficam no lugar."}),
 Object.freeze({id:"corujal-perch",label:"Corujal",x:7,z:-9,radius:1.6,kind:"corujal-info",message:"Quatro corujas alternam voos curtos e descanso nos poleiros. São habitantes do Corujal, não companheiros recrutáveis."})]);
const rooms=Object.freeze([
 Object.freeze({id:"corujal-vestibule",label:"Patamar 1 · Vestíbulo",bounds:level1,x:-7,z:0,height:0}),
 Object.freeze({id:"corujal-gallery",label:"Patamar 2 · Galeria",bounds:level2,x:7,z:5,height:3}),
 Object.freeze({id:"corujal-perches",label:"Patamar 3 · Corujal",bounds:level3,x:7,z:-10,height:6})
]);
export const corujalPlan=Object.freeze({id:CORUJAL_ID,label:CORUJAL_LABEL,bounds:rect(-11.6,18.67,-14.6,18.67),walkable,obstacles,entry,actors,rooms,anchors:Object.freeze(Object.fromEntries([...actors.map(a=>[a.id,a]),["entrance",entry]]))});
export function canEnterCorujal(state){
 const permanent=Array.isArray(state?.permanentPermissions)?state.permanentPermissions:[];
 return academicArrivalComplete(state)&&permanent.includes("academic-floor-4")&&permanent.includes("academic-floor-6")&&!state?.temporaryRestrictions?.includes(CORUJAL_ID);
}
export function corujalBlocked(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return true;
 return (!legacyWalkable.some(r=>contains(r,x,z,.34))&&!curveAt(x,z))||obstacles.some(r=>contains(r,x,z,-.34));
}
export function canRestoreCorujalPosition(state,x,z){return canEnterCorujal(state)&&!corujalBlocked(x,z);}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function corujalHeight(x,z){
 const curved=curveAt(x,z,0);if(curved&&!legacyWalkable.some(r=>contains(r,x,z,.34)))return curved.c.startY+3*curved.theta/Math.PI;
 if(x< -3)return 0;
 if(z>=5&&x<=3)return clamp((x+3)*.5,0,3);
 if(z>1)return 3;
 return clamp(3+(1-z)*3/7,3,6);
}
export function corujalLocation(x,z){
 const matching=rooms.find(r=>contains(r.bounds,x,z,.02));return matching?{id:matching.id,label:matching.label}:{id:"corujal-stair",label:"Escadaria do Corujal"};
}
export const OWL_FLIGHT_MS=4400;
export function owlFlightPose(perch,t){
 t=clamp(Number.isFinite(t)?t:0,0,1);
 const direction=perch.x<7?1:-1,arc=Math.sin(Math.PI*t),s=arc*arc;
 const baseYaw=direction*Math.PI/2,ds=2*arc*Math.cos(Math.PI*t)*Math.PI;
 const dx=direction*2.55*ds,dz=-.45*ds+.28*(2*Math.PI*Math.cos(2*Math.PI*t)*arc+Math.PI*Math.sin(2*Math.PI*t)*Math.cos(Math.PI*t));
 const direct=Math.hypot(dx,dz)>.00001?Math.atan2(dx,dz):baseYaw;
 const turn=clamp((t-.80)/.20,0,1),smooth=turn*turn*(3-2*turn),yaw=direct+Math.atan2(Math.sin(baseYaw-direct),Math.cos(baseYaw-direct))*smooth;
 // An arcing, bounded loop over the clear upper aisle toward its window;
 // at both endpoints position and direction return exactly to the perch.
 return {x:perch.x+direction*2.55*s,z:perch.z-.45*s+.28*Math.sin(2*Math.PI*t)*arc,y:7.53+1.72*arc,
  wing:arc*(.69+.66*Math.sin(t*2*Math.PI*12)),yaw,pitch:.10*Math.sin(2*Math.PI*t),phase:t===0||t===1?"perched":t<.19?"takeoff":t>.79?"landing":"flight"};
}
function surfaceTexture(scene,kind){
 const n=128,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=(y*n+x)*4,noise=((x*73+y*151+x*y*19)%37)/37;
   const grain=kind==="wood"?Math.sin(y*.49+Math.sin(x*.14)*1.8)*12+Math.sin(y*.16+x*.035)*7:Math.sin(x*.23+y*.19)*9+Math.sin(x*.67-y*.39)*5;
   const row=Math.floor(y/32),brickX=(x+(row%2)*16)%32,brickY=y%32;
   const seam=kind==="wood"&&y%32<1?15:kind==="stone"?(Math.min(brickX,32-brickX,brickY,32-brickY)<2?37:Math.min(brickX,32-brickX,brickY,32-brickY)<4?13:0):0;
   const v=clamp(Math.round(221+grain+noise*17-seam),165,255);
   data[i]=v;data[i+1]=v;data[i+2]=v;data[i+3]=255;
 }
 const texture=RawTexture.CreateRGBATexture(data,n,n,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);
 texture.wrapU=texture.wrapV=Texture.WRAP_ADDRESSMODE;texture.uScale=texture.vScale=2;return texture;
}
export function makeCorujal(scene,{reducedMotion=false,aerialBridgeOpen=false,aerialPortals=null}={}){
 const root=new TransformNode(CORUJAL_ID,scene),materials=[],textures=[],buckets=new Map(),cutawayBuckets=new Map(),ceilingBuckets=new Map();
 const mat=(name,hex,em=0)=>{const m=new StandardMaterial(CORUJAL_ID+"-"+name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=new Color3(.09,.09,.08);if(em)m.emissiveColor=m.diffuseColor.scale(em);materials.push(m);buckets.set(m,[]);cutawayBuckets.set(m,[]);ceilingBuckets.set(m,[]);return m;};
 const [stoneTone,darkTone,woodTone,brassTone]=styleColorsFor(CORUJAL_ID);
 const stone=mat("stone",stoneTone),edge=mat("trim","#B7A07B"),wood=mat("oak",woodTone),dark=mat("slate",darkTone),brass=mat("brass",brassTone),glass=mat("glass","#8DC3CE",.14),white=mat("ivory","#E6D9BF"),brown=mat("plumage","#8B7058"),eye=mat("eye","#222D38"),straw=mat("straw","#C6A568"),lamp=mat("amber-lantern","#FFD091",.38);
 for(const [m,kind] of [[wood,"wood"],[stone,"stone"]]){const t=surfaceTexture(scene,kind);m.diffuseTexture=t;textures.push(t);}

 function part(m,x,y,z,w,h,d,ry=0,cutaway=false){const b=MeshBuilder.CreateBox("corujal-piece",{width:w,height:h,depth:d},scene);b.position.set(x,y,z);b.rotation.y=ry;b.material=m;(cutaway==="ceiling"?ceilingBuckets:cutaway?cutawayBuckets:buckets).get(m).push(b);return b;}
 function round(m,x,y,z,dt,db,h,n=10,upper=false){const b=MeshBuilder.CreateCylinder("corujal-round",{diameterTop:dt,diameterBottom:db,height:h,tessellation:n},scene);b.position.set(x,y,z);b.material=m;(upper?cutawayBuckets:buckets).get(m).push(b);return b;}
 function rim(m,x,y,z,d,thickness,n=10,upper=false){const b=MeshBuilder.CreateTorus("corujal-rim",{diameter:d,thickness,tessellation:n},scene);b.position.set(x,y,z);b.material=m;(upper?cutawayBuckets:buckets).get(m).push(b);return b;}
 function slant(m,x,y,z,w,h,d,rz,upper=false){const b=part(m,x,y,z,w,h,d,0,upper);b.rotation.z=rz;return b;}
 function bundle(x,y,z,w,d,angle=0){part(white,x,y+.055,z,w,.11,d,angle);part(edge,x,y+.12,z,w*.95,.035,d*.92,angle);part(dark,x,y+.143,z,.045,.024,d+.015,angle);part(dark,x,y+.145,z,w+.015,.024,.045,angle);round(brass,x,y+.169,z,.12,.12,.045,6);}
 function crate(x,y,z,w,h,d){part(wood,x,y+h/2,z,w,h,d);for(const side of [-1,1]){part(edge,x+side*(w/2-.07),y+h/2,z,.11,h+.015,d+.015);part(dark,x,y+h*.3,z+side*(d/2+.005),w-.17,.04,.025);}part(white,x,y+h*.68,z+d/2+.014,w*.34,.15,.025);}
 function platform(r,y){part(stone,(r.minX+r.maxX)/2,y-.24,(r.minZ+r.maxZ)/2,r.maxX-r.minX,.48,r.maxZ-r.minZ);part(wood,(r.minX+r.maxX)/2,y+.018,(r.minZ+r.maxZ)/2,r.maxX-r.minX-.2,.035,r.maxZ-r.minZ-.2);for(let z=r.minZ+.8;z<r.maxZ;z+=1.5)part(dark,(r.minX+r.maxX)/2,y+.041,z,r.maxX-r.minX-.24,.018,.025);}
 platform(level1,0);platform(level2,3);platform(level3,6);
 // Solid masonry abutments give both raised galleries a supported tower
 // cross-section rather than floating plan-like surfaces.
 for(const [r,h] of [[level2,3],[level3,6]]){
   for(const x of [r.minX+.27,r.maxX-.27])for(const z of [r.minZ+.27,r.maxZ-.27]){
     part(stone,x,h/2-.2,z,.54,h-.4,.54);part(edge,x,.14,z,.82,.28,.82);part(edge,x,h-.39,z,.78,.20,.78);
   }
   part(dark,r.maxX-.16,h/2-.2,(r.minZ+r.maxZ)/2,.24,h-.4,r.maxZ-r.minZ-.15);
 }

 // Both 3m stair flights are solid treads; collision height interpolates
 // continuously between the visible tread surfaces, no scene transition.
 for(let i=0;i<15;i++){const x=-3+(i+.5)*.4,y=(i+1)*.2;part(stone,x,y-.22,7,.4,.44,4);part(edge,x,y+.016,7,.40,.032,3.96);}
 for(let i=0;i<15;i++){const z=1-(i+.5)*7/15,y=3+(i+1)*.2;part(stone,7,y-.22,z,4,.44,7/15);part(edge,7,y+.018,z,3.96,.035,7/15);}
 // Walls and parapets along solid edges, leaving both stair mouths open.
 const wall=(x,y,z,w,d)=>{part(stone,x,y+.67,z,w,1.34,d);part(edge,x,y+1.35,z,w+.06,.14,d+.06);};
 wall(-11,0,1,.32,18);wall(-7,0,-8,8,.32);wall(-9.7,0,10,2.6,.32);wall(-4.3,0,10,2.6,.32);wall(-3,0,-1.5,.32,13);wall(-3,0,9.5,.32,1);
 wall(11,3,1.59,.32,1.18);wall(11,3,7.51,.32,4.98);wall(4.3,3,10,2.6,.32);wall(9.7,3,10,2.6,.32);wall(3,3,3,.32,4);wall(3,3,9.5,.32,1);wall(4,3,1,2,.32);wall(10,3,1,2,.32);
 const portals=aerialPortals??[{...AERIAL_PORTALS[CORUJAL_ID],open:aerialBridgeOpen}];
 for(const r of cutAerialPortals([{x:3,z:-10,w:.32,d:8},{x:7,z:-14,w:8,d:.32}],portals.filter(g=>g.open)))wall(r.x,6,r.z,r.w,r.d);
 for(const g of portals){
  const north=g.axis==="z",frame=(m,x,y,z,w,h,d)=>part(m,x,y,z,north?d:w,h,north?w:d);
  for(const d of [-1,1]){const x=g.x+(north?d*(g.halfWidth+.17):0),z=g.z+(north?0:d*(g.halfWidth+.17));frame(stone,x,7.45,z,.43,2.90,.29);frame(edge,x,8.88,z,.52,.20,.40);}
  frame(wood,g.x,9.02,g.z,.46,.26,g.halfWidth*2+.62);
  if(!g.open){frame(dark,g.x+(north?0:.18),7.4,g.z+(north?.18:0),.13,2.8,g.halfWidth*2);frame(brass,g.x+(north?0:.27),7.4,g.z+(north?.27:0),.08,.20,.28);}
 }
 wall(11,6,-11.91,.32,4.18);wall(11,6,-6.49,.32,.98);wall(4,6,-6,2,.32);wall(10,6,-6,2,.32);
 for(const side of [-1,1]){
   for(let i=0;i<15;i++){const x=-3+(i+.5)*.4,y=(i+1)*.2;part(dark,x,y+.43,7+side*2,.09,.86,.10);part(brass,x,y+.87,7+side*2,.47,.10,.14);}
   for(let i=0;i<15;i++){const z=1-(i+.5)*7/15,y=3+(i+1)*.2;part(dark,7+side*2,y+.43,z,.10,.86,.09);part(brass,7+side*2,y+.87,z,.14,.10,.53);}
 }
 // Solid curved stair wedges with a continuous physical ramp height
 // derived from the very same polar coordinate. Their tread height differs
 // from the continuous avatar height by at most 3/18m.
 function wedge(c,i){
   const a=i*Math.PI/CORUJAL_CURVE_STEPS,b=(i+1)*Math.PI/CORUJAL_CURVE_STEPS,
      low=c.startY+3*i/CORUJAL_CURVE_STEPS,high=c.startY+3*(i+1)/CORUJAL_CURVE_STEPS;
   const pts=[corujalCurvePoint(c,a,c.radius-c.halfWidth),corujalCurvePoint(c,b,c.radius-c.halfWidth),corujalCurvePoint(c,b,c.radius+c.halfWidth),corujalCurvePoint(c,a,c.radius+c.halfWidth)];
   const area=pts.reduce((v,p,j)=>{const q=pts[(j+1)%4];return v+p.x*q.z-q.x*p.z;},0);if(area<0)pts.reverse();
   const pos=[],idx=[],uv=[],norm=[];
   const face=(q)=>{const k=pos.length/3;for(const p of q){pos.push(...p);uv.push(p[0]*.45,p[2]*.45);}idx.push(k,k+1,k+2,k,k+2,k+3);};
   const at=(p,y)=>[p.x,y,p.z];face(pts.map(p=>at(p,high)));face([...pts].reverse().map(p=>at(p,low-.24)));
   for(let j=0;j<4;j++){const p=pts[j],q=pts[(j+1)%4];face([at(q,high),at(p,high),at(p,low-.24),at(q,low-.24)]);}
   VertexData.ComputeNormals(pos,idx,norm);
   const mesh=new Mesh('corujal-curved-tread',scene);mesh.setVerticesData(VertexBuffer.PositionKind,pos);mesh.setVerticesData(VertexBuffer.NormalKind,norm);mesh.setVerticesData(VertexBuffer.UVKind,uv);mesh.setIndices(idx);mesh.material=stone;buckets.get(stone).push(mesh);
   // Brass/wood nosing exactly follows the arc's radial line.
   const l=corujalCurvePoint(c,b,c.radius-c.halfWidth),r=corujalCurvePoint(c,b,c.radius+c.halfWidth),dx=r.x-l.x,dz=r.z-l.z;
   part(edge,(l.x+r.x)/2,high+.02,(l.z+r.z)/2,Math.hypot(dx,dz),.04,.09,-Math.atan2(dz,dx));
 }
 function joinRail(m,a,b,y0,y1,width){
   const dx=b.x-a.x,dz=b.z-a.z,dy=y1-y0,len=Math.hypot(dx,dz,dy);
   const q=part(m,(a.x+b.x)/2,(y0+y1)/2,(a.z+b.z)/2,len+.025,width,width,-Math.atan2(dz,dx));
   q.rotationQuaternion=null;q.rotation.z=Math.atan2(dy,Math.hypot(dx,dz));
 }
 for(const c of CORUJAL_CURVES){
   for(let i=0;i<CORUJAL_CURVE_STEPS;i++)wedge(c,i);
   for(const side of [-1,1])for(let i=0;i<CORUJAL_CURVE_STEPS;i++){
     const a=i*Math.PI/CORUJAL_CURVE_STEPS,b=(i+1)*Math.PI/CORUJAL_CURVE_STEPS,r=c.radius+side*(c.halfWidth-.07),p=corujalCurvePoint(c,a,r),q=corujalCurvePoint(c,b,r),y=c.startY+3*i/CORUJAL_CURVE_STEPS,yy=c.startY+3*(i+1)/CORUJAL_CURVE_STEPS;
     joinRail(brass,p,q,y+.91,yy+.91,.10);
     if(i%2===0){part(dark,p.x,y+.46,p.z,.10,.92,.10);part(brass,p.x,y+.89,p.z,.15,.11,.15);}
   }
   // Grounded radial pilasters visibly support both side annexes.
   for(const t of [Math.PI/4,Math.PI/2,3*Math.PI/4]){const p=corujalCurvePoint(c,t,c.radius+c.halfWidth-.22),h=c.startY+3*t/Math.PI-.32;part(stone,p.x,h/2-.1,p.z,.49,h+.2,.49);part(edge,p.x,h-.10,p.z,.68,.22,.68);part(dark,p.x,.19,p.z,.74,.30,.74);if(h>1.3){part(brass,p.x,h-.30,p.z,.54,.10,.54);part(edge,p.x,h*.5,p.z,.56,.12,.56);}}
 }
 // Registry, parcel shelves and middle trestle within authoritative footprints.
 part(wood,-9.3,0.48,-5.4,1.9,.95,1);part(edge,-9.3,.98,-5.4,1.94,.10,1.05);bundle(-9.52,1.04,-5.4,.62,.43,.12);bundle(-8.92,1.04,-5.47,.48,.36,-.18);
 part(dark,-9.87,1.09,-5.75,.28,.14,.22);part(brass,-9.87,1.28,-5.75,.10,.37,.10);part(lamp,-9.87,1.51,-5.75,.23,.26,.23);part(dark,-9.87,1.66,-5.75,.29,.08,.29);
 for(let i=0;i<3;i++){part(wood,-9.7,.15+i*.60,2.3,1.8,.14,3.1);for(let j=0;j<3;j++){const z=1.35+j*.85;if((i+j)%2===0)crate(-9.7,.22+i*.60,z,1.2,.35,.58);else bundle(-9.7,.23+i*.60,z,.83,.48,.08*(j-1));}}
 part(wood,9.6,3.48,6.3,1.9,.96,2.1);part(edge,9.6,4.0,6.3,1.98,.10,2.16);
 for(let i=0;i<3;i++)bundle(9.48,4.06,5.75+i*.47,.67,.37,(i-1)*.16);
 part(dark,10.15,4.12,6.67,.26,.14,.25);part(lamp,10.15,4.37,6.67,.24,.34,.24);part(brass,10.15,4.57,6.67,.30,.09,.30);
 // Decorative wood cross braces attached to outer walls and high beams;
 // every projection is above clearance or outside the walkable margin.
 for(const z of [-6.8,-2.4,2.1,6.6]){part(dark,-10.84,.74,z,.20,1.38,.23);part(brass,-10.75,1.18,z,.05,.14,.13);}
 for(const z of [2.1,5.55,9.05])part(dark,10.84,3.66,z,.20,1.30,.22);
 for(const x of [-10.6,-7,-3.4])part(wood,x,1.29,-7.83,.24,.26,.22);

 // A messenger's richly appointed desk and labelled alcove details,
 // within the original collider or wall volume, not in transit.
 for(let i=0;i<5;i++){const z=1.05+i*.56;part(brass,-8.80,.55+i%3*.60,z,.06,.10,.10);part(edge,-8.78,.72+i%3*.60,z,.065,.12,.23);}
 for(const z of [-6.4,-3.5,-.6,5.0,7.7]){part(wood,-10.80,1.08,z,.20,.48,.86);part(brass,-10.68,1.08,z,.06,.29,.53);part(dark,-10.63,1.09,z,.045,.20,.35);}
 for(const z of [5.1,7.8,9.15]){part(wood,10.79,4.09,z,.22,.55,.75);part(brass,10.65,4.08,z,.04,.29,.52);}
 // Wall-mounted decorative objects and archive bundles follow each
 // original landing's function. No new collider or collectible is implied.
 for(const z of [-6.5,-3.6,-.7,5.0,7.7]){part(edge,-10.66,1.36,z,.12,.10,.97);for(const dz of [-.37,.37])part(brass,-10.65,.93,z+dz,.10,.22,.10);}
 for(const z of [5.35,6.05,6.76]){bundle(9.72,4.08,z,.42,.28,.22);part(brass,9.2,4.10,z,.14,.09,.16);}
 for(const x of [3.85,10.15])for(const z of [-10.4,-12.2]){part(wood,x,6.16,z+.55,.92,.17,.27);part(straw,x,6.27,z+.55,.72,.04,.22);part(brass,x,6.39,z-.34,.48,.08,.08);}
 // Upper airy gable, four physical perches. Column/fixture volumes are
 // outside the traversal axis; high wall relief leaves camera visibility.
 for(const x of [3.85,10.15]){for(const z of [-10.4,-12.2]){part(wood,x,6.7,z,.26,1.4,.26);part(edge,x,7.42,z,1.18,.16,.56);part(dark,x,6.12,z,1.2,.24,.62);
 part(brass,x,7.18,z,.37,.16,.37);part(brass,x,6.35,z,.39,.13,.37);
 // Individual straw nest bowls set BELOW each bar in the approved perch footprint.
 const bx=x+(x<7?-.17:.17),bz=z+.41;
 round(wood,bx,6.77,bz,.62,.42,.27,10);round(straw,bx,6.91,bz,.57,.57,.07,10);rim(edge,bx,6.96,bz,.61,.07,10);
 for(let j=0;j<5;j++){const a=j*Math.PI*.4;const tuft=part(straw,bx+Math.cos(a)*.15,6.98,bz+Math.sin(a)*.15,.22,.035,.06,a);tuft.rotation.z=.11*(j%2?1:-1);}
}}
 crate(7,6,-12.5,2,.8,1);part(edge,7,6.85,-12.5,2.05,.1,1.05);
 round(wood,6.45,7.03,-12.5,.40,.31,.30,10);round(straw,6.45,7.19,-12.5,.35,.35,.06,10);bundle(7.25,6.91,-12.5,.53,.39,-.12);

 for(const x of [3.0,11.0])for(const z of [-13.6,-8.1]){part(stone,x,8.25,z,.5,4.5,.50,0,true);part(edge,x,10.49,z,.8,.21,.8,0,true);}
 // Rear wall's window tracery and broad aviary silhouette.
 for(const x of [4.55,7,9.45]){part(stone,x,8.55,-13.9,2.05,3.2,.27,0,true);part(glass,x,8.91,-13.72,1.25,1.9,.09,0,true);part(edge,x,9.9,-13.64,1.4,.14,.13,0,true);part(edge,x,8.91,-13.6,.10,1.9,.13,0,true);
 // Hand-cut lancet surrounds, mullions and inset cool glass.
 for(const side of [-1,1]){part(edge,x+side*.73,8.70,-13.65,.16,1.85,.19,0,true);slant(edge,x+side*.40,9.83,-13.64,.19,1.00,.20,side*.79,true);}
 part(dark,x,8.20,-13.56,1.61,.14,.20,0,true);part(brass,x,9.10,-13.53,1.27,.065,.10,0,true);
}
 part(edge,7,10.35,-13.9,8.1,.29,.55,0,true);
 // Visible roof-section oak structure (cut away from north camera).
 for(const x of [3.28,5.78,8.22,10.72]){part(wood,x,9.98,-12.75,.28,.31,2.26,0,true);part(brass,x,9.96,-11.72,.35,.16,.24,0,true);}
 for(const x of [3.75,10.25]){part(dark,x,8.42,-13.49,.24,.34,.24,0,true);part(lamp,x,8.68,-13.43,.31,.38,.30,0,true);part(brass,x,8.91,-13.43,.36,.10,.34,0,true);}

 // Near view only: one ceiling slab with beams and corner posts over each
 // landing, clear of both stair flights and the owls' flight arc. Classic
 // view keeps the open tower section.
 for(const [r,floor] of [[level1,0],[level2,3],[level3,6]]){
   const cx=(r.minX+r.maxX)/2,cz=(r.minZ+r.maxZ)/2,w=r.maxX-r.minX,d=r.maxZ-r.minZ,top=floor+4.62;
   part(dark,cx,top,cz,w+.24,.26,d+.24,0,"ceiling");
   for(let z=r.minZ+1.6;z<r.maxZ;z+=3.2)part(wood,cx,top-.30,z,w,.34,.30,0,"ceiling");
   part(brass,cx,top-.52,cz,.44,.16,.44,Math.PI/4,"ceiling");
   for(const x of [r.minX+.38,r.maxX-.38])for(const z of [r.minZ+.38,r.maxZ-.38]){
     part(stone,x,(floor+1.35+top)/2,z,.34,top-floor-1.35,.34,0,"ceiling");
     part(edge,x,floor+1.48,z,.5,.16,.5,0,"ceiling");
   }
 }
 const batches=[],cutaway=[],ceiling=[];
 for(const [group,isUpper] of [[buckets,false],[cutawayBuckets,true],[ceilingBuckets,"ceiling"]])for(const [m,items] of group){if(!items.length)continue;const b=Mesh.MergeMeshes(items,true,true);b.name=CORUJAL_ID+"-"+m.name+(isUpper==="ceiling"?"-ceiling":isUpper?"-cutaway":"");b.material=m;b.parent=root;b.freezeWorldMatrix();b.isPickable=false;if(isUpper==="ceiling"){b.setEnabled(false);ceiling.push(b);}else{batches.push(b);if(isUpper)cutaway.push(b);}}
 // Four original low-poly perched owls. All animated only when nearby;
 // distant owls are hidden instead of incurring animated/draw overhead.
 const owls=[],owlTint=mat("owl-vertex-color","#FFFFFF");
 for(const [i,x,z] of [[0,3.85,-10.4],[1,3.85,-12.2],[2,10.15,-10.4],[3,10.15,-12.2]]){
   const node=new TransformNode("corujal-owl-"+i,scene);node.parent=root;node.position.set(x,7.53,z);node.rotation.y=x<7?Math.PI/2:-Math.PI/2;node.scaling.setAll(1.30);
   const head=new TransformNode("corujal-owl-head-"+i,scene);head.parent=node;head.position.y=.52;
   const pieces=new Map(),headPieces=new Map(),wings=[-1,1].map(side=>{const w=new TransformNode("corujal-owl-wing-"+i+"-"+side,scene);w.parent=node;w.position.set(side*.21,.45,-.035);return {side,node:w,parts:new Map()};});
   const primary=i%2===0?brown:dark,accent=i%2===0?dark:brown;
   function collect(m,b,group){b.material=m;if(!group.has(m))group.set(m,[]);group.get(m).push(b);return b;}
   function ball(m,x,y,z,w,h,d,group=pieces,seg=6){const b=MeshBuilder.CreateSphere("owl-form",{diameter:1,segments:seg},scene);b.position.set(x,y-(group===headPieces?.52:0),z);b.scaling.set(w,h,d);return collect(m,b,group);}
   function mark(m,x,y,z,w,h,d,group=pieces,rz=0){const b=MeshBuilder.CreateBox("owl-feather-mark",{width:w,height:h,depth:d},scene);b.position.set(x,y-(group===headPieces?.52:0),z);b.rotation.z=rz;return collect(m,b,group);}
   function eyeRing(x){const b=MeshBuilder.CreateTorus("owl-eye-ring",{diameter:.15,thickness:.027,tessellation:8},scene);b.rotation.x=Math.PI/2;b.position.set(x,.73-.52,.218);collect(brass,b,headPieces);}
   ball(primary,0,.32,0,.48,.66,.42);ball(white,0,.35,.145,.35,.49,.20);
   ball(primary,0,.69,0,.50,.45,.41,headPieces);ball(white,-.105,.72,.14,.25,.26,.11,headPieces);ball(white,.105,.72,.14,.25,.26,.11,headPieces);
   for(const sx of [-1,1]){const xx=sx*.106;eyeRing(xx);ball(eye,xx,.73,.22,.092,.092,.075,headPieces,4);ball(white,xx-.016,.754,.257,.021,.021,.019,headPieces,4);ball(brass,xx,.055,.09,.12,.08,.18,pieces,4);mark(accent,sx*.17,.89,.04,.10,.17,.11,headPieces,sx*.28);}
   ball(brass,0,.635,.225,.085,.12,.11,headPieces,4);
   for(let row=0;row<3;row++)for(const xx of [-.10,0,.10])mark(accent,xx,.27+row*.085,.236,.039,.045,.019,pieces,xx*.6);
   // Each tapered wing is shaped as a feather fan, in only two material
   // batches and one hinge per side. Closed and flight profiles are real.
   for(const wing of wings){const a=wing.side,g=wing.parts;
     ball(primary,a*.105,-.10,-.025,.27,.39,.19,g,4);
     for(let j=0;j<3;j++){const fx=a*(.13+j*.065),fy=-.18-j*.06;mark(j===0?accent:primary,fx,fy,-.015,.09,.28,.11,g,a*(-.18-j*.06));}
     mark(straw,a*.09,-.045,.063,.09,.025,.025,g,a*.35);
   }
   for(const [groups,parentNode] of [[pieces,node],[headPieces,head],...wings.map(w=>[w.parts,w.node])]){
     const source=[];for(const [m,items] of groups)for(const item of items){
       const color=m.diffuseColor,colors=new Float32Array(item.getTotalVertices()*4);
       const normals=item.getVerticesData(VertexBuffer.NormalKind);
       for(let k=0,j=0;k<colors.length;k+=4,j+=3){
         const feather=.85+.15*normals[j+1];
         colors[k]=color.r*feather;colors[k+1]=color.g*feather;colors[k+2]=color.b*(.12+.88*feather);colors[k+3]=1;
       }
       item.setVerticesData(VertexBuffer.ColorKind,colors);source.push(item);
     }
     const b=Mesh.MergeMeshes(source,true,true);b.parent=parentNode;b.material=owlTint;b.useVertexColors=true;b.isPickable=false;
   }
   node.setEnabled(false);owls.push({node,head,wings,x,z,i});
 }
 let closeOwls=0,disposed=false,upperHidden=false,ceilingVisible=false,activeFlight=null,armed=true,nextAmbientFlightAt=0,lastAmbientOwl=-1,completedFlights=0,flightPhase="perched",lastTime=0;
 let encounterStage=0,encounterEnabled=false,observationLanded=false,upperNow=false;
 const observationMark=MeshBuilder.CreateDisc('corujalume-observation-marker',{radius:.28,tessellation:12},scene);observationMark.parent=root;observationMark.rotation.x=Math.PI/2;observationMark.material=brass;observationMark.isPickable=false;observationMark.setEnabled(false);
 function refreshEncounter(stage,enabled){encounterStage=stage;encounterEnabled=enabled;}
 function requestObservationFlight(position){const a=CORUJALUME_MARKS[encounterStage];if(!encounterEnabled||encounterStage!==1||activeFlight||!position||position.y<5.75||!owls[0].node.isEnabled()||!a||corujalBlocked(position.x,position.z)||![CORUJALUME_MARKS[0],CORUJALUME_MARKS[1]].some(m=>Math.hypot(m.x-position.x,m.z-position.z)<=m.radius))return false;
 observationLanded=false;activeFlight={owl:owls[0],start:lastTime,observation:true};armed=false;return true;}
 const encounterStatus=()=>({enabled:encounterEnabled,stage:encounterStage,landed:observationLanded,canStart:encounterEnabled&&encounterStage===1&&upperNow&&!activeFlight,owl:{visible:upperNow&&owls[0].node.isEnabled(),perched:activeFlight?.owl!==owls[0]},proxy:true});

 function resetOwl(owl){owl.node.position.set(owl.x,7.53,owl.z);owl.node.rotation.y=owl.x<7?Math.PI/2:-Math.PI/2;owl.node.rotation.x=0;for(const w of owl.wings)w.node.rotation.z=0;}
 function updateView(position,now=0,cameraPosition=null,options={}){
   if(disposed)return;if(Number.isFinite(now))lastTime=now;
   const near=options===true||options?.nearMode===true;
   if(near!==ceilingVisible){ceilingVisible=near;for(const m of ceiling)m.setEnabled(near);}
   const hide=!!cameraPosition&&cameraPosition.z<position.z-.7;if(hide!==upperHidden){upperHidden=hide;for(const m of cutaway)m.setEnabled(!hide);}
   const upper=position.y>5.7;upperNow=upper;const mark=CORUJALUME_MARKS[encounterStage];observationMark.setEnabled(!!mark&&encounterEnabled&&upper);if(mark)observationMark.position.set(mark.x,6.052,mark.z);
   if(!upper){if(activeFlight){resetOwl(activeFlight.owl);activeFlight=null;}if(position.y<3.8)armed=true;flightPhase="perched";}
   if(upper&&(armed||lastTime>=nextAmbientFlightAt)&&!activeFlight&&!reducedMotion&&!(encounterEnabled&&encounterStage<=1)){
     const near=owls.map(o=>({owl:o,d:Math.hypot(position.x-o.x,position.z-o.z)})).filter(v=>v.d<3.9).sort((a,b)=>(a.owl.i===lastAmbientOwl)-(b.owl.i===lastAmbientOwl)||a.d-b.d)[0];
     if(near){activeFlight={owl:near.owl,start:lastTime};armed=false;lastAmbientOwl=near.owl.i;nextAmbientFlightAt=lastTime+OWL_FLIGHT_MS+25000;}
   }
   closeOwls=0;
   for(const owl of owls){
     const d=Math.hypot(position.x-owl.x,position.z-owl.z,position.y-7.53),show=d<11&&position.y>3.8;owl.node.setEnabled(show);
     if(!show)continue;closeOwls++;
     owl.head.rotation.y=reducedMotion?0:.26*Math.sin(lastTime*.0012+owl.i);
     if(activeFlight?.owl===owl){
       const t=clamp((lastTime-activeFlight.start)/OWL_FLIGHT_MS,0,1),pose=owlFlightPose(owl,reducedMotion&&activeFlight.observation?t===1?1:t>=.35?.5:0:t);
       owl.node.position.set(pose.x,pose.y,pose.z);owl.node.rotation.y=pose.yaw;owl.node.rotation.x=pose.pitch;
       for(const w of owl.wings)w.node.rotation.z=w.side*pose.wing;
       flightPhase=pose.phase;
       if(t===1){if(activeFlight.observation&&upper&&Math.hypot(position.x-owl.x,position.z-owl.z)<7.0)observationLanded=true;resetOwl(owl);activeFlight=null;completedFlights++;flightPhase="perched";}
     }else if(!reducedMotion){for(const w of owl.wings)w.node.rotation.z=w.side*.028*Math.sin(lastTime*.0017+owl.i);}
   }
 }
 const stats=()=>({room:CORUJAL_ID,batches:batches.length,owlDrawGroups:owls.reduce((n,o)=>n+o.node.getChildMeshes(false).length,0),triangles:root.getChildMeshes(false).reduce((n,m)=>n+m.getTotalIndices()/3,0),owls:owls.length,activeOwls:closeOwls,upperHidden,ceilingVisible,levels:3,curvedFlights:CORUJAL_CURVES.length,curvedTreads:CORUJAL_CURVES.length*CORUJAL_CURVE_STEPS,flyingOwls:activeFlight?1:0,flightOwl:activeFlight?.owl.i??null,flightPhase,completedFlights,textureBytes:textures.length*128*128*4*4/3});
 return {id:CORUJAL_ID,root,plan:corujalPlan,actors,aerialBridgeOpen:aerialBridgeOpen===true,aerialPortals:portals,updateView,stats,refreshEncounter,requestObservationFlight,encounterStatus,get encounterActors(){const a=CORUJALUME_MARKS[encounterStage];return a&&encounterEnabled&&upperNow?[a]:[];},dispose(){if(disposed)return {disposed:true,remainingChildren:0};disposed=true;const rootChildrenBefore=root.getChildMeshes(false).length;root.dispose(false,false);for(const m of materials)m.dispose(false,false);for(const t of textures)t.dispose();return {disposed:true,rootChildrenBefore,remainingChildren:root.getChildMeshes(false).length};}};
}

// A visible original door relief sits on the existing orientation west wall.
// No floor collider is removed and no adjacent room geometry is altered.
export function mountCorujalPortal(scene,parent){
 const root=new TransformNode("corujal-orientation-door",scene);root.parent=parent;
 const mats=[],groups=new Map(),material=(name,hex)=>{const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(hex);mats.push(m);groups.set(m,[]);return m;};
 const wood=material("corujal-door-wood","#415A60"),brass=material("corujal-door-brass","#C2A878"),dark=material("corujal-door-dark","#253B46");
 const add=(m,x,y,z,w,h,d)=>{const b=MeshBuilder.CreateBox("corujal-door-part",{width:w,height:h,depth:d},scene);b.position.set(x,y,z);b.material=m;groups.get(m).push(b);};
 const x=-20.12,z=CORUJAL_LINK.z;
 add(dark,x,1.31,z,.16,2.62,2.56);add(wood,x+.10,1.29,z,.08,2.35,2.20);
 for(const side of [-1,1]){add(brass,x+.16,1.31,z+side*1.14,.12,2.52,.13);add(brass,x+.17,.95,z+side*.22,.10,.18,.11);}
 add(brass,x+.16,2.60,z,.12,.17,2.45);add(brass,x+.16,2.26,z,.10,.11,2.12);
 for(const side of [-1,1])add(dark,x+.20,1.83,z+side*.49,.06,.38,.50);
 for(const [m,items] of groups){const b=Mesh.MergeMeshes(items,true,true);b.parent=root;b.material=m;b.isPickable=false;b.freezeWorldMatrix();}
 return {dispose(){root.dispose(false,false);for(const m of mats)m.dispose(false,false);}};
}
