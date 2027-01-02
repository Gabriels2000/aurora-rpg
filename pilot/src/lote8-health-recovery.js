// Fictional game HP only. The pending record lives beside HP in the existing
// portable vitals record; position is committed before HP is restored.
const SOURCES=new Set(["diagnostic","legacy","duel","challenge-hazard","mission-hazard"]);
export const RECOVERY_SOURCES=Object.freeze([...SOURCES]);
const finite=(n)=>Number.isFinite(n),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function validRecoveryMarker(r){
 return !!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===2&&r.version===1&&SOURCES.has(r.source);
}
export function validPortableRecovery(v){
 return v?.recovery===undefined||v.hp===0&&validRecoveryMarker(v.recovery);
}
export function normalizePlayerVitals(raw){
 const maxHp=raw?.version===1&&finite(Number(raw.maxHp))?clamp(Math.floor(Number(raw.maxHp)),1,1000):100;
 const hp=raw?.version===1&&finite(Number(raw.hp))?clamp(Math.floor(Number(raw.hp)),0,maxHp):maxHp;
 return {hp,maxHp,...(hp===0?{recovery:validRecoveryMarker(raw?.recovery)?{...raw.recovery}:{version:1,source:"legacy"}}:{})};
}
export function applyDamageToVitals(vitals,amount,source){
 if(vitals.recovery||!SOURCES.has(source)||source==="legacy"||!finite(amount)||amount<=0)return {changed:false,vitals};
 const hp=Math.max(0,vitals.hp-Math.max(1,Math.floor(amount)));
 if(hp===vitals.hp)return {changed:false,vitals};
 return {changed:true,vitals:{hp,maxHp:vitals.maxHp,...(hp===0?{recovery:{version:1,source}}:{})}};
}
export function applyHealToVitals(vitals,amount){
 if(vitals.recovery||!finite(amount)||amount<=0)return {changed:false,vitals};
 const hp=Math.min(vitals.maxHp,vitals.hp+Math.floor(amount));if(hp===vitals.hp)return {changed:false,vitals};
 return {changed:true,vitals:{hp,maxHp:vitals.maxHp}};
}
// A future actual duel/hazard controller attests an accepted, authoritative
// hit and consumes the resulting receipt once. No live combat or hazard is
// installed here; ordinary exercises and quiz mistakes cannot issue receipts.
const damageReceipts=new WeakMap();
export function createGameplayDamageAuthority(source){
 if(!["duel","challenge-hazard","mission-hazard"].includes(source))throw Error("Unsupported fictional damage source");
 const issued=new Set();
 return Object.freeze({attestAcceptedHit({amount,accepted,hitId}={}){
  if(accepted!==true||!finite(amount)||amount<1||typeof hitId!=="string"||!hitId.trim()||hitId.length>96||issued.has(hitId))return null;
  issued.add(hitId);if(issued.size>128)issued.delete(issued.values().next().value);
  const receipt=Object.freeze({source,amount:Math.floor(amount),hitId});damageReceipts.set(receipt,{consumed:false});return receipt;
 }});
}
export function applyCommittedGameplayDamage(vitals,receipt,persist){
 const state=damageReceipts.get(receipt);if(!state||state.consumed)return {changed:false,vitals};
 const result=applyDamageToVitals(vitals,receipt.amount,receipt.source);
 if(!result.changed)return result;
 if(!persist(result.vitals))return {changed:false,vitals,failed:true};
 state.consumed=true;return result;
}
const safe=(blocked,p)=>p&&finite(p.x)&&finite(p.z)&&typeof blocked==="function"&&!blocked(p.x,p.z);
export function courtRecoveryBlocked(plan,x,z){
 const b=plan?.bounds;if(!b||!Array.isArray(plan.walkable)||!Array.isArray(plan.obstacles))return true;
 const inside=(r,m)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
 return !inside(b,.34)||!plan.walkable.some(r=>inside(r,.34))||plan.obstacles.some(r=>inside(r,-.34));
}
export function recoveryDestination({infirmaryAuthorized=false,plan,academicBlocked,academicLocation,courtPlan}={}){
 if(infirmaryAuthorized&&plan?.id==="academic-floor-2"&&plan.accessible){
  const room=plan.rooms.find(r=>r.id==="enfermaria"&&!r.locked);
  const beds=room?plan.props.filter(p=>p.kind==="bed"&&p.x>room.minX&&p.x<room.maxX&&p.z>room.minZ&&p.z<room.maxZ):[];
  for(const bed of beds){for(const sign of [-1,1]){
   // Beside the actual bed; never place the collider inside its solid base.
   const p={x:bed.x+sign*(bed.w/2+1.02),z:bed.z};
   if(safe((x,z)=>academicBlocked(plan.id,x,z,plan),p)&&academicLocation(plan.id,p.x,p.z,plan)?.id===room.id)return {room:plan.id,...p,kind:"infirmary"};
  }}
 }
 const spawn=courtPlan?.anchors?.spawn??{x:0,z:10};
 for(const p of [spawn,{x:0,z:10}])if(safe((x,z)=>courtRecoveryBlocked(courtPlan,x,z),p))return {room:"court",x:p.x,z:p.z,kind:"court"};
 return null;
}
// Crash-consistent order: pending HP=0 was saved before this routine.
// If position save or final vitals write fails, keep pending; reload or
// explicit retry safely repeats the same legal recovery with no rewards.
export function finalizeRecovery(vitals,{placeAndSave,persist}={}){
 if(vitals.hp!==0||!validRecoveryMarker(vitals.recovery))return {ok:false,vitals,reason:"not-pending"};
 let placed=false;try{placed=placeAndSave()===true;}catch{}
 if(!placed)return {ok:false,vitals,reason:"position-save"};
 const next={hp:vitals.maxHp,maxHp:vitals.maxHp};
 let stored=false;try{stored=persist(next)===true;}catch{}
 if(!stored)return {ok:false,vitals,reason:"vitals-save"};
 return {ok:true,vitals:next};
}
