import {AERIAL_BRIDGE_ID} from "./aerial-bridge-geometry.js";
import {AERIAL_BRIDGES,isPhysicalAerialBridge,aerialBridgeById,aerialBridgePlan,aerialBridgeSourceActor,canEnterAerialBridge} from "./aerial-bridge.js";
import {SANCTUARY_ID,sanctuaryDef} from "./sanctuary-plan.js";
import {EXTERIOR_LINKS} from "./exterior-link-routes.js";
import {HOUSE_PORTALS,housePortalByHouse} from "./house-portals.js";
import {ATRIUM_RUNTIME_DOORS,ATRIUM_RUNTIME_RETURNS,atriumReturnTarget,canUseAtriumSurface,atriumFirstHeight,atriumFirstLocation} from "./lote8-atrium-runtime.js";
import {BOTANICAL_RESERVE,MONUMENTAL_BRIDGE,LAKE_LOOKOUT} from "./garden-reserve-plan.js";
import {CORUJAL_ID,CORUJAL_LABEL,CORUJAL_PARENT,CORUJAL_LINK,corujalPlan,canEnterCorujal} from "./corujal.js";
import {allOutdoorDistricts} from "./outdoor-districts.js";
import {CEREMONY_ID,CEREMONY_LABEL} from "./ceremony-state.js";
import {ceremonyPlan} from "./ceremony-room.js";
import {CLOISTER_ID,cloisterPlan,cloisterGate,cloisterReturn} from "./cloister-court.js";
import {gardenAnnexes,gardenTerraces} from "./garden-expansion.js";
import {commonAnnex,dormAnnex} from "./residence-annexes.js";
import {staircaseLandings,grandStairReturn} from "./grand-staircase.js";
// Read-only inventory of the playable sector plans. No second geometry, saves,
// movement or permissions. Coordinates belong to each sector, not a single world.
import {academicSectors,academicPlan,academicLockReason} from "./academic-sectors.js";
import {plan as hallPlan,wingRooms} from "./reception.js";
import {gardenPlan,greenhouses,gardenGate,gardenReturn} from "./greenhouse-garden.js";
import {houseResidences,residencePlan} from "./house-residence.js";
import {residenceWings,privateResidenceWingPlan} from "./residence-wings.js";
const box=r=>r?.bounds??(Number.isFinite(r?.minX)?{minX:r.minX,maxX:r.maxX,minZ:r.minZ,maxZ:r.maxZ}:null);
const center=a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.z)?{x:a.x,z:a.z}:null;
function floorArea(rectangles){
  // Exact rectangle union: overlap at doors and corridors must not double count.
  const xs=[...new Set(rectangles.flatMap(r=>[r.minX,r.maxX]))].sort((a,b)=>a-b);
  let total=0;
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i],zs=rectangles.filter(r=>r.minX<b&&r.maxX>a).map(r=>[r.minZ,r.maxZ]).sort((u,v)=>u[0]-v[0]);
    let end=-Infinity,length=0;
    for(const [lo,hi] of zs){if(hi>end){length+=hi-Math.max(lo,end);end=hi;}}
    total+=(b-a)*length;
  }
  return total;
}
const room=(r,allowed,extra={})=>({id:r.id,label:r.label,bounds:box(r),anchor:center(r),status:allowed?"accessible":"locked",geometry:"defined",...extra});
function sector(id,label,kind,plan,allowed,rooms,extra={}){
  return {id,label,kind,status:allowed?"accessible":"locked",geometry:plan?.bounds?"defined":"pending",bounds:box(plan),footprint:floorArea(plan?.walkable??[]),rooms,...extra};
}
// The caller supplies the *same live* access predicates/wing used by main and
// the same normalized academic state used by collision, not an atlas save.
export function buildCastleMasterplan({courtyard,academicState,canEnterHall,canEnterCeremony=false,canEnterGarden,canEnterCloister,canEnterDistrict,canEnterResidence,privateWingFor,currentSector,atriumSurfaceId=null,atriumReturn=false,residencePortalReturn=null,currentPosition=null}){
  const sectors=[],edges=[],index=new Map();
  const add=s=>{sectors.push(s);index.set(s.id,s);return s;};
  const accessible=id=>index.get(id)?.status==="accessible";
  const route=(from,to,fromActor,toActor,mode,roomAllowed=true,extra={})=>{
    if(!fromActor||!toActor||!index.has(from)||!index.has(to))return;
    edges.push({from,to,mode,fromAnchor:center(fromActor),toAnchor:center(toActor),fromActor:fromActor.id??null,toActor:toActor.id??null,allowed:accessible(from)&&accessible(to)&&roomAllowed,...extra});
  };
  add(sector("court","Pátio da Academia","exterior",courtyard,true,[],{entry:center(courtyard?.anchors?.spawn)}));
  const ceremonyAllowed=canEnterCeremony===true;
  add(sector(CEREMONY_ID,CEREMONY_LABEL,"ceremony",ceremonyPlan,ceremonyAllowed,ceremonyPlan.actors.map(a=>room(a,ceremonyAllowed,{bounds:null,kind:"anchor"})),{entry:center(ceremonyPlan.entry)}));
  const hallAllowed=canEnterHall===true;
  add(sector("hall","1º nível · Térreo e recepção","floor",hallPlan,hallAllowed,[
    ...wingRooms.map(r=>room(r,hallAllowed)),
    // These existing spaces are represented by actual interaction anchors,
    // not invented room rectangles (the source plan has no separate bounds).
    ...["veyr","register","director","seal"].map(id=>hallPlan.anchors[id]).filter(Boolean).map(a=>room(a,hallAllowed,{bounds:null,kind:"anchor"})),
    ...HOUSE_PORTALS.map(a=>room(a,hallAllowed,{bounds:null,kind:"anchor",condition:canEnterResidence(a.house)?"Entrada autorizada":"Entrada visível · acesso selado"}))
  ],{level:1,entry:center(hallPlan.anchors.exit)}));
  const gardenAllowed=canEnterGarden===true;
  add(sector("garden","Jardins e estufas","exterior",gardenPlan,gardenAllowed,[...greenhouses.map(g=>room(g,gardenAllowed,{bounds:null,kind:"anchor"})),...gardenAnnexes.map(r=>room(r,gardenAllowed,{kind:"observatory"})),...gardenTerraces.map(r=>room(r,gardenAllowed,{kind:"terrace"})),room(BOTANICAL_RESERVE,gardenAllowed,{kind:"reserve"}),room({id:"garden-lake-banks",label:"Margens do Lago Ornamental",x:9.4,z:-51.0},gardenAllowed,{bounds:null,kind:"anchor"}),room(MONUMENTAL_BRIDGE,gardenAllowed,{bounds:{minX:-MONUMENTAL_BRIDGE.width/2,maxX:MONUMENTAL_BRIDGE.width/2,minZ:MONUMENTAL_BRIDGE.minZ,maxZ:MONUMENTAL_BRIDGE.maxZ},kind:"bridge"}),room(LAKE_LOOKOUT,gardenAllowed,{bounds:null,kind:"terrace"})],{entry:center(gardenReturn)}));
  add(sector(CLOISTER_ID,"Claustro dos Arcos","exterior",cloisterPlan,canEnterCloister===true,cloisterPlan.rooms.map(r=>room(r,canEnterCloister===true)),{entry:center(cloisterReturn)}));
  for(const d of allOutdoorDistricts){const allowed=canEnterDistrict?.(d.id)===true;add(sector(d.id,d.label,"exterior",d.plan,allowed,d.rooms.map(r=>room(r,allowed)),{entry:center(d.ret)}));}
  const sanctuaryAllowed=canEnterDistrict?.(SANCTUARY_ID)===true;add(sector(SANCTUARY_ID,sanctuaryDef.label,"annex",sanctuaryDef.plan,sanctuaryAllowed,sanctuaryDef.rooms.map(r=>room(r,sanctuaryAllowed)),{parent:"hall",entry:center(sanctuaryDef.spawn)}));
  for(const h of houseResidences){
    const allowed=canEnterResidence(h.id)===true,assigned=allowed?privateWingFor(h.id):null,p=residencePlan(h.id,assigned);
    const neutral=residencePlan(h.id),rooms=neutral.rooms.map(r=>room(r,allowed));
    for(const [annex,label,id] of [[commonAnnex,"Saleta de leitura",h.id+"-common-study"],[dormAnnex,"Vestiário",h.id+"-dorm-storage"]])rooms.push(room({id,label,bounds:annex.lounge,...annex.anchor},allowed,{kind:"subarea"}));
    for(const w of residenceWings){
      const privatePlan=privateResidenceWingPlan(w.id);
      for(const r of privatePlan?.rooms??[])rooms.push(room(r,allowed&&assigned===w.id,{id:h.id+"-"+r.id,wing:w.id,inActivePlan:assigned===w.id}));
      if(privatePlan?.annex)rooms.push(room({id:h.id+"-private-annex-"+w.id,label:"Saleta de armários",bounds:privatePlan.annex.lounge,...privatePlan.annex.anchor},allowed&&assigned===w.id,{wing:w.id,kind:"subarea",inActivePlan:assigned===w.id}));
    }
    add(sector(h.sector,h.name,"residence",p,allowed,rooms,{entry:center(p.anchors.entrance),assignedWing:assigned}));
  }
  const plans=new Map(academicSectors.map(def=>[def.id,academicPlan(def.id,academicState)]));
  for(const def of academicSectors){
    const p=plans.get(def.id);
    const rooms=p.rooms.map(r=>room(r,p.accessible&&!r.locked,{reason:academicLockReason(def.id,r.id,academicState),restricted:r.restricted===true}));
    if(def.id==="academic-floor-6"){
      // The original 52 remain unchanged. The canonical annex is listed as
      // sealed without giving away its hidden map or coordinates. Its genuine
      // floor bounds and accessible station appear only after the ghost clue.
      const f=p.forbidden;
      rooms.push({id:"biblioteca_proibida",label:"Biblioteca Proibida · subnível antigo",bounds:f?box(f.bounds):null,anchor:f?center(f.anchors.lamp):null,status:f?"accessible":"locked",geometry:f?"defined":"concealed",restricted:true,kind:"sublevel",reason:f?"Entrada clandestina · sujeita a ronda e advertência.":"Ala proibida · passagem ainda não descoberta.",...(f?{height:f.height,sublevels:[{label:"Acervo inferior",height:f.height,bounds:box(f.chamber)},{label:"Galeria superior",height:f.upperHeight,bounds:box(f.gallery),physicalStair:true}]}:{})});
    }
    add(sector(def.id,def.label,def.id.startsWith("academic-floor-")?"floor":"annex",p,p.accessible,rooms,{level:def.floor,parent:def.parent??null,entry:center(p.entry),academic:true}));
  }
  const corujalAllowed=canEnterCorujal(academicState);
  add(sector(CORUJAL_ID,CORUJAL_LABEL,"annex",corujalPlan,corujalAllowed,corujalPlan.rooms.map(r=>room(r,corujalAllowed,{height:r.height})),{level:2,parent:CORUJAL_PARENT,entry:center(corujalPlan.entry)}));
  for(const bridgeDef of AERIAL_BRIDGES.filter(b=>isPhysicalAerialBridge(b.id))){const bridgeId=bridgeDef.id,bridgeAllowed=canEnterAerialBridge(bridgeId,academicState),bridgePlan=aerialBridgePlan(bridgeId,academicState);
  add(sector(bridgeId,bridgeDef.label,"bridge",bridgePlan,bridgeAllowed,bridgePlan?.rooms.map(r=>room(r,true))??[],{entry:center(bridgePlan?.entry)}));
  if(bridgeAllowed)for(const [i,e] of [bridgeDef.a,bridgeDef.b].entries()){
    const source=aerialBridgeSourceActor(bridgeId,e.sector,academicState),end=bridgePlan.ends[i];
    route(e.sector,bridgeId,source,end,"physical-bridge");
    route(bridgeId,e.sector,end,source,"physical-bridge");
  }
  }
  route(CORUJAL_PARENT,CORUJAL_ID,CORUJAL_LINK,corujalPlan.entry,"orientation-door");
  route(CORUJAL_ID,CORUJAL_PARENT,corujalPlan.anchors["corujal-exit"],CORUJAL_LINK,"return");
  const portal=courtyard?.anchors?.portal&&{...courtyard.anchors.portal,id:"portal"};
  route("court",CEREMONY_ID,portal,ceremonyPlan.entry,"ceremony-portal");
  route(CEREMONY_ID,"court",ceremonyPlan.anchors["ceremony-exit"],portal,"return");
  route("court","hall",portal,hallPlan.anchors.exit,"portal");
  route("hall","court",hallPlan.anchors.exit,portal,"portal");
  route("court","garden",gardenGate,gardenReturn,"gate");
  route("garden","court",gardenReturn,gardenGate,"gate");
  route("court",CLOISTER_ID,cloisterGate,cloisterReturn,"gate");
  route(CLOISTER_ID,"court",cloisterReturn,cloisterGate,"gate");
  for(const d of allOutdoorDistricts){route(d.parent??CLOISTER_ID,d.id,d.gate,d.ret,"gate");route(d.id,d.parent??CLOISTER_ID,d.ret,d.gate,"gate");}
  route("hall",SANCTUARY_ID,sanctuaryDef.gate,sanctuaryDef.spawn,"gate");route(SANCTUARY_ID,"hall",sanctuaryDef.ret,sanctuaryDef.gate,"return");
  for(const l of EXTERIOR_LINKS)route(l.from.room,l.to.room,l.from,l.to,"exterior-threshold",true,{condition:"Porta física de circulação · passagem pareada"});
  for(const h of houseResidences){
    const p=residencePlan(h.id);
    const portal=housePortalByHouse(h.id);
    route("hall",h.sector,portal,p.anchors.entrance,"house-portal",true,{condition:"Entrada física da "+h.name+" · "+h.wing});
    route("hall",h.sector,hallPlan.anchors["grand-stairs"],p.anchors.entrance,"stairs-menu");
    if(currentSector===h.sector&&residencePortalReturn===portal.id)route(h.sector,"hall",p.anchors.exit,portal,"house-portal-return");
    else route(h.sector,"hall",p.anchors.exit,hallPlan.anchors["grand-stairs"],"return");
  }
  // The principal staircase menu exposes ONLY non-parent sectors. Linked
  // annexes are entered through their own room, never a fictitious direct path.
  // Both physical grand-stair flights now reach the same floor-2 sector.
  // The optional menu is independently preserved.
  for(const landing of staircaseLandings)route("hall","academic-floor-2",landing,plans.get("academic-floor-2").entry,"physical-stair");
  // Physical edges come exclusively from mounted runtime door/return exports.
  // The same actual collision/continuity and canonical gate validates a door
  // and its return. A valid menu-only authorization cannot extend the spine.
  const atriumDoors=new Map(ATRIUM_RUNTIME_DOORS.map(door=>[door.destination,door]));
  for(const door of atriumDoors.values()){
    const anchor=ATRIUM_RUNTIME_RETURNS[door.destination];
    if(!anchor||anchor.surfaceId!==door.surfaceId||!Number.isFinite(anchor.y))continue;
    route("hall",door.destination,door,plans.get(door.destination)?.entry,"atrium-physical-route",!!atriumReturnTarget(door.destination,academicState),{fromHeight:anchor.y,condition:"Ponte leste e escadaria física; porta no patamar"});
  }

  const direct=academicSectors.filter(d=>!d.parent);
  for(const d of direct)route("hall",d.id,hallPlan.anchors["grand-stairs"],plans.get(d.id).entry,"stairs-menu");
  for(const d of academicSectors){
    const p=plans.get(d.id),stairs=p.actors.find(a=>a.kind==="stairs"),ret=p.actors.find(a=>a.kind==="return");
    route(d.id,"hall",stairs,hallPlan.anchors["grand-stairs"],"stairs-menu");
    for(const target of direct)if(target.id!==d.id)route(d.id,target.id,stairs,plans.get(target.id).entry,"stairs-menu");
    if(ret?.destination==="hall"){
      // An elevated return exists ONLY for the live journey that entered
      // through this very door, not a menu visit or another sector's path.
      const door=atriumDoors.get(d.id),physicalReturn=door&&currentSector===d.id&&atriumReturn===true?atriumReturnTarget(d.id,academicState):null;
      if(physicalReturn)route(d.id,"hall",ret,{id:door.id,...physicalReturn},"atrium-physical-return",true,{toHeight:physicalReturn.y,condition:"Retorno à galeria pela entrada física utilizada"});
      else route(d.id,"hall",ret,d.id==="academic-floor-2"?{id:"grand-stair-west-landing",...grandStairReturn}:hallPlan.anchors["grand-stairs"],d.id==="academic-floor-2"?"physical-stair-return":"return");
    }
    else if(ret?.destination){
      const parent=plans.get(ret.destination),link=parent?.actors.find(a=>a.kind==="link"&&a.destination===d.id);
      route(d.id,ret.destination,ret,link??parent?.entry,"return");
    }
    for(const r of p.rooms.filter(r=>r.link)){
      const link=p.actors.find(a=>a.kind==="link"&&a.destination===r.link);
      // Locked parent rooms do not even instantiate the link interaction.
      if(link)route(d.id,r.link,link,plans.get(r.link)?.entry,"room-link",!r.locked);
    }
  }
  const academic=sectors.filter(s=>s.academic).flatMap(s=>s.rooms);
  const accessibleAcademic=academic.filter(r=>r.status==="accessible").length;
  const height=currentSector==="hall"&&currentPosition&&canUseAtriumSurface(atriumSurfaceId,academicState)?atriumFirstHeight(atriumSurfaceId,currentPosition.x,currentPosition.z):null;
  const location=Number.isFinite(height)?atriumFirstLocation(atriumSurfaceId):null;
  const currentPatamar=location?{surfaceId:atriumSurfaceId,label:location.label,height}:null;
  return {sectors,edges,currentSector,currentPatamar,counts:{levels:sectors.filter(s=>s.kind==="floor").length,academicRooms:academic.length,accessibleAcademic,lockedAcademic:academic.length-accessibleAcademic,accessibleSectors:sectors.filter(s=>s.status==="accessible").length,sectors:sectors.length}};
}
