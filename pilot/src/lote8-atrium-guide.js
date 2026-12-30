// Read-only local guidance. Every suggested leg is sampled through the same
// live movement resolver as the player. No teleport, save, gate or new route.
import {ATRIUM_SWITCHBACK,atriumSurfaceById} from './lote8-vertical-nav.js';
import {atriumRuntimeStep,atriumPhysicalMaxLevel,atriumDoorAvailable,canUseAtriumSurface} from './lote8-atrium-runtime.js';
import {GRAND_STAIR,stairFlightAt,staircaseLandings} from './grand-staircase.js';
const {laneA:A,laneB:B}=ATRIUM_SWITCHBACK;
const legacyEast=GRAND_STAIR.centers[1],baseZ=-48.4,bridgeZ=-55.35,spineZ=-54.4,halfZ=-50.34,flightZ=-52.2;
const finite=p=>[p?.x,p?.y,p?.z].every(Number.isFinite);
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
// A guide returns only the next physical leg, never an entire flattened
// eight-floor line across stacked geometry. It is safe to recompute on arrival.
export function atriumGuideLeg(p,targetLevel,state,blocked){
 if(!finite(p)||typeof blocked!=='function'||(!Number.isInteger(targetLevel)&&targetLevel!==null)||targetLevel!==null&&(targetLevel<2||targetLevel>atriumPhysicalMaxLevel(state)))return null;
 const sid=p.surfaceId??null,s=atriumSurfaceById(sid),legacy=stairFlightAt(p.x,p.z),groundTarget=targetLevel===null;
 if(sid&&!canUseAtriumSurface(sid,state))return null;
 if(!sid&&legacy===null&&targetLevel===null)return null;
 let points,label;
 const desc=groundTarget||targetLevel===2;
 if(s?.kind==='bridge'){
  if(desc){points=[[p.x,bridgeZ],[8.5,bridgeZ]];label='Ponte do Átrio · retornar à escadaria leste';}
  else{points=[[p.x,bridgeZ],[A,bridgeZ],[A,spineZ]];label='Ponte do Átrio · galeria do 2º nível';}
 }else if(s?.kind==='spine'){
  if(targetLevel===s.level&&s.level>=3){points=[[12.12,-55.4]];label=targetLevel+'º nível · Porta do patamar';}
  else if(s.level===2&&desc){points=[[A,bridgeZ],[8.5,bridgeZ]];label='2º nível · ponte para escadaria leste';}
  else if(!desc&&targetLevel>s.level){points=[[A,spineZ],[A,flightZ]];label='Escadaria · subir ao '+(s.level+1)+'º nível';}
  else {points=[[B,spineZ],[B,flightZ]];label='Escadaria · descer ao '+(s.level-1)+'º nível';}
 }else if(s?.kind==='flight'){
  const up=!desc&&targetLevel>s.level,lower=s.id.endsWith('-a');
  points=[[s.x,p.z],[s.x,lower?(up?halfZ:spineZ):(up?spineZ:halfZ)]];
  label='Escadaria · '+(up?'subir':'descer')+' ao próximo patamar';
 }else if(s?.kind==='half-landing'){
  const up=!desc&&targetLevel>s.level,lane=up?B:A;
  // First move along the landing, then across to the proper staircase lane.
  points=[[p.x,halfZ],[lane,halfZ],[lane,flightZ]];
  label='Patamar intermédio · '+(up?'subir':'descer');
 }else if(!sid){
  if(legacy!==null){
   if(groundTarget||targetLevel>2&&legacy!==legacyEast){points=[[legacy,p.z],[legacy,baseZ]];label='Descer ao térreo';}
   else if(targetLevel===2){points=[[legacy,p.z],[legacy,bridgeZ]];label='2º nível · Porta do patamar';}
   else {points=[[legacyEast,p.z],[legacyEast,bridgeZ],[A,bridgeZ]];label='Escadaria leste · ponte do Átrio';}
  }else{
   // Only finish the approach when the player has already reached a real
   // staircase foot. From farther away the original wall-aware route is used.
   const lane=targetLevel===2?GRAND_STAIR.centers.reduce((a,b)=>Math.abs(a-p.x)<Math.abs(b-p.x)?a:b):legacyEast;
   if(targetLevel===null||Math.hypot(p.x-lane,p.z-baseZ)>1.1)return null;
   points=[[lane,baseZ],[lane,-50.2]];label="Escadaria · subir pela entrada física";
  }
 }else return null;
 if(targetLevel===2&&!sid&&staircaseLandings.some(a=>Math.hypot(p.x-a.x,p.z-a.z)<=a.radius&&p.y>=GRAND_STAIR.landingHeight-.12))return {path:[p],label,interaction:true};
 if(sid&&targetLevel!==null&&atriumDoorAvailable(sid,p.x,p.z,state)?.level===targetLevel)return {path:[p],label,interaction:true};
 let cursor={surfaceId:sid,x:p.x,z:p.z,y:p.y},path=[{...cursor}];
 for(const [x,z] of points){
  const from=cursor,d=distance(from,{x,z});if(d<.025)continue;
  const n=Math.ceil(d/.16);if(n>75)return null;
  for(let i=1;i<=n;i++){
   const t=i/n,nx=from.x+(x-from.x)*t,nz=from.z+(z-from.z)*t;
   // Match the engine's X then Z resolver, including surface overlap
   // precedence. Do not recommend a diagonal that real input cannot follow.
   const first=atriumRuntimeStep(cursor,nx,cursor.z,state,blocked);
   if(!first.ok)return null;
   const next=atriumRuntimeStep(first,nx,nz,state,blocked);
   if(!next.ok)return null;
   cursor=next;
   // Preserve height and at least one leg waypoint close to the avatar.
   if(i===n||i%5===0)path.push({x:cursor.x,y:cursor.y,z:cursor.z,surfaceId:cursor.surfaceId});
  }
 }
 return {path,label};
}
