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
 return r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&[3,4].includes(Object.keys(r).length)&&Object.keys(r).every(k=>["version","visits","safePoint","counsel"].includes(k))&&r.version===1&&Array.isArray(r.visits)&&r.visits.length>0&&r.visits.length<=TRAIL_STEPS.length&&r.visits.every((id,i)=>id===TRAIL_STEPS[i])&&r.safePoint===(r.visits.length===TRAIL_STEPS.length?TRAIL_STEPS[0]:null)&&(r.counsel===undefined||r.visits.length===5&&["prepared","recorded"].includes(r.counsel));
}
export function trailCoherent(r,p,facts){return validTrail(r)&&(r===undefined||trailEligible(p,facts));}
export function salvageTrail(r,p,facts){return r&&trailCoherent(r,p,facts)?{version:1,visits:[...r.visits],safePoint:r.safePoint,...(r.counsel?{counsel:r.counsel}:{})}:undefined;}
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
 if(!a||action.room!==TRAIL_SECTOR||!["interact","prepare-counsel"].includes(action.type)||!Number.isFinite(pos?.x)||!Number.isFinite(pos?.z)||Math.hypot(pos.x-a.x,pos.z-a.z)>a.radius||blocked(plan.id,pos.x,pos.z,plan))return no;
 const distance=Math.hypot(pos.x-a.x,pos.z-a.z),n=Math.max(1,Math.ceil(distance/.15));
 for(let i=1;i<=n;i++)if(blocked(plan.id,pos.x+(a.x-pos.x)*i/n,pos.z+(a.z-pos.z)*i/n,plan))return no;
 const reply=(message,extra={})=>({...no,handled:true,message,...extra});
 if(!trailEligible(p,facts)||!trailCoherent(r,p,facts))return reply("Primeiro confira a rota de serviço e identifique legitimamente o mecanismo com as permissões da Coordenação.");
 const v=trailView(r);
 if(v.done){
  if(a.id==="trail-landing"&&!r.counsel){
   if(action.type==="prepare-counsel")return reply("Esboço anotado no patamar: caminho livre e limiar observado. Leve o registro ao retrato da guardiã no térreo e peça seu conselho.",{changed:true,record:{...r,counsel:"prepared"}});
   return reply("A trilha está concluída. Prepare uma nota sobre o limite encontrado, para discutir com a guardiã.",{counselOffer:true});
  }
  return reply("A trilha de ida e volta já está registrada. O patamar é a referência segura no atlas; não há teleporte.");
 }
 if(action.type!=="interact")return no;
 if(a.id!==v.next)return reply("A próxima referência é "+v.label+". Faça o percurso a pé; os marcos não são selecionáveis à distância.");
 const visits=TRAIL_STEPS.slice(0,v.completed+1),next={version:1,visits,safePoint:visits.length===TRAIL_STEPS.length?TRAIL_STEPS[0]:null};
 const upcoming=trailView(next);
 return reply(upcoming.done?"A ida e a volta foram conferidas. Patamar anotado como ponto seguro de retorno no atlas. Nenhuma porta ou selo foi alterado.":labels[a.id]+" registrada ("+visits.length+"/5). Siga a pé até "+upcoming.label+".",{changed:true,completed:upcoming.done,record:next});
}
export const counselDone=r=>trailDone(r)&&r?.counsel==="recorded";
export const counselNote=r=>counselDone(r)?{title:"O conselho do guardião",place:"Patamar do subsolo / Galeria de Retratos",detail:"Após percorrer ida e volta, a guardiã orientou a separar a rota de serviço observada, a interpretação das inscrições e as condições ainda não demonstradas do mecanismo. Nenhuma autorização, selo ou verdade histórica nova foi concedida."}:null;
const counselChoices=Object.freeze([{id:"route",label:"Registrar somente o corredor e ignorar a leitura dos sinais."},{id:"bounded",label:"Registrar a rota observada e a leitura como hipótese; manter o mecanismo sujeito às condições verificáveis."},{id:"mechanism",label:"Usar a autorização de serviço como confirmação da leitura do mecanismo."}]);
export function counselAction(r,p,f,action,blocked){
 const no={handled:false,changed:false,record:r},pos=action?.position;
 if(action?.room!=="hall"||action.actor!=="portrait"||!trailCoherent(r,p,f)||!trailDone(r)||!r.counsel||!f.registered||!p.guardian?.reported||!Number.isFinite(pos?.x)||!Number.isFinite(pos?.z)||!Number.isFinite(pos?.y)||Math.abs(pos.y)>.3||typeof blocked!=="function"||Math.hypot(pos.x+26.6,pos.z+37.6)>1.8||blocked(pos.x,pos.z))return no;
 const dist=Math.hypot(pos.x+26.6,pos.z+37.6),n=Math.max(1,Math.ceil(dist/.15));for(let i=1;i<=n;i++){const t=i/n;if(blocked(pos.x+(-26.6-pos.x)*t,pos.z+(-37.6-pos.z)*t))return no;}
 const reply=(message,extra={})=>({...no,handled:true,message,...extra});
 if(counselDone(r))return reply("Retrato da guardiã • O seu relato já foi confrontado com o percurso. Conserve os registros.");
 if(action.type==="interact")return reply("Retrato da guardiã • Você passou pelo patamar, depósitos e limiar e voltou até o ponto seguro. A licença de serviço permite essa rota, mas não demonstra a condição do mecanismo. Que conclusão preserva o percurso e a hipótese sem presumir uma autorização maior?",{choices:counselChoices});
 if(action.type!=="answer"||!counselChoices.some(c=>c.id===action.choice))return no;
 if(action.choice!=="bounded")return reply("Retrato da guardiã • Reconsidere: mantenha as duas evidências, distinguindo o que viu do que ainda precisa verificar.",{choices:counselChoices});
 return reply("Retrato da guardiã • Essa é uma hipótese responsável. Você já conhece o caminho de volta. Preserve a anotação, sem forçar passagem alguma.",{changed:true,completed:true,record:{...r,counsel:"recorded"}});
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
