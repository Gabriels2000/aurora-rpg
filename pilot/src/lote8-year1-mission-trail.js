import {castleReviewCount,castleReviewCoherent} from "./castle-review.js";
import {RESEARCH_ACTORS} from "./research-data.js";
export const TRAIL_MISSION="y1_ch09_trail";
export const TRAIL_SECTOR="academic-basement";
export const TRAIL_STEPS=Object.freeze(["trail-landing","trail-storage","trail-threshold","trail-storage","trail-landing"]);
const labels=Object.freeze({"trail-landing":"Patamar de retorno","trail-storage":"Referência dos depósitos","trail-threshold":"Referência do limiar"});
const seal=RESEARCH_ACTORS.find(a=>a.id==="research-seal");
const cache=new WeakMap();
export function trailEligible(p,facts){
 return facts?.registered===true&&castleReviewCount(p?.castleReview)>=2&&castleReviewCoherent(p.castleReview,p.translation,p.research,facts)&&facts.accessEvents?.includes("coordination-service-routes")===true;
}
export function validTrail(r){
 return r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===3&&r.version===1&&Array.isArray(r.visits)&&r.visits.length>0&&r.visits.length<=TRAIL_STEPS.length&&r.visits.every((id,i)=>id===TRAIL_STEPS[i])&&r.safePoint===(r.visits.length===TRAIL_STEPS.length?TRAIL_STEPS[0]:null);
}
export function trailCoherent(r,p,facts){return validTrail(r)&&(r===undefined||trailEligible(p,facts));}
export function salvageTrail(r,p,facts){return r&&trailCoherent(r,p,facts)?{version:1,visits:[...r.visits],safePoint:r.safePoint}:undefined;}
export const trailDone=r=>validTrail(r)&&r?.visits.length===TRAIL_STEPS.length;
export function trailView(r){const n=validTrail(r)?r?.visits.length??0:0;return{completed:n,total:TRAIL_STEPS.length,done:n===TRAIL_STEPS.length,next:TRAIL_STEPS[n],label:labels[TRAIL_STEPS[n]]};}
// The actual plan determines all anchor positions. Choose approach points
// separated from ordinary stairs, room dialogue and the mechanism casting target.
export function trailActors(plan,blocked,location){
 if(plan?.id!==TRAIL_SECTOR||!plan.accessible||typeof blocked!=="function"||typeof location!=="function")return [];
 if(cache.has(plan))return cache.get(plan);
 const storage=plan.anchors["academic-info-subsolo_autorizado"],room=plan.rooms.find(r=>r.id==="subsolo_autorizado"&&!r.locked);
 if(!storage||!room)return [];
 const specs=[
  [TRAIL_STEPS[0],plan.entry,[ [0,-2.1],[0,-2.5],[1.5,-2.2] ],"academic-corridor"],
  [TRAIL_STEPS[1],storage,[[0,storage.radius+.45],[0,-storage.radius-.45],[-storage.radius-.45,0]],room.id],
  [TRAIL_STEPS[2],seal,[[0,seal.radius+.85],[1.9,seal.radius+.85],[-1.9,seal.radius+.85]],"academic-corridor"]
 ];
 const actors=[];
 for(const [id,a,offsets,area] of specs){
  for(const [dx,dz] of offsets){const x=a.x+dx,z=a.z+dz;
   if(blocked(plan.id,x,z,plan)||location(plan.id,x,z,plan)?.id!==area)continue;
   actors.push(Object.freeze({id,label:labels[id],x,z,radius:1.1,approach:true,kind:"return-trail",room:plan.id,message:labels[id]+" · percurso de observação"}));break;
  }
 }
 const result=Object.freeze(actors.length===3?actors:[]);cache.set(plan,result);return result;
}
export function trailAction(r,p,facts,action,plan,blocked,location){
 const no={handled:false,changed:false,record:r},a=trailActors(plan,blocked,location).find(a=>a.id===action?.actor),pos=action?.position;
 if(!a||action.room!==TRAIL_SECTOR||action.type!=="interact"||!Number.isFinite(pos?.x)||!Number.isFinite(pos?.z)||Math.hypot(pos.x-a.x,pos.z-a.z)>a.radius||blocked(plan.id,pos.x,pos.z,plan))return no;
 const distance=Math.hypot(pos.x-a.x,pos.z-a.z),n=Math.max(1,Math.ceil(distance/.15));
 for(let i=1;i<=n;i++)if(blocked(plan.id,pos.x+(a.x-pos.x)*i/n,pos.z+(a.z-pos.z)*i/n,plan))return no;
 const reply=(message,extra={})=>({...no,handled:true,message,...extra});
 if(!trailEligible(p,facts)||!trailCoherent(r,p,facts))return reply("Primeiro confira a rota de serviço e identifique legitimamente o mecanismo com as permissões da Coordenação.");
 const v=trailView(r);
 if(v.done)return reply("A trilha de ida e volta já está registrada. O patamar é a referência segura no atlas; não há teleporte.");
 if(a.id!==v.next)return reply("A próxima referência é "+v.label+". Faça o percurso a pé; os marcos não são selecionáveis à distância.");
 const visits=TRAIL_STEPS.slice(0,v.completed+1),next={version:1,visits,safePoint:visits.length===TRAIL_STEPS.length?TRAIL_STEPS[0]:null};
 const upcoming=trailView(next);
 return reply(upcoming.done?"A ida e a volta foram conferidas. Patamar anotado como ponto seguro de retorno no atlas. Nenhuma porta ou selo foi alterado.":labels[a.id]+" registrada ("+visits.length+"/5). Siga a pé até "+upcoming.label+".",{changed:true,completed:upcoming.done,record:next});
}
export function trailEvidence(r){return trailDone(r)?{title:"A trilha de retorno",place:"Subsolo autorizado",detail:"Patamar, depósitos e limiar conferidos na ida e na volta. O patamar é a referência segura anotada no atlas. A rota não atravessa Contrafortes, Portais ou câmaras bloqueadas."}:null;}
// Navigation route drawn only after all three landmarks were physically visited.
// BFS uses the same collision function and checks substeps along every edge;
// the route records never include hidden map coordinates or teleport targets.
const paths=new WeakMap();
function walkPath(plan,start,end,blocked){
 const step=.4,key=(x,z)=>x+","+z,toPoint=(x,z)=>({x:x*step,z:z*step}),near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<step;
 const free=(x,z)=>!blocked(plan.id,x,z,plan);
 const segment=(a,b)=>{for(let t=0;t<=1.001;t+=.2)if(!free(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;return true;};
 const q=[],previous=new Map(),offsets=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
 for(const [dx,dz] of offsets){const x=Math.round(start.x/step)+dx,z=Math.round(start.z/step)+dz,p=toPoint(x,z);if(near(start,p)&&segment(start,p)){const k=key(x,z);q.push([x,z]);previous.set(k,null);}}
 for(let i=0;i<q.length;i++){
  const [x,z]=q[i],p=toPoint(x,z),k=key(x,z);
  if(near(p,end)&&segment(p,end)){
   const out=[end];let cur=k;while(cur!==null){const [u,v]=cur.split(",").map(Number);out.push(toPoint(u,v));cur=previous.get(cur);}out.push(start);return out.reverse();
  }
  for(const [u,v] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){const next=key(u,v);if(!previous.has(next)&&segment(p,toPoint(u,v))){previous.set(next,k);q.push([u,v]);}}
 }
 return [];
}
export function trailAtlas(r,plan,blocked,location){
 if(!validTrail(r)||!r)return {markers:[],path:[]};
 const actors=trailActors(plan,blocked,location),visited=new Set(r.visits),markers=actors.filter(a=>visited.has(a.id)).map(a=>({...a,safe:r.safePoint===a.id}));
 if(markers.length!==3)return {markers,path:[]};
 if(!paths.has(plan)){
  const first=walkPath(plan,actors[0],actors[1],blocked),second=walkPath(plan,actors[1],actors[2],blocked);
  paths.set(plan,first.length&&second.length?[...first,...second.slice(1)]:[]);
 }
 return {markers,path:paths.get(plan)};
}
export function paintTrailAtlas(ctx,r,plan,blocked,location,project){
 const {markers,path}=trailAtlas(r,plan,blocked,location);if(!markers.length)return;
 ctx.save();
 if(path.length){ctx.beginPath();for(const [i,p] of path.entries()){const a=project(p.x,p.z);if(i)ctx.lineTo(a.x,a.y);else ctx.moveTo(a.x,a.y);}ctx.strokeStyle="#17454A";ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.stroke();ctx.setLineDash([]);}
 for(const m of markers){const a=project(m.x,m.z);ctx.beginPath();ctx.arc(a.x,a.y,m.safe?6:4,0,Math.PI*2);ctx.fillStyle=m.safe?"#17454A":"#B79A60";ctx.fill();ctx.strokeStyle="#F4EFE3";ctx.lineWidth=1.5;ctx.stroke();}
 ctx.restore();
}
