// Lote 7, B — Physical south extension, not a new narrative sector.
// Original world coordinates/anchors untouched. Only the surveyed south edge
// and this added landscape are newly walkable; all old valid saves remain.
const rect=(id,minX,maxX,minZ,maxZ)=>Object.freeze({id,minX,maxX,minZ,maxZ});
export const ARRIVAL_EXTENSION_BOUNDS=Object.freeze({minX:-18,maxX:18,minZ:-15.5,maxZ:58.4});
export const ARRIVAL_EXTENSION_WALKABLE=Object.freeze([rect("arrival-south-walkable",-12,12,12.28,58.1)]);
const prop=(id,kind,x,z,w,d,extra={})=>Object.freeze({id,kind,x,z,w,d,...extra});
const pavilions=Object.freeze([-1,1].map(side=>Object.freeze({id:side<0?"west":"east",x:side*8,z:27.1,w:4.8,d:6.4})));
export const ARRIVAL_PAVILIONS=pavilions;
const props=[];
for(const p of pavilions){
  for(const dx of [-2.05,2.05])for(const dz of [-2.7,2.7])props.push(prop("arrival-pavilion-"+p.id+"-"+dx+"-"+dz,"pillar",p.x+dx,p.z+dz,.74,.74));
  props.push(prop("arrival-pavilion-bench-"+p.id,"bench",p.x+Math.sign(p.x)*1.2,p.z,.86,2.5,{yaw:Math.PI/2}));
}
for(const side of [-1,1]){
  for(const [i,z] of [20.5,35.1,42.5,54].entries())props.push(prop("arrival-tree-"+side+"-"+i,"tree",side*(i<2?10.5:9.65),z,1.65,1.65,{variant:i%2}));
  for(const [i,z] of [22.2,32.3,42.2,52.1].entries())props.push(prop("arrival-lantern-"+side+"-"+i,"lantern",side*3.65,z,.48,.48));
  for(const [i,z] of [33.6,50.4].entries())props.push(prop("arrival-bench-"+side+"-"+i,"bench",side*(i?5.9:6.45),z,2.5,.85));
}
props.push(prop("arrival-terrace-planter","planter",0,55.1,1.85,1.85));
export const ARRIVAL_EXTENSION_PROPS=Object.freeze(props);
const propObstacle=p=>rect(p.id,p.x-p.w/2,p.x+p.w/2,p.z-p.d/2,p.z+p.d/2);
// Measured original south solids: GLB carriage vertices in ±1.92 x,
// z14.25…15.75; original terrain detail bounds from makeCourtyardFacade.
// Grouped edge footprints are conservative; none touch the old walkable grid.
export const ARRIVAL_LEGACY_SOUTH_SOLIDS=Object.freeze([
  rect("arrival-legacy-carriage",-1.95,1.95,14.22,15.78),
  rect("arrival-legacy-west-edging",-11.71,-2.73,13.43,14.00),
  rect("arrival-legacy-east-edging",2.20,6.55,13.42,14.00),
  rect("arrival-legacy-west-ferns-a",-11.53,-10.07,14.18,15.14),
  rect("arrival-legacy-west-ferns-b",-8.23,-6.77,14.18,15.06),
  rect("arrival-legacy-west-ferns-c",-5.71,-4.24,14.18,15.11),
  rect("arrival-legacy-east-ferns",3.78,6.98,14.18,15.08)
]);
export const ARRIVAL_EXTENSION_OBSTACLES=Object.freeze([...ARRIVAL_LEGACY_SOUTH_SOLIDS,...props.map(propObstacle)]);
export const ARRIVAL_EXTENSION_LABELS=Object.freeze([
  Object.freeze(["Alameda da Chegada",7.65,16.3]), Object.freeze(["Pavilhões de descanso",0,27.1]), Object.freeze(["Terraço meridional",0,49.7])
]);
export const ARRIVAL_EXTENSION_BUDGET=Object.freeze({maxTriangles:12000,maxGroups:6,maxChunkTriangles:6500,maxChunkGroups:3});
const contained=(r,x,z,m)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
export function arrivalExtensionBlocked(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))return true;
  return !ARRIVAL_EXTENSION_WALKABLE.some(r=>contained(r,x,z,.34))||ARRIVAL_EXTENSION_OBSTACLES.some(r=>contained(r,x,z,-.34));
}
export function extendArrivalCourtyard(meta){
  if(!meta?.bounds||!Array.isArray(meta.walkable)||!Array.isArray(meta.obstacles))throw Error("Original courtyard metadata required");
  return {...meta,bounds:{...meta.bounds,maxZ:ARRIVAL_EXTENSION_BOUNDS.maxZ},walkable:[...meta.walkable,...ARRIVAL_EXTENSION_WALKABLE],obstacles:[...meta.obstacles,...ARRIVAL_EXTENSION_OBSTACLES],anchors:{...meta.anchors},arrivalExtension:{labels:ARRIVAL_EXTENSION_LABELS,budget:ARRIVAL_EXTENSION_BUDGET}};
}
// Legacy portable court bounds remain accepted (and normal restore validates
// them as before). Every newly accepted southern coordinate must be walkable.
export function canRestoreAddedArrivalPosition(x,z){return z>15.5&&z<=ARRIVAL_EXTENSION_BOUNDS.maxZ&&!arrivalExtensionBlocked(x,z);}
export function arrivalCourtLocation(x,z){
  if(z>=43)return {id:"arrival-terrace",label:"Terraço meridional"};
  if(z>=23&&z<34&&Math.abs(x)>4.7)return {id:"arrival-pavilion",label:"Pavilhões de descanso"};
  if(z>13)return {id:"arrival-alameda",label:"Alameda da Chegada"};
  return {id:"court",label:"Pátio central"};
}
