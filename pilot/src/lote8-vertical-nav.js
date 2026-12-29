// Pure candidate surface/transition contract for a future height-aware atrium.
// Disabled by default: does not alter the existing room/save/permission system.
import {GRAND_STAIR,staircaseLandings,grandStairHeight,grandStairReturn} from './grand-staircase.js';
import {canAccessAcademicSector} from './academic-sectors.js';
const freeze=Object.freeze;
export const ATRIUM_NAV_VERSION=1;
export const ATRIUM_ELEVATIONS=freeze([0,GRAND_STAIR.landingHeight,6.12,9.48,12.84,16.2,19.56,22.92]);
const fmt=n=>String(n).padStart(2,'0');
export const atriumSpineId=n=>`atrium-L${fmt(n)}-spine`;
const rectangle=(minX,maxX,minZ,maxZ)=>freeze({minX,maxX,minZ,maxZ});
export const ATRIUM_SWITCHBACK=freeze({laneA:11.34,laneB:12.87,width:1.36,run:.48,steps:7,backZ:-54.02,frontZ:-50.66,landingEndZ:-49.18});
const S=ATRIUM_SWITCHBACK;
const span=freeze([10.62,13.63]);
export const ATRIUM_UPPER_FLIGHTS=freeze(Array.from({length:6},(_,i)=>{
  const level=i+2,y0=ATRIUM_ELEVATIONS[level-1],y1=ATRIUM_ELEVATIONS[level],mid=(y0+y1)/2;
  const lower=freeze({id:`atrium-L${fmt(level)}-flight-up-a`,kind:'flight',level,fromY:y0,toY:mid,x:S.laneA,z0:S.backZ,z1:S.frontZ,steps:S.steps,run:S.run,rise:(mid-y0)/S.steps,width:S.width});
  const upper=freeze({id:`atrium-L${fmt(level)}-flight-up-b`,kind:'flight',level,fromY:mid,toY:y1,x:S.laneB,z0:S.frontZ,z1:S.backZ,steps:S.steps,run:S.run,rise:(y1-mid)/S.steps,width:S.width});
  const landing=freeze({id:`atrium-L${fmt(level)}-half-landing`,kind:'half-landing',level,height:mid,bounds:rectangle(span[0],span[1],S.frontZ-.02,S.landingEndZ)});
  return freeze({level,lower,upper,landing});
}));
const legacy=staircaseLandings.map(a=>freeze({id:a.id,kind:'legacy-landing',level:2,height:GRAND_STAIR.landingHeight,anchor:freeze({x:a.x,z:a.z}),bounds:rectangle(a.x-GRAND_STAIR.railInner,a.x+GRAND_STAIR.railInner,-55.66,-54.61)}));
export const ATRIUM_BRIDGE=freeze({id:"atrium-L02-east-bridge",kind:"bridge",level:2,height:GRAND_STAIR.landingHeight,bounds:rectangle(8.84,11.56,-55.94,-54.72)});
const spine=Array.from({length:7},(_,i)=>freeze({id:atriumSpineId(i+2),kind:'spine',level:i+2,height:ATRIUM_ELEVATIONS[i+1],bounds:rectangle(span[0],span[1],-56.47,S.backZ+.02)}));
const flightSurfaces=ATRIUM_UPPER_FLIGHTS.flatMap(({lower,upper,landing})=>[lower,landing,upper]);
export const ATRIUM_VERTICAL_SURFACES=freeze([...legacy,ATRIUM_BRIDGE,...spine,...flightSurfaces]);
const byId=new Map(ATRIUM_VERTICAL_SURFACES.map(s=>[s.id,s]));
export const atriumSurfaceById=id=>byId.get(id)??null;
export function atriumSurfaceBounds(surface){return surface?.bounds??(surface?.kind==='flight'?rectangle(surface.x-surface.width/2,surface.x+surface.width/2,Math.min(surface.z0,surface.z1),Math.max(surface.z0,surface.z1)):null);}
// radius applies only to lateral edges on flights: shared end boundaries must
// permit a smooth transition onto the neighboring surface, not create gaps.
export function sampleAtriumSurface(id,x,z,radius=0){
  const s=atriumSurfaceById(id),b=atriumSurfaceBounds(s);
  if(!s||![x,z,radius].every(Number.isFinite)||radius<0||radius>.45)return null;
  const mx=s.kind==='bridge'?0:radius,mz=s.kind==='bridge'?radius:0;
  if(x<b.minX+mx-1e-6||x>b.maxX-mx+1e-6||z<b.minZ+mz-1e-6||z>b.maxZ-mz+1e-6)return null;
  if(s.kind==='spine'&&z<b.minZ+radius-1e-6||s.kind==='half-landing'&&z>b.maxZ-radius+1e-6)return null;
  if(s.kind==='legacy-landing')return grandStairHeight(x,z);
  if(s.kind!=='flight')return s.height;
  const t=Math.max(0,Math.min(1,(z-s.z0)/(s.z1-s.z0)));return s.fromY+(s.toY-s.fromY)*t;
}
const edges=[];
const add=(from,to,kind,extra={})=>edges.push(freeze({id:`${from}__${to}`,from,to,kind,...extra}));
const reverse=(a,b,kind,extra={})=>{add(a,b,kind,extra);add(b,a,kind,extra);};
// Existing stairs remain authentic independent entry points. An explicit
// physical bridge from the east landing around its existing guardrail is NOT
// implemented; keep graph disabled there until world integration verifies it.
for(const a of legacy)add(a.id,'academic-floor-2','sector-door',{targetLevel:2,legacy:true});
reverse('grand-stair-east-landing',ATRIUM_BRIDGE.id,'bridge',{requiresBridge:true,level:3});
reverse(ATRIUM_BRIDGE.id,atriumSpineId(2),'bridge',{requiresBridge:true,level:3});
for(const f of ATRIUM_UPPER_FLIGHTS){
  const {level:n,lower,landing,upper}=f;
  reverse(atriumSpineId(n),lower.id,'surface',{level:n+1});reverse(lower.id,landing.id,'surface',{level:n+1});reverse(landing.id,upper.id,'surface',{level:n+1});reverse(upper.id,atriumSpineId(n+1),'surface',{level:n+1});
}
for(let n=2;n<=8;n++)add(atriumSpineId(n),`academic-floor-${n}`,'sector-door',{targetLevel:n});
export const ATRIUM_VERTICAL_EDGES=freeze(edges);
const edgeMap=new Map(edges.map(e=>[`${e.from}\n${e.to}`,e]));
export const atriumVerticalEdge=(from,to)=>edgeMap.get(`${from}\n${to}`)??null;
// Nonconsecutive progression is canonical: e.g. Magia/Library unlock before
// Defense/Poções. Transit permission to a higher authorized floor does not
// grant entry into the intervening room/sector. This is a proposed circulation
// contract only, and the runtime must keep each actual sector door sealed.
export function highestAuthorizedAtriumLevel(state){for(let n=8;n>=2;n--)if(canAccessAcademicSector(`academic-floor-${n}`,state))return n;return 1;}
export function assessAtriumTransition(from,to,state,{enabled=false,bridgeReady=false}={}){
  const edge=atriumVerticalEdge(from,to);
  if(!edge)return freeze({allowed:false,reason:'no-connection'});
  if(edge.legacy)return freeze({allowed:canAccessAcademicSector(to,state),reason:canAccessAcademicSector(to,state)?'legacy-gate':'sector-sealed'});
  if(!enabled)return freeze({allowed:false,reason:'feature-not-integrated'});
  if(!bridgeReady)return freeze({allowed:false,reason:'physical-bridge-not-integrated'});
  const allowed=edge.kind==='sector-door'?canAccessAcademicSector(to,state):highestAuthorizedAtriumLevel(state)>=edge.level;
  return freeze({allowed,reason:allowed?'authorized':edge.kind==='sector-door'?'sector-sealed':'circulation-sealed'});
}
// Vertical saves must resolve height from a stable surface id and coordinates,
// never trust persisted y. No migration of Aurora.1 is performed here. Existing
// valid X/Z in hall is retained by legacy restore, not by this candidate codec.
export function recoverAtriumVerticalSave(value,state,{enabled=false,bridgeReady=false}={}){
  const fallback=why=>freeze({ok:false,reason:why,room:'hall',surfaceId:null,x:canAccessAcademicSector('academic-floor-2',state)?grandStairReturn.x:0,z:canAccessAcademicSector('academic-floor-2',state)?grandStairReturn.z:-48.4,y:canAccessAcademicSector('academic-floor-2',state)?grandStairHeight(grandStairReturn.x,grandStairReturn.z):0});
  if(!value||value.version!==ATRIUM_NAV_VERSION||value.room!=='hall'||typeof value.surfaceId!=='string')return fallback('invalid-version-or-room');
  const s=atriumSurfaceById(value.surfaceId);
  if(!s)return fallback('unknown-surface');
  if(s.kind!=='legacy-landing'&&(!enabled||!bridgeReady))return fallback('feature-not-integrated');
  if(s.kind!=='legacy-landing'&&highestAuthorizedAtriumLevel(state)<(s.kind==='spine'?s.level:s.level+1))return fallback('permission-no-longer-valid');
  const y=sampleAtriumSurface(s.id,value.x,value.z,.34);
  if(y===null||('y' in value&&(!Number.isFinite(value.y)||Math.abs(value.y-y)>.13)))return fallback('invalid-position-or-height');
  if(s.kind==='legacy-landing'&&Math.abs(y-GRAND_STAIR.landingHeight)>.01)return fallback('invalid-legacy-landing');
  return freeze({ok:true,reason:'valid',room:'hall',surfaceId:s.id,x:value.x,z:value.z,y});
}

// Proposed incremental movement validation. Requires actual adjacent geometry
// and short horizontal/vertical movement; graph permission alone never
// teleports between floors. Legacy ground flight movement remains untouched.
export function tryAtriumVerticalStep(from,to,state,options={}){
  const invalid=reason=>freeze({ok:false,reason});
  if(!from||!to||typeof from.surfaceId!=="string"||typeof to.surfaceId!=="string")return invalid('invalid-pose');
  const origin=recoverAtriumVerticalSave({version:ATRIUM_NAV_VERSION,room:'hall',...from},state,options);
  const target=recoverAtriumVerticalSave({version:ATRIUM_NAV_VERSION,room:'hall',...to},state,options);
  if(!origin.ok||!target.ok)return invalid('surface-unavailable');
  if(Math.hypot(target.x-origin.x,target.z-origin.z)>.46||Math.abs(target.y-origin.y)>.26)return invalid('not-a-contiguous-step');
  if(origin.surfaceId!==target.surfaceId&&!assessAtriumTransition(origin.surfaceId,target.surfaceId,state,options).allowed)return invalid('transition-sealed');
  return freeze({ok:true,reason:'contiguous-step',surfaceId:target.surfaceId,x:target.x,z:target.z,y:target.y});
}
