// Presentation and interaction targeting use the same reachable approach.
export function contextualActor(actors,position,{preferredId=null,eligible=()=>true,blocked=()=>false}={}){
 let best=null,bestDistance=Infinity;
 for(const actor of actors){
  if(!actor||!eligible(actor))continue;
  const distance=Math.hypot(position.x-actor.x,position.z-actor.z);
  if(!Number.isFinite(distance)||distance>actor.radius)continue;
  if(actor.approach){
   const steps=Math.max(1,Math.ceil(distance/.15));
   let clear=true;for(let i=0;i<=steps;i++){const t=i/steps;if(blocked(position.x+(actor.x-position.x)*t,position.z+(actor.z-position.z)*t)){clear=false;break;}}
   if(!clear)continue;
  }
  if(actor.id===preferredId)return actor;
  if(distance<bestDistance){best=actor;bestDistance=distance;}
 }
 return best;
}
export const registrationNeedsLumen=(inside,registration,actor)=>inside&&registration===3&&actor?.id==="seal";
