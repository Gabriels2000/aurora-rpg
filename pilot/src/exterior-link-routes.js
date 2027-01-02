// Physical local thresholds between existing streamed sectors. No new sector,
// menu destination or vertical route. A pair has matching opening width,
// opposing outward normals and stable two-way spawn points.
const F=Object.freeze;
function endpoint(id,room,label,x,z,axis,boundary,normal,trigger,spawnX,spawnZ){return F({id,room,label,x,z,radius:1.65,kind:'exterior-link',axis,boundary,normal,trigger,halfWidth:1.6,spawn:F({x:spawnX,z:spawnZ})});}
export const GARDEN_CLOISTER_GATE=endpoint('garden-claustro-gate','garden','Passagem oeste · Claustro dos Arcos',-18.8,4.5,'x',-20.3,-1,-19.72,-18.75,4.5);
export const CLOISTER_GARDEN_GATE=endpoint('claustro-garden-gate','cloister','Passagem leste · Jardins',16.0,-7.8,'x',17.72,1,17.05,16.0,-7.8);
export const CLOISTER_WEST_WING_GATE=endpoint('claustro-west-wing-gate','cloister','Porta norte · Galeria de Retratos e Estátuas',-10.5,-13.10,'z',-14.72,-1,-14.15,-10.5,-13.05);
export const WEST_WING_CLOISTER_GATE=endpoint('west-wing-claustro-gate','hall','Porta sul · Claustro dos Arcos',-47.0,-31.85,'z',-30.10,1,-30.95,-47.0,-31.9);
export const EXTERIOR_LINK_PAIRS=F([F({id:'garden-claustro',a:GARDEN_CLOISTER_GATE,b:CLOISTER_GARDEN_GATE}),F({id:'claustro-west-wing',a:CLOISTER_WEST_WING_GATE,b:WEST_WING_CLOISTER_GATE})]);
export const EXTERIOR_LINKS=F(EXTERIOR_LINK_PAIRS.flatMap(p=>[F({pair:p.id,from:p.a,to:p.b}),F({pair:p.id,from:p.b,to:p.a})]));
export function exteriorLinkByActor(room,id){return EXTERIOR_LINKS.find(l=>l.from.room===room&&l.from.id===id)??null;}
export function exteriorLinkAuthorized(link,allowed){return EXTERIOR_LINKS.includes(link)&&typeof allowed==='function'&&allowed(link.from.room)===true&&allowed(link.to.room)===true;}
export function exteriorLinkNear(link,room,position){return EXTERIOR_LINKS.includes(link)&&link.from.room===room&&[position?.x,position?.z].every(Number.isFinite)&&Math.hypot(position.x-link.from.x,position.z-link.from.z)<=link.from.radius;}
export function exteriorLinkCrossing(room,from,to,allowed){
 if(![from?.x,from?.z,to?.x,to?.z].every(Number.isFinite))return null;
 for(const l of EXTERIOR_LINKS){const e=l.from;if(e.room!==room||!exteriorLinkAuthorized(l,allowed))continue;
  const cross=e.axis==='x'?'z':'x',d=(to[e.axis]-from[e.axis])*e.normal;
  if(d<=1e-6||Math.abs(to[cross]-e[cross])>e.halfWidth-.38||Math.abs(from[cross]-e[cross])>e.halfWidth-.38)continue;
  if((to[e.axis]-e.trigger)*e.normal>=0&&(from[e.axis]-e.trigger)*e.normal>=-.45&&(from[e.axis]-e.boundary)*e.normal<0)return l;
 }
 return null;
}
// A large input step may overshoot the safe edge; evaluate the actual gate
// contact point rather than rejecting the whole step beyond the loaded floor.
export function exteriorLinkContact(link,from,to){const e=link.from,delta=to[e.axis]-from[e.axis],t=delta===0?0:Math.max(0,Math.min(1,(e.trigger-from[e.axis])/delta));return {x:from.x+(to.x-from.x)*t,z:from.z+(to.z-from.z)*t};}
// Render in the sector's own existing batches. Gate opening is actual wall
// cutout; denied leaves visibly close the portal, and floor collision still
// prevents stepping out into unloaded void. Box callback uses key,x,y,z,w,h,d.
export function exteriorGateParts(e,box,{open=false,stone='stone',trim='trim',iron='dark',crest='gold'}={}){
 const axis=e.axis==='x',t=axis?e.z:e.x,place=(key,u,y,w,h,d)=>box(key,axis?e.boundary:u,y,axis?u:e.boundary,axis?d:w,h,axis?w:d);
 for(const s of [-1,1]){const u=t+s*(e.halfWidth+.14);place(stone,u,1.56,.34,3.12,.54);place(trim,u,2.99,.46,.18,.65);place(stone,u,.12,.36,.24,.52);}
 place(stone,t,3.17,e.halfWidth*2+.62,.34,.56);place(trim,t,3.37,e.halfWidth*2+.70,.10,.65);place(crest,t,3.19,.57,.20,.59);
 if(!open){for(let i=-3;i<=3;i++)place(iron,t+i*.44,1.52,.09,2.96,.15);place(iron,t,1.55,e.halfWidth*2,.13,.20);place(crest,t,1.55,.23,.24,.26);}
}
