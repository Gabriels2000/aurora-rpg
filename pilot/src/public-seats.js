// Assentos públicos sentáveis: os 2 âncoras legadas canônicas + registro
// genérico de todos os bancos/cadeiras declarados do castelo (diretoria,
// secretaria, galerias, recepção, jardins, pátio, claustro e props
// bench/chair de qualquer setor). Reusa o rig articulado do estudante;
// sentar não avança o relógio nem move o colisor lógico.
import {CLOISTER_ID,cloisterActors,cloisterPlan,cloisterBlocked} from "./cloister-court.js";
import {FUNDADORES_ID,districtById,districtBlocked} from "./outdoor-districts.js";
import {offices} from "./administrative-wings.js";
import {entranceGalleryFixtures} from "./entrance-rich-detail.js";
const freeze=Object.freeze;
const claustro=cloisterPlan.obstacles.find(o=>o.id==="cloister-bench-3");
const founders=districtById(FUNDADORES_ID),bench=founders.props.find(p=>p.id==="founders-seat-1"&&p.type==="bench");
const seatSpecs=freeze({
 [CLOISTER_ID]:freeze({actor:cloisterActors.find(a=>a.id==="cloister-convivio"),target:freeze({kind:"sit",x:(claustro.minX+claustro.maxX)/2-.07,z:(claustro.minZ+claustro.maxZ)/2,y:.63,yaw:-Math.PI/2,label:"Banco de convivência"}),blocked:cloisterBlocked}),
 [FUNDADORES_ID]:freeze({actor:founders.actors.find(a=>a.id==="founders-rest"),target:freeze({kind:"sit",x:bench.x,z:bench.z-.07,y:.63,yaw:Math.PI,label:"Banco do bosque"}),blocked:(x,z)=>districtBlocked(FUNDADORES_ID,x,z)})
});
// yaw: frente do assento = (sin yaw, cos yaw). Actor fica à frente, onde o
// jogador se aproxima; target é o centro do assento.
const anchor=(room,id,x,z,yaw,label)=>({room,id,x,z,yaw,label});
const generic=[];
for(const office of offices)for(const [i,f] of office.furniture.entries()){
 if(f.kind!=="chair"&&f.kind!=="bench")continue;
 const front=f.z<-23?0:Math.PI;
 generic.push(anchor("hall",`seat-office-${office.side>0?"dir":"sec"}-${i}`,f.x,f.z,front,office.director?"Cadeira da Diretoria":"Assento da Secretaria"));
}
for(const f of entranceGalleryFixtures.filter(x=>x.kind==="bench"))generic.push(anchor("hall",`seat-entry-gallery-${f.side}`,f.x,f.z,-f.side*Math.PI/2,"Banco da galeria central"));
for(const [x,z,label] of [[-43,-32,"Banco da galeria"],[-44.5,-48.3,"Banco da galeria"],[-33.5,-32,"Banco da galeria"],[27.6,-45.25,"Banco da galeria"],[-27.6,-45.25,"Banco da galeria"]])
 generic.push(anchor("hall",`seat-gallery-${x}-${z}`,x,z,0,label));
for(const side of [-1,1]){
 generic.push(anchor("garden",`seat-reserve-${side}`,side*9.15,-36.3,0,"Banco da reserva"));
 for(const z of [-48.8,-55.1])generic.push(anchor("garden",`seat-lake-${side}-${z}`,side*11,z,side>0?-Math.PI/2:Math.PI/2,"Banco do lago"));
 generic.push(anchor("garden",`seat-lookout-${side}`,side*5.8,-60.65,Math.PI,"Banco do mirante"));
 generic.push(anchor("court",`seat-arrival-${side}-0`,side*6.45,33.6,Math.PI,"Banco do pátio"));
 generic.push(anchor("court",`seat-arrival-${side}-1`,side*5.9,50.4,Math.PI,"Banco do pátio"));
}
for(const cx of [-15,0,15])for(const dx of [-3.9,3.9])
 generic.push(anchor("garden",`seat-observation-${cx+dx}`,cx+dx,-22.55,0,"Banco de observação"));
for(const [i,o] of cloisterPlan.obstacles.entries()){
 if(!String(o.id).startsWith("cloister-bench")||o.id==="cloister-bench-3")continue;
 generic.push(anchor(CLOISTER_ID,`seat-${o.id}`,(o.minX+o.maxX)/2,(o.minZ+o.maxZ)/2,Math.PI/2,"Banco do claustro"));
}
const genericById=new Map(generic.map(a=>[a.room+":"+a.id,a]));
// Only the currently supplied plan may expose dynamic chairs. Unlike the fixed
// canonical anchors, prop-derived seats must be replaced on a sector rebuild.
const dynamicByRoom=new Map();
const asActor=a=>({id:a.id,label:a.label,kind:"seat",radius:1.6,
 x:a.x+Math.sin(a.yaw)*1.05,z:a.z+Math.cos(a.yaw)*1.05,
 message:a.label+"."});
export function seatActors(room,plan=null){
 const actors=generic.filter(a=>a.room===room).map(asActor);
 const dynamic=new Map();
 const district=districtById(room);
 // District plans contain collision rectangles; authored furniture lives on
 // the district descriptor rather than plan.props.
 for(const p of district?.props??plan?.props??[]){
  const kind=p.kind??p.type;
  if((kind!=="bench"&&kind!=="chair")||!Number.isFinite(p.x)||!Number.isFinite(p.z))continue;
  // The east founders bench already has a dedicated canonical interaction.
  if(room===FUNDADORES_ID&&p.id===bench.id)continue;
  const id="seat-prop-"+(p.id??`${p.x}-${p.z}`);
  if(genericById.has(room+":"+id)||dynamic.has(id))continue;
  const a=anchor(room,id,p.x,p.z,Number.isFinite(p.yaw)?p.yaw:district?Math.PI:0,kind==="bench"?"Banco":"Cadeira");
  const actor=asActor(a);
  if(district&&(districtBlocked(room,actor.x,actor.z)||!districtBlocked(room,a.x,a.z)))continue;
  dynamic.set(id,a);actors.push(actor);
 }
 dynamicByRoom.clear();
 dynamicByRoom.set(room,dynamic);
 return actors;
}
const registeredSeat=(room,id)=>genericById.get(room+":"+id)??dynamicByRoom.get(room)?.get(id);
export function publicSeatTarget(room,actorId){
 const s=seatSpecs[room];
 if(s&&s.actor.id===actorId)return s.target;
 const a=registeredSeat(room,actorId);
 return a?freeze({kind:"sit",x:a.x,z:a.z,y:.63,yaw:a.yaw,label:a.label}):null;
}
export function canStartPublicSeat({room,actor,target,position,authorized}={}){
 if(!authorized||!actor||!target||!position)return false;
 if(!Number.isFinite(position.x)||!Number.isFinite(position.z))return false;
 const s=seatSpecs[room];
 if(s&&actor.id===s.actor.id){
  if(["id","x","z","radius"].some(k=>actor[k]!==s.actor[k]))return false;
  if(["kind","x","y","z","yaw"].some(k=>target[k]!==s.target[k]))return false;
  if(s.blocked(position.x,position.z)||!s.blocked(target.x,target.z))return false;
  if(Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.15)return false;
  const dx=position.x-target.x,dz=position.z-target.z;
  return dx*Math.sin(target.yaw)+dz*Math.cos(target.yaw)>.35;
 }
 const a=registeredSeat(room,actor.id);
 if(!a)return false;
 if(districtById(room)&&(districtBlocked(room,position.x,position.z)||!districtBlocked(room,a.x,a.z)))return false;
 const canonicalActor=asActor(a),canonicalTarget=publicSeatTarget(room,actor.id);
 if(["id","kind","x","z","radius"].some(k=>actor[k]!==canonicalActor[k]))return false;
 if(["kind","x","y","z","yaw"].some(k=>target[k]!==canonicalTarget[k]))return false;
 if(Math.hypot(position.x-actor.x,position.z-actor.z)>(actor.radius??1.6)+.35)return false;
 const dx=position.x-target.x,dz=position.z-target.z;
 return dx*Math.sin(target.yaw)+dz*Math.cos(target.yaw)>.2;
}
export const GENERIC_SEAT_COUNT=generic.length;
