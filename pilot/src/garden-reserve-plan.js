import {wings} from "./reserve-wings.js";
// Contiguous Year-1 observation landscape beyond the existing north terrace.
// Same garden permission and save room, no hidden unlocks or collectible item.
const F=Object.freeze;
const rect=(minX,maxX,minZ,maxZ)=>F({minX,maxX,minZ,maxZ});
const boxRect=(x,z,w,d)=>rect(x-w/2,x+w/2,z-d/2,z+d/2);
const prop=(id,kind,x,z,w,d,extra={})=>F({id,kind,x,z,w,d,...extra});
export const GARDEN_RESERVE_BOUNDS=F({minX:-34.5,maxX:34.5,minZ:-62.8,maxZ:7.7});
export const BOTANICAL_RESERVE=F({id:"garden-botanical-reserve",label:"Reserva Botânica",x:0,z:-36.3,minX:-13.5,maxX:13.5,minZ:-43.4,maxZ:-29.3});
export const ORNAMENTAL_LAKE=F({id:"garden-ornamental-lake",label:"Lago Ornamental",x:0,z:-51.05,minX:-8.2,maxX:8.2,minZ:-57.6,maxZ:-44.5,surfaceY:-.94});
export const MONUMENTAL_BRIDGE=F({id:"garden-monumental-bridge",label:"Ponte de Cantaria",x:0,z:-51.05,width:4.6,depth:14.7,minZ:-58.4,maxZ:-43.7});
export const LAKE_LOOKOUT=F({id:"garden-lake-lookout",label:"Mirante do Lago",x:0,z:-60.1});
export const RESERVE_WALKABLE=F([
 rect(-3.5,3.5,-30.4,-24.5), // overlaps the old central terrace by one metre
 rect(-34,34,-43.4,-29.3),
 rect(-13.5,13.5,-44.5,-42.4),
 rect(-13.5,-8.2,-58.0,-43.65),rect(8.2,13.5,-58.0,-43.65),
 rect(-2.3,2.3,-58.6,-43.6),rect(-13.5,13.5,-62.2,-57.2)
]);
export const RESERVE_WATER_AREAS=F([rect(-8.2,-2.30,-57.6,-44.5),rect(2.30,8.2,-57.6,-44.5)]);
export const RESERVE_BRIDGE_RAILS=F([rect(-2.34,-2.07,-58.35,-43.75),rect(2.07,2.34,-58.35,-43.75)]);
// Rail footprints follow the actual cap/post width, not just the water.
export const RESERVE_SHORE_RAILS=F([
 rect(-8.44,-8.04,-57.64,-44.46),rect(8.04,8.44,-57.64,-44.46),
 rect(-8.21,-2.35,-44.66,-44.30),rect(2.35,8.21,-44.66,-44.30),
 rect(-8.21,-2.35,-57.81,-57.45),rect(2.35,8.21,-57.81,-57.45)
]);
export const RESERVE_PERIMETER_RAILS=F([
 rect(-3.51,-3.19,-29.36,-25.84),rect(3.19,3.51,-29.36,-25.84),
 ...[-13.33,13.33].flatMap(x=>[rect(x-.19,x+.19,-43.4,-38),rect(x-.19,x+.19,-33,-29.3)]),
 rect(-13.33,-3.63,-29.62,-29.24),rect(3.63,13.33,-29.62,-29.24),
 rect(-13.54,-13.14,-57.6,-44.5),rect(13.14,13.54,-57.6,-44.5),
 rect(-13.40,13.40,-62.24,-61.86)
]);
const fixtures=[];
for(const side of [-1,1]){
  for(const [i,z] of [-32.8,-39.1].entries())fixtures.push(prop("reserve-bed-"+side+"-"+i,"bed",side*5.6,z,4.3,3.25,{variant:i+(side>0?2:0)}));
  for(const [i,z] of [-32.1,-40.4].entries())fixtures.push(prop("reserve-tree-"+side+"-"+i,"tree",side*11.45,z,1.65,1.65,{variant:i}));
  fixtures.push(prop("reserve-bench-"+side,"bench",side*9.15,-36.3,2.15,.85));
  fixtures.push(prop("reserve-entry-pier-"+side,"entry-pier",side*3.30,-29.7,.75,.75));
  for(const [i,z] of [-48.8,-55.1].entries())fixtures.push(prop("lake-bench-"+side+"-"+i,"bench",side*11.0,z,.85,2.1,{yaw:Math.PI/2}));
  fixtures.push(prop("lake-lookout-bench-"+side,"bench",side*5.8,-60.65,2.3,.85));
  fixtures.push(prop("lake-lookout-tree-"+side,"tree",side*11.45,-60.2,1.65,1.65,{variant:1}));
  for(const [i,z] of [-44.28,-57.85].entries())fixtures.push(prop("lake-bridge-pier-"+side+"-"+i,"bridge-pier",side*2.68,z,.67,.67));
}
fixtures.push(prop("reserve-sign-mesh","sign",-2.78,-31.0,.65,.45));
fixtures.push(prop("lake-sign-mesh","sign",-4.85,-43.57,.65,.45));
fixtures.push(prop("lookout-sign-mesh","sign",3.95,-60.5,.65,.45));
export const RESERVE_FIXTURES=F(fixtures);
export const RESERVE_OBSTACLES=F([...wings.flatMap(w=>w.obstacles),...RESERVE_WATER_AREAS,...RESERVE_BRIDGE_RAILS,...RESERVE_SHORE_RAILS,...RESERVE_PERIMETER_RAILS,...fixtures.map(p=>boxRect(p.x,p.z,p.w,p.d))]);
export const RESERVE_ACTORS=F([...wings.flatMap(w=>w.actors),
 F({id:"garden-reserve-sign",label:"Reserva Botânica · placa de observação",x:-1.55,z:-31.0,radius:1.55,message:"Reserva Botânica • Trilhas de observação e canteiros de formas variadas. Observe a folhagem e as placas; não colha, cultive ou retire espécimes. A prática depende da orientação acadêmica."}),
 F({id:"garden-lake-sign",label:"Lago Ornamental · margem",x:-3.58,z:-43.57,radius:1.55,message:"Lago Ornamental • Mantenha-se nas margens de pedra ou na ponte de cantaria. A água é exclusivamente contemplativa, sem atividades de coleta."}),
 F({id:"garden-lookout-sign",label:"Mirante do Lago · placa",x:2.68,z:-60.3,radius:1.55,message:"Mirante do Lago • Lugar de descanso e observação. A ponte e as duas margens levam de volta à Reserva e aos Jardins. Não há uma nova área além do mirante."})
]);
export const RESERVE_ATLAS=F([...wings.map(w=>F([w.label,w.side*24,-35])),F(["Reserva Botânica",0,-36.3]),F(["Lago Ornamental",5.2,-46.6]),F(["Ponte de Cantaria",0,-52.4]),F(["Mirante do Lago",0,-60.2])]);
export const RESERVE_CHUNK_BUDGET=F({maxTriangles:12000,maxGroups:4,maxChunkTriangles:6500,maxChunkGroups:2});
export function reserveLocation(x,z){
 if(Math.abs(x)>13.5&&z>=-43.4&&z<=-29.3)return wings[x<0?0:1];
 if(z>=-25.52)return null;
 if(z<-57.6)return LAKE_LOOKOUT;
 if(z<=-44.5&&z>=-57.6&&Math.abs(x)<MONUMENTAL_BRIDGE.width/2)return MONUMENTAL_BRIDGE;
 if(z<-43.3)return {id:"garden-lake-bank",label:"Margens do Lago Ornamental"};
 return BOTANICAL_RESERVE;
}
