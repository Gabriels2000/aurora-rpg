// Physical streamed bridge traversal. No narrative grant, teleport across the
// span, access by year alone, or fake destination. Runtime integration calls
// the normal sector transition at the two actual thresholds only.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer,VertexData} from "@babylonjs/core";
import {styleColorsFor} from "./aurora-style-cards.js";
import {makeDistantMasonryAtlas,mapDistantMasonryUV} from "./distant-masonry-atlas.js";
import {academicBlocked,academicLocation,canAccessAcademicSector,canAccessAcademicRoom} from "./academic-sectors.js";
import {CORUJAL_ID,canEnterCorujal,corujalBlocked,corujalHeight,corujalLocation} from "./corujal.js";
import {aerialBridgeGeometry,BRIDGE_SCENIC_LENGTH,BRIDGE_CLEAR_WIDTH,TOWER_CIRCUIT_PORTALS,bridgePortalEntries} from "./aerial-bridge-geometry.js";
const F=Object.freeze;
const endpoint=(sector,room,label,x,z,{height=0,wallX=null,wallZ=null,axis="x",normal=0,trigger=null}={})=>F({sector,room,label,x,z,height,wallX,wallZ,axis,normal,trigger});
const north="academic-north-tower",south="academic-south-tower",clock="academic-clock-tower";
const nr="base_torre_norte",sr="base_acesso_torre_sul",cr="vestibulo_relogio",mr="corujal-perches";
const portalEnd=(id,sector,room,label)=>{const g=TOWER_CIRCUIT_PORTALS[id][sector];return endpoint(sector,room,label,g.spawnX,g.spawnZ,{height:g.y,wallX:g.x,wallZ:g.z,axis:g.axis,normal:g.normal,trigger:g.trigger});};
const make=(id,label,a,b,status,length=null)=>F({id,label,a,b,status,length});
// Four tower connections share the physical streamed implementation.
// External volumes of the extra long spans still require visual review.
// Missing destinations cannot be substituted by the botanical reserve or ordinary greenhouses.
export const AERIAL_BRIDGES=F([
 make("bridge-messengers-north","Galeria Aérea dos Mensageiros",endpoint(CORUJAL_ID,mr,"Corujal",4.15,-7.5,{height:6,wallX:3,wallZ:-7.5,normal:-1,trigger:3.45}),endpoint(north,nr,"Base da Torre Norte",-11.4,-7.4,{wallX:-12.4,wallZ:-7.4,normal:-1,trigger:-11.95}),"physical-kit-ready",BRIDGE_SCENIC_LENGTH),
 make("bridge-north-clock","Ponte das Horas Celestes",portalEnd("bridge-north-clock",north,nr,"Base da Torre Norte"),portalEnd("bridge-north-clock",clock,cr,"Vestíbulo do Relógio"),"physical-kit-ready",Math.hypot(24.5,6.1)),
 make("bridge-clock-south","Ponte do Compasso do Sul",portalEnd("bridge-clock-south",clock,cr,"Vestíbulo do Relógio"),portalEnd("bridge-clock-south",south,sr,"Base da Torre Sul"),"physical-kit-ready",Math.hypot(24.8,5.7)),
 make("bridge-south-messengers","Ponte do Retorno dos Mensageiros",portalEnd("bridge-south-messengers",south,sr,"Base da Torre Sul"),portalEnd("bridge-south-messengers",CORUJAL_ID,mr,"Corujal"),"physical-kit-ready",Math.hypot(54.1,5.9)),
 make("bridge-creature-reserve","Ponte da Reserva Mágica de Criaturas",endpoint(north,nr,"Base da Torre Norte",-8.15,-3.1),F({sector:null,room:null,label:"Reserva Mágica de Criaturas",reason:"setor específico ainda não localizado no mapa implementado"}),"blocked-missing-sector"),
 make("bridge-dangerous-greenhouse","Ponte da Estufa de Contenção",endpoint(south,sr,"Base da Torre Sul",-8.15,-3.1),F({sector:null,room:null,label:"Estufa Perigosa · contenção",reason:"setor e autorização específica de contenção ainda não definidos no runtime"}),"blocked-missing-sector")
]);
export const aerialBridgeById=id=>AERIAL_BRIDGES.find(b=>b.id===id)??null;
export function aerialEndpointAllowed(e,state){
 if(!e?.sector||!e?.room)return false;
 if(e.sector===CORUJAL_ID)return canEnterCorujal(state)&&!corujalBlocked(e.x,e.z)&&corujalHeight(e.x,e.z)===e.height&&corujalLocation(e.x,e.z).id===e.room;
 return canAccessAcademicSector(e.sector,state)&&canAccessAcademicRoom(e.sector,e.room,state)&&!academicBlocked(e.sector,e.x,e.z,state)&&academicLocation(e.sector,e.x,e.z,state).id===e.room;
}
export function canEnterAerialBridge(id,state){
 const b=aerialBridgeById(id);
 return b?.status==="physical-kit-ready"&&!(Array.isArray(state?.temporaryRestrictions)&&state.temporaryRestrictions.includes(id))&&aerialEndpointAllowed(b.a,state)&&aerialEndpointAllowed(b.b,state);
}
const rect=(minX,maxX,minZ,maxZ)=>F({minX,maxX,minZ,maxZ});
const containment=(r,x,z,margin=0)=>x>=r.minX+margin&&x<=r.maxX-margin&&z>=r.minZ+margin&&z<=r.maxZ-margin;
export function aerialBridgePlan(id,state){
 const b=aerialBridgeById(id);if(!canEnterAerialBridge(id,state))return null;
 const L=b.length/2,W=BRIDGE_CLEAR_WIDTH/2,gateWidth=BRIDGE_CLEAR_WIDTH-.34;
 const rails=F([-1,1].map(s=>rect(-L,L,s<0?-W:W-.17,s<0?-W+.17:W)));
 const bounds=rect(-L-.2,L+.2,-W-.2,W+.2),walkable=F([rect(-L,L,-W,W)]);
 const ends=F(["a","b"].map((key,i)=>{const s=i===0?-1:1,e=b[key];return F({id:id+"-exit-"+key,key,room:id,label:"Passagem para "+e.label,destination:e.sector,targetRoom:e.room,x:s*(L-.80),z:0,radius:1.20,axis:"x",normal:s,trigger:s*(L-.55),halfWidth:gateWidth/2,spawn:F({x:s*(L-.92),z:0}),destinationSpawn:F({x:e.x,z:e.z,y:e.height})});}));
 return F({id,label:b.label,bounds,walkable,obstacles:rails,actors:ends,ends,entry:ends[0].spawn,anchors:F(Object.fromEntries(ends.map(a=>[a.id,a]))),rooms:F([F({id,label:b.label,bounds:walkable[0],x:0,z:0})]),length:b.length,width:BRIDGE_CLEAR_WIDTH});
}
export function aerialBridgeBlocked(plan,x,z){
 return !plan||!Number.isFinite(x)||!Number.isFinite(z)||!plan.walkable.some(r=>containment(r,x,z,.34))||plan.obstacles.some(r=>containment(r,x,z,-.34));
}
export const canRestoreAerialBridge=(id,x,z,state)=>!aerialBridgeBlocked(aerialBridgePlan(id,state),x,z);
export function aerialBridgeStep(plan,from,to){
 if(aerialBridgeBlocked(plan,from?.x,from?.z)||aerialBridgeBlocked(plan,to?.x,to?.z))return false;
 const d=Math.hypot(to.x-from.x,to.z-from.z);if(d>.36)return false;
 const n=Math.max(1,Math.ceil(d/.06));return Array.from({length:n+1},(_,i)=>i/n).every(t=>!aerialBridgeBlocked(plan,from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t));
}
// Physical end crossing only, not an action at the center or on rails. Root
// transitions to destinationSpawn after this exact threshold result.
export function aerialBridgeCrossing(id,state,from,to){
 const p=aerialBridgePlan(id,state);if(!p||aerialBridgeBlocked(p,from?.x,from?.z)||![to?.x,to?.z].every(Number.isFinite)||Math.hypot(to.x-from.x,to.z-from.z)>.36)return null;
 for(const e of p.ends)if((to.x-from.x)*e.normal>0&&(from.x-e.trigger)*e.normal>=-.38&&(to.x-e.trigger)*e.normal>=0&&Math.abs(to.z)<=e.halfWidth-.34&&Math.abs(from.z)<=e.halfWidth-.34)return e;
 return null;
}
// Source actor must be the appropriate upper/basal room and port gate must
// be mounted by the owner before enabling the movement transition.
export function aerialBridgeSourceCrossing(id,key,state,sector,from,to){
 const b=aerialBridgeById(id);if(!b||!canEnterAerialBridge(id,state)||!["a","b"].includes(key))return null;
 const e=b[key],p=aerialBridgePlan(id,state);if(e.sector!==sector||!e.trigger||![from?.x,from?.z,to?.x,to?.z].every(Number.isFinite)||Math.hypot(to.x-from.x,to.z-from.z)>.36)return null;
 const valid=sector===CORUJAL_ID?(!corujalBlocked(from.x,from.z)&&corujalHeight(from.x,from.z)===e.height&&corujalLocation(from.x,from.z).id===e.room):(!academicBlocked(sector,from.x,from.z,state)&&academicLocation(sector,from.x,from.z,state).id===e.room);
 const axis=e.axis,across=axis==="x"?"z":"x",wall=axis==="x"?e.wallZ:e.wallX;
 if(!valid||(to[axis]-from[axis])*e.normal<=0||(from[axis]-e.trigger)*e.normal<-.38||(to[axis]-e.trigger)*e.normal<0||Math.abs(from[across]-wall)>.94||Math.abs(to[across]-wall)>.94)return null;
 return F({sector:id,spawn:p.ends.find(x=>x.key===key).spawn});
}
export function makeAerialBridgeSector(scene,id,state){
 const plan=aerialBridgePlan(id,state);if(!plan)throw new Error("Ponte não autorizada ou ainda sem geometria integrada");
 const root=new TransformNode(id,scene),material=new StandardMaterial(id+" · cantaria",scene);material.diffuseColor=Color3.White();material.specularColor=new Color3(.055,.055,.05);material.maxSimultaneousLights=3;
 const [stone,trim,slate,gold]=styleColorsFor(id);
 const parts=[],scenery=[],colors={stone,trim,shadow:"#46545D",gold,slate,window:"#b09a67"};
 const tint=(m,color,target=parts,finish=null)=>{const c=Color3.FromHexString(colors[color]),a=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<a.length;i+=4){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;a[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,a);mapDistantMasonryUV(m,finish??(color==="slate"?"slate":color==="gold"?"metal":color==="window"?"neutral":"stoneClose"));target.push(m);};
 const g=aerialBridgeGeometry(plan.length,plan.width);
 for(const a of g.boxes){const m=MeshBuilder.CreateBox(a.kind,{width:a.w,height:a.h,depth:a.d},scene);m.position.set(a.x,a.y,a.z);tint(m,a.color);}
 for(const a of g.parts){const m=new Mesh(a.kind,scene),vd=new VertexData(),norm=[];VertexData.ComputeNormals(a.positions,a.indices,norm);vd.positions=[...a.positions];vd.indices=[...a.indices];vd.normals=norm;vd.uvs=a.positions.flatMap((v,i)=>i%3===0?[v*.5,a.positions[i+2]*.5]:[]);vd.applyToMesh(m);m.convertToFlatShadedMesh();tint(m,a.color);}
 // Vestibule frames represent the actual interfaces into both existing
 // towers. Jambs are entirely outside the clear deck width and the overhead
 // stone sits above player height. No collision change/extra material.
 for(const side of [-1,1]){
  const x=side*plan.length/2;
  for(const z of [-1.64,1.64]){const m=MeshBuilder.CreateBox("tower-jamb",{width:.35,height:3.15,depth:.42},scene);m.position.set(x,1.575,z);tint(m,"stone");}
  const m=MeshBuilder.CreateBox("tower-lintel",{width:.38,height:.24,depth:3.70},scene);m.position.set(x,3.15,0);tint(m,"trim");
 }
 // Local scenic facades continue the ACTUAL endpoint tower portals.
 // Only the 132-triangle traversal kit is the original collision contract;
 // both adjacent tower wings stand outside the endpoint and clear span.
 // They never become a new room, gate, collider or teleport destination.
 const L=plan.length/2;
 function masonry(name,x,y,z,w,h,d,color,finish){const b=MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);b.position.set(x,y,z);tint(b,color,scenery,finish);return b;}
 for(const side of [-1,1]){
  const xx=side*(L+1.65);
  for(const s of [-1,1]){
   masonry("portal-tower-wing",xx,.0,s*2.55,3.2,9,1.8,"stone","wall");
   masonry("portal-tower-foundation",xx,-4.1,s*2.55,3.4,.36,2.02,"trim","stoneClose");
   masonry("portal-tower-course",xx,2.62,s*2.55,3.32,.24,2.02,"trim","stoneClose");
   masonry("portal-tower-cornice",xx,4.45,s*2.55,3.40,.25,2.04,"gold","metal");
   // Recessed-looking two-tier lancets on the actual side volumes.
   for(const y of [-1.55,1.2]){
    masonry("portal-window-recess",side*(L+.025),y,s*2.55,.055,.94,.67,"shadow");
    masonry("portal-window-glass",side*(L+.009),y,s*2.55,.026,.73,.42,"window");
    for(const z of [-.28,.28])masonry("portal-window-jamb",side*(L-.015),y,s*2.55+z,.08,.98,.09,"trim");
   }
   for(let j=0;j<3;j++)masonry("portal-crenellation",xx+side*(-.95+j*.95),4.78,s*2.55,.39,.56,1.98,"stone");
  }
  // The arch framing is above the player's height; the aperture stays open.
  masonry("portal-attached-overhead",side*(L+.63),3.9,0,1.20,1.20,3.25,"stone","wall");
  masonry("portal-brass-frieze",side*(L+.15),3.30,0,.10,.11,3.46,"gold");
  masonry("portal-slate-cap",side*(L+1.1),4.62,0,2.18,.24,3.40,"slate","slate");
 }
 // Thin mineral-top accents along the same parapet and wall footprint.
 for(const s of [-1,1])masonry("bridge-parapet-cap",0,1.08,s*(plan.width/2-.085),plan.length,.075,.19,"gold","metal");
 const atlas=makeDistantMasonryAtlas(scene);material.diffuseTexture=atlas;
  const mesh=Mesh.MergeMeshes(parts,true,true);mesh.name=id+" · tabuleiro, arcada e guarda-corpos";mesh.parent=root;mesh.material=material;mesh.isPickable=false;mesh.checkCollisions=false;mesh.freezeWorldMatrix();material.freeze();let disposed=false;
 const visual=Mesh.MergeMeshes(scenery,true,true);visual.name=id+" · continuidade visual das torres";visual.parent=root;visual.material=material;visual.isPickable=false;visual.checkCollisions=false;visual.freezeWorldMatrix();

 return {id,root,plan,actors:plan.actors,stats:F({batches:1,triangles:mesh.getTotalIndices()/3,lights:0,materials:1,sceneryTriangles:visual.getTotalIndices()/3,sceneryBatches:1,totalTriangles:(mesh.getTotalIndices()+visual.getTotalIndices())/3,totalBatches:2}),dispose(){if(disposed)return;disposed=true;root.dispose(false,false);material.dispose(false,false);atlas.dispose();}};
}

export function aerialBridgeSourceActor(id,sector,state){
 const b=aerialBridgeById(id);if(!b)return null;const e=[b.a,b.b].find(e=>e.sector===sector);if(!e?.wallX)return null;
 return Object.freeze({id:id+"-source-"+(e===b.a?"a":"b"),kind:"aerial-bridge-source",label:b.label,x:e.x,z:e.z,radius:1.1,roomId:e.room,locked:!canEnterAerialBridge(id,state),message:canEnterAerialBridge(id,state)?"Caminhe pelo portal para cruzar a ponte a pé.":"Ponte selada. Conclua as autorizações de circulação de ambas as torres."});
}
export function aerialBridgeRecovery(id,state,x=0){const b=aerialBridgeById(id);if(!b)return null;return (x>0?[b.b,b.a]:[b.a,b.b]).find(e=>aerialEndpointAllowed(e,state))??null;}

export const isPhysicalAerialBridge=id=>aerialBridgeById(id)?.status==="physical-kit-ready";
export const aerialPortalsFor=(sector,state)=>bridgePortalEntries(sector).filter(p=>isPhysicalAerialBridge(p.id)).map(p=>({...p,open:canEnterAerialBridge(p.id,state)}));
export const aerialBridgeSourceActors=(sector,state)=>aerialPortalsFor(sector,state).map(p=>aerialBridgeSourceActor(p.id,sector,state));
