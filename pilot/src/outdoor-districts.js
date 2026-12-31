import {protectedGardenDistricts,protectedGardenDistrict,protectedGardenAuthorized,protectedGardenLockReason,protectedGardenBlocked,protectedGardenLocation,makeProtectedGardenDistrict} from "./wildlife-annex-access.js";
import {mapExteriorFinish} from "./distant-masonry-atlas.js";
import {styleColorsFor} from "./aurora-style-cards.js";
import {SANCTUARY_ID,sanctuaryDef,sanctuaryBlocked,sanctuaryLocation} from "./sanctuary-plan.js";
import {makeSanctuary} from "./sanctuary-world.js";
import {drawCollection} from "./court-collections.js";
// Lote 7-D: two genuine exterior sectors, with independent geometry/permissions.
// Every route returns through its real Claustro gate. No invented founders,
// new spell mastery, classroom, item reward, calendar unlock or quick travel.
import {Color3,Mesh,MeshBuilder,PBRMaterial,TransformNode,VertexBuffer} from "@babylonjs/core";
import {normalizeAcademicAccess} from "./academic-access.js";
import {academicArrivalComplete} from "./academic-sectors.js";
import {makeCastleExterior,exteriorClearsSight} from "./castle-exterior.js";
export const ARTES_ID="court-artes",FUNDADORES_ID="court-fundadores";
const rect=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
const footprint=(p)=>({...rect(p.x-p.w/2,p.x+p.w/2,p.z-p.d/2,p.z+p.d/2),id:p.id});
const contains=(r,x,z,m=0)=>x>=r.minX-m&&x<=r.maxX+m&&z>=r.minZ-m&&z<=r.maxZ+m;
const prop=(id,type,x,z,w,d,extra={})=>({id,type,x,z,w,d,...extra});
const actor=(id,label,x,z,message)=>({id,label,x,z,radius:1.7,message});
const district=(id,label,orientation,side,width,depth,rooms,props,actors,routes)=>{
 const bounds=rect(-width/2,width/2,-depth/2,depth/2),ret={id:id+"-return",label:"Voltar ao Claustro dos Arcos",x:0,z:depth/2-1.5,radius:1.9};
 const gate={id:id+"-gate",label:"Portão · "+(id===ARTES_ID?"Artes Arcanas":"Fundadores"),x:side*16.2,z:8.25,radius:1.75,kind:"district-gate",destination:id};
 const spawn={x:0,z:depth/2-2.7},returnSpawn={x:side*15.8,z:8.25};
 const walls=[prop(id+"-wall-w","wall",-width/2+.26,0,.60,depth),prop(id+"-wall-e","wall",width/2-.26,0,.60,depth),prop(id+"-wall-n","wall",0,-depth/2+.25,width,.60),prop(id+"-wall-sw","wall",-(width/2+2)/2,depth/2-.25,width/2-2,.60),prop(id+"-wall-se","wall",(width/2+2)/2,depth/2-.25,width/2-2,.60)];
 const allActors=[ret,...actors];
 return Object.freeze({id,label,orientation,gate,ret,spawn,returnSpawn,props,routes,rooms,actors:allActors,plan:{bounds,walkable:[bounds],obstacles:[...props,...walls].filter(p=>p.solid!==false).map(footprint),anchors:Object.fromEntries(allActors.map(a=>[a.id,a])),rooms}});
};
const room=(id,label,minX,maxX,minZ,maxZ)=>({id,label,bounds:rect(minX,maxX,minZ,maxZ),x:(minX+maxX)/2,z:(minZ+maxZ)/2});
const lane=(id,waypoints,phase,behavior,idle)=>({id,waypoints,speed:.7,phase,area:"academic",role:"student",...(behavior?{behavior,idle}:{})});
const artesProps=[
 ...[-1,1].flatMap(s=>[
  prop("artes-atelier-"+s,"workbench",s*12.4,-5.8,2.4,1.05),
  prop("artes-seat-"+s,"bench",s*11.5,8.2,2.6,.8),
  prop("artes-bed-"+s,"bed",s*10.8,-.8,5.2,4.0),
  prop("artes-marker-"+s,"practice",s*5.4,-5.9,1.15,1.15),
  prop("artes-lantern-"+s,"lantern",s*7.8,10.9,.55,.55),
  prop("artes-col-"+s,"column",s*13.4,-11.5,.75,.75)
 ]),
 prop("artes-north-table","workbench",0,-12.8,3.7,1.2),
 prop("artes-north-col-left","column",-5.3,-11.5,.75,.75),
 prop("artes-north-col-right","column",5.3,-11.5,.75,.75),
 prop("artes-sign","marker",0,-14.3,.8,.4)
];
const foundersProps=[
 ...[-1,1].flatMap(s=>[
  prop("founders-grove-"+s,"grove",s*10.0,-4.0,5.8,6.2),
  prop("founders-bed-"+s,"bed",s*10.0,5.2,5.8,4.6),
  prop("founders-seat-"+s,"bench",s*14.2,-.1,2.5,.8),
  prop("founders-lamp-"+s,"lantern",s*5.7,8.7,.55,.55),
  prop("founders-col1-"+s,"column",s*13.2,-10.8,.68,.68),
  prop("founders-col2-"+s,"column",s*16.2,-10.8,.68,.68)
 ]),
 prop("house-aurora","monolith",-4.9,-11.2,2.0,2.0,{house:"Aurora",tint:"#c19a43"}),
 prop("house-brumafria","monolith",0,-12.0,2.0,2.0,{house:"Brumafria",tint:"#8cb8c4"}),
 prop("house-raizalta","monolith",4.9,-11.2,2.0,2.0,{house:"Raizalta",tint:"#739766"}),
 prop("founders-plaque","marker",0,1.7,.9,.6)
];
export const outdoorDistricts=Object.freeze([
 district(ARTES_ID,"Pátio das Artes Arcanas","defense-orientation",-1,34,32,
  [room("artes-plaza","Largo de prática",-8,8,-9.4,9.8),room("artes-west","Galeria dos materiais",-16,-8,-10,13),room("artes-east","Largo de observação",8,16,-10,13),room("artes-north","Pavilhão de estudos",-16,16,-15,-10),room("artes-south","Entrada do Claustro",-8,8,10,15)],
  artesProps,[
   actor("artes-pigments","Examinar os pigmentos",12.4,-4.4,"Ocre, anil e carmim. A régua marca a largura da faixa. O pincel fino serve para contornar as letras antes de aplicar a cor."),
   actor("artes-practice","Círculo de observação",0,-2.0,"O círculo permite observar o efeito visual de magias que você já dominou. Use Lumen para iluminar a ponta da varinha. Nenhuma aula, conquista ou feitiço novo é concedido aqui."),
   actor("artes-bench","Bancada de materiais",-12.4,-4.2,"A bancada guarda suportes de estudo, pergaminhos e ferramentas decorativas. As experiências e avaliações continuam vinculadas às aulas autorizadas."),
   actor("artes-observation","Pilar de observação",5.4,-4.2,"O pilar tem anéis de pedra e latão para observação. Use Lumen se desejar conferir a luz; nenhuma porta ou selo será aberto."),
   actor("artes-directions","Marco das Artes",0,-10.9,"Pátio das Artes Arcanas • saída ao sul, pelo arco do Claustro. Estudos avançados continuam restritos.")
  ],[
   lane("artes-circulation",[[-3,4],[-3,7],[-1.5,7],[-1.5,4]],0),
   lane("artes-reading",[[11.5,3.3],[12.5,3.3],[12.5,5.4],[11.5,5.4]],2,"read",{x:12,z:4.2,yaw:0}),
   lane("artes-observe",[[-11.6,-9.1],[-11.6,-7.8],[-10.2,-7.8],[-10.2,-9.1]],4)
  ]),
 district(FUNDADORES_ID,"Pátio dos Fundadores","library-guidance",1,36,32,
  [room("founders-memory","Galeria das três casas",-8,8,-15,-7),room("founders-grove-w","Bosque oeste",-17,-7,-12,12),room("founders-grove-e","Bosque leste",7,17,-12,12),room("founders-plaza","Largo da memória",-7,7,-7,12),room("founders-south","Entrada do Claustro",-7,7,12,15)],
  foundersProps,[
   actor("founders-votives","Observar as luminárias",-4.9,-9.45,"Duas luminárias de latão emolduram cada marco. Na pedra acima delas, procure os três losangos de Aurora, o losango duplo de Brumafria e a folha de Raizalta."),
   actor("founders-memory","Marcos das três casas",0,-9.6,"Três marcos representam Aurora, Brumafria e Raizalta, as casas atuais da Academia. O monumento celebra a convivência; nenhuma história fundadora inédita é revelada aqui."),
   actor("founders-plaque","Placa de convivência",0,3.0,"Respeite as três casas e os caminhos autorizados. A leitura dos marcos não altera sua casa, seu progresso ou permissões."),
   actor("founders-rest","Banco do bosque",14.2,-1.25,"Sob as árvores, este banco oferece um lugar tranquilo de leitura e encontro. O descanso de fim de dia continua reservado à residência."),
   actor("founders-direction","Marco de retorno",-3,12.5,"Pátio dos Fundadores • o arco sul retorna ao Claustro dos Arcos.")
  ],[
   lane("founders-circulation",[[-3.2,4.2],[-3.2,7.2],[-1.8,7.2],[-1.8,4.2]],0),
   lane("founders-read",[[14.2,1.4],[15,1.4],[15,3],[14.2,3]],2,"read",{x:14.5,z:1.7,yaw:0}),
   lane("founders-observe",[[-4.3,-7.6],[-2.4,-7.6],[-2.4,-6.7],[-4.3,-6.7]],3)
  ])
]);
export const allOutdoorDistricts=Object.freeze([...outdoorDistricts,...protectedGardenDistricts]);
export const districtById=id=>id===SANCTUARY_ID?sanctuaryDef:allOutdoorDistricts.find(d=>d.id===id)??null;
export const districtByGate=id=>allOutdoorDistricts.find(d=>d.gate.id===id)??null;
export const districtGates=outdoorDistricts.map(d=>d.gate);
export function districtAuthorized(id,story,wallet){
 if(protectedGardenDistrict(id))return protectedGardenAuthorized(id,story,wallet);
 const d=districtById(id);if(!d)return false;
 const state={...story,prepared:wallet?.cutsceneCompleted===true,cutsceneCompleted:wallet?.cutsceneCompleted===true};
 if(!academicArrivalComplete(state))return false;
 const events=normalizeAcademicAccess(story?.academicAccess,state).events;
 return events.includes("orientation-first-year")&&events.includes(d.orientation);
}
export function districtBlocked(id,x,z){if(protectedGardenDistrict(id))return protectedGardenBlocked(id,x,z);if(id===SANCTUARY_ID)return sanctuaryBlocked(x,z);const d=districtById(id);return !d||!Number.isFinite(x)||!Number.isFinite(z)||!d.plan.walkable.some(r=>contains(r,x,z,-.34))||d.plan.obstacles.some(r=>contains(r,x,z,.34));}
export function districtLocation(id,x,z){if(protectedGardenDistrict(id))return protectedGardenLocation(id,x,z);if(id===SANCTUARY_ID)return sanctuaryLocation(x,z);const d=districtById(id);return d?.rooms.find(r=>contains(r.bounds,x,z))??{id,label:d?.label??"Pátio"};}
export function districtLockReason(id){if(protectedGardenDistrict(id))return protectedGardenLockReason(id);return id===SANCTUARY_ID?"Conclua a matrícula, Lumen e receba a Orientação Acadêmica.":id===ARTES_ID?"Conclua a Orientação Acadêmica e receba a orientação de Magia I no quarto nível.":"Conclua a Orientação Acadêmica e receba a orientação da Biblioteca Central no sexto nível.";}
const basePalette={stone:"#65736b",cut:"#9a9d88",dark:"#343f47",slate:"#27394a",path:"#8e9484",moss:"#465e45",soil:"#3e4937",wood:"#78583c",leaf:"#416a49",leaf2:"#6d8654",flower:"#b8815a",gold:"#b89b5c",amber:"#e2ad62",paper:"#d7c8a4",teal:"#31796f",stone2:"#788173",stone3:"#899083",stone4:"#919785",shade:"#354b40",slate2:"#394b54",stoneWarm:"#8b8a74",leaf3:"#335c40",leaf4:"#80965a",flower2:"#d1b275",flower3:"#a66f61"};
export function makeOutdoorDistrict(scene,id){
 if(protectedGardenDistrict(id))return makeProtectedGardenDistrict(scene,id);
 if(id===SANCTUARY_ID)return makeSanctuary(scene);
 const d=districtById(id);if(!d)throw Error("Unknown outdoor district");
 const [stoneTone,biomeTone,woodTone,goldTone]=styleColorsFor(id);
 const palette={...basePalette,stone:stoneTone,wood:woodTone,gold:goldTone,...(id===ARTES_ID?{teal:biomeTone}:{moss:biomeTone})};
 const root=new TransformNode(d.label+" | setor",scene),groups=new Map(),batches=[],materials=[],occluders=[];
 const add=(mesh,key,x,y,z,rx=0,ry=0,rz=0,group="ground")=>{
  mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);const c=Color3.FromHexString(palette[key]||key).toLinearSpace(),values=new Float32Array(mesh.getTotalVertices()*4);
  for(let i=0;i<values.length;i+=4){values[i]=c.r;values[i+1]=c.g;values[i+2]=c.b;values[i+3]=1;}
  mesh.setVerticesData(VertexBuffer.ColorKind,values);mapExteriorFinish(mesh,key);if(!groups.has(group))groups.set(group,[]);groups.get(group).push(mesh);return mesh;
 };
 const box=(k,x,y,z,w,h,depth,rx=0,ry=0,rz=0,g="ground")=>add(MeshBuilder.CreateBox("district part",{width:w,height:h,depth},scene),k,x,y,z,rx,ry,rz,g);
 const cyl=(k,x,y,z,top,bottom,h,n=9,g="ground")=>add(MeshBuilder.CreateCylinder("district round",{diameterTop:top,diameterBottom:bottom,height:h,tessellation:n},scene),k,x,y,z,0,0,0,g);
 const shrub=(x,y,z,s,k,sy=.8,sx=1,sz=1)=>{const m=MeshBuilder.CreateIcoSphere("district foliage",{radius:s,subdivisions:1},scene);m.scaling.set(sx,sy,sz);return add(m,k,x,y,z);};
 // Two triangles per flush flagstone. Existing authored path and obstacle
 // coverage is unchanged; the colour variations are geometry, not decals/CDN.
 const tile=(k,x,y,z,w,depth,g="ground")=>add(MeshBuilder.CreateGround("district flush stone",{width:w,height:depth,subdivisions:1},scene),k,x,y,z,0,0,0,g);
 function relief(k,x,y,z,w,h,rot=0,g="ground",shape="arch"){
  const xy=shape==="diamond"?[[0,-h/2],[w/2,0],[0,h/2],[-w/2,0]]:shape==="leaf"?[[0,-h/2],[w/2,-h*.07],[w*.25,h*.28],[0,h/2],[-w*.25,h*.28],[-w/2,-h*.07]]:[[-w/2,-h/2],[w/2,-h/2],[w/2,h*.10],[0,h/2],[-w/2,h*.10]];
  const pos=[],uv=[],norm=[],idx=[];
  for(const [vx,vy] of xy){pos.push(vx,vy,0);uv.push(vx/w+.5,vy/h+.5);norm.push(0,0,1);}
  for(let i=1;i<xy.length-1;i++)idx.push(0,i+1,i);
  const m=new Mesh("district carved relief",scene);m.setVerticesData(VertexBuffer.PositionKind,pos);m.setVerticesData(VertexBuffer.NormalKind,norm);m.setVerticesData(VertexBuffer.UVKind,uv);m.setIndices(idx);return add(m,k,x,y,z,0,rot,0,g);
 }
 const shades=["stone2","stone3","path","stone4","stoneWarm","stone3"];
 const grain=n=>{const v=Math.sin(n*37.731+12.8)*43758.5453;return v-Math.floor(v);};
 function wallNiche(x,z,rot,group,y,h=1.60){
  // Raised stone frame surrounding a recessed painted panel. All planes
  // remain above the wall foundation; no floor-level phantom passage.
  const push=(a)=>[x+Math.sin(rot)*a,z+Math.cos(rot)*a],p=push(.017),q=push(.031),t=push(.043);
  relief("cut",p[0],y,p[1],.96,h,rot,group);relief("dark",q[0],y+.015,q[1],.75,h-.20,rot,group);
  relief("gold",t[0],y+.05,t[1],.20,.42,rot,group,"diamond");
  const u=push(.047);relief("stone2",u[0],y-h*.26,u[1],.44,.18,rot,group,"diamond");
 }

 const r=d.plan.bounds,w=r.maxX-r.minX,zspan=r.maxZ-r.minZ,art=id===ARTES_ID;
 // Previously both top faces were exactly y=0: overlapping slate and
 // moss generated large dark triangular artifacts under daylight. Lower
 // only the nonwalkable substrate by 3cm; physical/grass surface stays y=0.
 box("dark",0,-.36,0,w+.3,.66,zspan+.3);box("moss",0,-.02,0,w,.04,zspan);
 // Wide central path and transverse promenades, flush with ground.
 const pw=art?10.5:8.5,cross=art?7.8:1.6,depth=art?4.2:4.4;
 box("path",0,.022,0,pw,.044,zspan-.50);
 box("path",0,.024,cross,w-1.3,.048,depth);
 for(let z=-14.6,i=0;z<=14.6;z+=1.28,i++){
  // No central joints under the cross slab, the flush practice medallion,
  // or the memorial podium. Their top planes get their own visual layers.
  if(Math.abs(z-cross)<depth/2+.65||(art?Math.abs(z+2)<5.1:z<-8.25))continue;
  box("stone",0,.047,z,pw-.2,.009,.038);box("stone",i%2?.9:-.9,.048,z+.59,.034,.009,1.16);
 }
 for(let x=r.minX+1.5;x<r.maxX-1.5;x+=1.3)box("stone",x,.052,cross,.031,.009,depth-.1);
 // Finely staggered ashlar, with a narrow border and subdued slate/moss
 // contact tones. Respect the practice medallion (it sits just above tiles).
 const cols=art?7:6,cell=pw/cols;
 for(let z=-14.30,i=0;z<14.8;z+=.94,i++){
  if(Math.abs(z-cross)<depth/2+.46||(!art&&z<-8.2))continue;
  for(let c=0;c<cols;c++){
   const x=-pw/2+cell*(c+.5),offset=(i%2===0?0:.12)*(c%2?1:-1);
   if(art&&Math.hypot(x,z+2)<5.48)continue;
   tile(shades[(i*11+c*7)%shades.length],x+offset*.12,.048,z,cell-.045,.90);
  }
 }
 // The crossing slab alone owns its own full-width tile layer. This
 // removes coplanar triangle fragments observed in native daytime capture.
 for(let x=-w/2+1.1,i=0;x<w/2-1.0;x+=.89,i++)for(let j=0;j<4;j++){
  const z=cross-depth/2+(j+.5)*depth/4;tile(shades[(i*5+j*3)%shades.length],x,.053,z,.84,depth/4-.045);
 }
 // Low neutral stone edge along the walk, only a flush two-triangle inset.
 for(const side of [-1,1])for(let z=-14.05;z<14.5;z+=1.10){if(Math.abs(z-cross)<depth/2+.53||(!art&&z<-8.2)||(art&&Math.hypot(pw/2-.13,z+2)<5.48))continue;tile("stone2",side*(pw/2-.13),.053,z,.20,1.04);}
 // Original gentle organic moss variation: irregular, vertex-tinted flush
 // fans; edges match the adjacent grass rather than introducing black blotches.
 function lawnPatch(x,z,w0,d0,n){
  const pos=[0,0,0],uv=[.5,.5],norm=[0,1,0],idx=[],colors=[];
  const center=Color3.FromHexString(["#4b6348","#50664c","#4c6148"][n%3]).toLinearSpace(),edge=Color3.FromHexString(palette.moss).toLinearSpace();
  colors.push(center.r,center.g,center.b,1);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,r=.72+.28*grain(n*13+i),px=Math.cos(a)*w0/2*r,pz=Math.sin(a)*d0/2*r;pos.push(px,0,pz);uv.push(px/w0+.5,pz/d0+.5);norm.push(0,1,0);colors.push(edge.r,edge.g,edge.b,1);}
  for(let i=1;i<=8;i++){const j=i===8?1:i+1;idx.push(0,i,j,0,j,i);}
  const m=new Mesh("district organic grass tint",scene);m.setVerticesData(VertexBuffer.PositionKind,pos);m.setVerticesData(VertexBuffer.NormalKind,norm);m.setVerticesData(VertexBuffer.UVKind,uv);m.setIndices(idx);
  add(m,"moss",x,.008,z);m.setVerticesData(VertexBuffer.ColorKind,new Float32Array(colors));
 }
 for(const side of [-1,1])for(let i=0;i<10;i++){
  const n=i+(side<0?20:5),z=-13.5+i*2.85+.35*grain(n);
  if(Math.abs(z-cross)<depth/2+1.15)continue;
  const x=side*(pw/2+2.2+(w/2-pw/2-4.6)*grain(n+9));lawnPatch(x,z,1.7+1.55*grain(n+2),1.3+1.1*grain(n+3),n);
 }


 // Perimeter walls placed only on collision boundaries. Separate cutaway
 // wall/roof batches maintain readable gameplay from rotated cameras.
 for(const s of [-1,1]){
  const g=s<0?"west":"east";box("stone",s*(w/2-.26),art?1.36:1.12,0,.56,art?2.72:2.24,zspan-.3,0,0,0,g);
  box("cut",s*(w/2-.26),art?2.8:2.31,0,.72,.15,zspan-.3,0,0,0,g);
  // Interior base bands and pointed blind niches, contained in the original
  // wall projection above its blocking footprint. Alternating carved frames
  // soften the otherwise blank perimeter without adding new gates.
  box("dark",s*(w/2-.53),.27,0,.12,.38,zspan-.5,0,0,0,g);
  for(const z of [-11.0,-5.4,.1,5.8,11.0])wallNiche(s*(w/2-.55),z,-s*Math.PI/2,g,art?1.62:1.38,art?1.62:1.30);

  for(let z=-13.4;z<14;z+=4.5){box("dark",s*(w/2-.23),1.68,z,.77,3.36,.77,0,0,0,g);box("cut",s*(w/2-.23),3.46,z,.89,.19,.89,0,0,0,g);}
  box("stone",s*(w/2+2)/2,.75,zspan/2-.25,w/2-2,1.50,.56,0,0,0,"south");
 }
 box("stone",0,1.65,-zspan/2+.25,w-.5,3.3,.54,0,0,0,"north");
 box("cut",0,3.40,-zspan/2+.25,w-.5,.17,.73,0,0,0,"north");
 for(const x of [-13.2,-8.8,-4.4,0,4.4,8.8,13.2])wallNiche(x,-zspan/2+.54,0,"north",1.97,1.93);
 box("dark",0,.26,-zspan/2+.54,w-.62,.38,.12,0,0,0,"north");

 // A real framed returning gate at south edge, behind the valid player
 // interaction footprint. It never suggests walking into unbounded void.
 for(const s of [-1,1]){box("stone",s*1.75,1.48,zspan/2-.18,.64,2.95,.66,0,0,0,"south");box("cut",s*1.75,3.01,zspan/2-.18,.79,.16,.79,0,0,0,"south");}
 box("stone",0,3.24,zspan/2-.18,4.1,.32,.76,0,0,0,"south");box("gold",0,3.44,zspan/2-.09,1.56,.20,.15,0,0,0,"south");
 for(let x=-1.33;x<=1.34;x+=.44)box("dark",x,1.48,zspan/2-.12,.09,2.82,.12,0,0,0,"south");
 box("gold",0,1.58,zspan/2-.06,2.92,.13,.15,0,0,0,"south");
 if(art){
  // Flat octagonal practice square and concentric stone inlays, entirely
  // navigable. No raised invisible collisions, no reward for stepping here.
  cyl("dark",0,.026,-2,9.9,9.9,.05,16);cyl("slate",0,.052,-2,8.95,8.95,.008,16);cyl("path",0,.057,-2,7.4,7.4,.008,16);cyl("teal",0,.063,-2,2.05,2.05,.008,12);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.sin(a)*4.18,z=-2+Math.cos(a)*4.18;box("gold",x,.065,z,.11,.009,.63,0,a);}
  for(let s of [-1,1]){
   box("slate",s*9.2,4.65,-13.4,14.6,.19,4.4,.08,0,0,"north");box("cut",s*9.2,4.52,-11.2,14.8,.20,.18,0,0,0,"north");
   for(const dz of [-1.45,-.5,.45,1.4])box("slate2",s*9.2,4.77-dz*.08,-13.4+dz,14.48,.035,.045,.08,0,0,"north");
   for(const dx of [-4.8,0,4.8])box("slate2",s*9.2+dx,4.77,-13.4,.045,.035,4.32,.08,0,0,"north");
   box("dark",s*9.2,4.54,-11.12,14.72,.12,.17,0,0,0,"north");
  }
  // Exposed arch spans use genuine voussoirs and the authored columns.
  const xs=[-13.4,-5.3,5.3,13.4];for(let i=1;i<xs.length;i++){
   const a=xs[i-1],b=xs[i],mid=(a+b)/2,rx=(b-a)/2-.35;
   for(let j=0;j<11;j++){
    const t0=j*Math.PI/11,t1=(j+1)*Math.PI/11;
    const x0=mid+Math.cos(t0)*rx,x1=mid+Math.cos(t1)*rx,y0=2.65+Math.sin(t0)*1.77,y1=2.65+Math.sin(t1)*1.77;
    box(j%3===0?"cut":"stone",(x0+x1)/2,(y0+y1)/2,-11.5,Math.hypot(x1-x0,y1-y0)+.055,.29,.48,0,0,Math.atan2(y1-y0,x1-x0),"north");
   }
  }
 }else{
  // An axial walk and raised decorative memorial island; individual house
  // monoliths have real solid footprints, no invented founder portraits.
  box("dark",0,.019,-11.5,13.5,.039,6.2);box("path",0,.045,-11.5,13.1,.012,5.8);
  for(const s of [-1,1]){
   box("slate",s*14.7,4.25,-12.7,4.7,.20,5.6,.09,0,0,"north");box("cut",s*14.7,4.14,-9.95,4.8,.14,.18,0,0,0,"north");
   for(const dz of [-2.0,-1.0,0,1.0,2.0])box("slate2",s*14.7,4.37-dz*.09,-12.7+dz,4.58,.035,.045,.09,0,0,"north");
   for(const dx of [-1.2,1.2])box("slate2",s*14.7+dx,4.37,-12.7,.045,.035,5.45,.09,0,0,"north");
   box("dark",s*14.7,4.16,-9.88,4.76,.11,.16,0,0,0,"north");
  }
  for(let z=-7.9;z<=-2;z+=1.2)for(const s of [-1,1])box("gold",s*4.18,.053,z,.08,.009,.62);
 }
 for(const p of d.props){
  const {x,z,w:pw,d:pd,type}=p;
  drawCollection(p,{box,cyl,shrub,relief});
  // A hand-shaped contact tint beneath the physical prop, never extending
  // beyond its existing solid footprint. Not a shadow map or extra pass.
  if(["bench","workbench","column","practice","monolith","marker","lantern"].includes(type))tile("dark",x,.055,z,pw*.93,pd*.91);

  if(type==="bed"||type==="grove"){
   box("stone",x,.25,z,pw,.5,pd);box("soil",x,.51,z,pw-.25,.035,pd-.25);
   if(type==="grove")for(const dx of [-1.35,1.35])for(const dz of [-1.35,1.35]){
    const n=grain((x+dx)*31+(z+dz)*73),h=.85+n*.32;
    cyl("wood",x+dx,1.42,z+dz,.14,.32,1.85,7);cyl("wood",x+dx,.65,z+dz,.27,.41,.22,6);
    shrub(x+dx,2.62,z+dz,h,n>.5?"leaf":"leaf3",.83,1.03,.86);
    shrub(x+dx+.24,2.99+n*.13,z+dz-.14,.55+n*.12,"leaf2",.92,1.08,.9);
    shrub(x+dx-.28,2.68+n*.12,z+dz+.20,.52,"leaf4",.72,.98,1.02);
   }else for(const dx of [-1.45,0,1.45])for(const dz of [-1,1]){
    const n=grain((x+dx)*37+(z+dz)*17),h=.42+n*.12;
    shrub(x+dx,.82+n*.10,z+dz,h,n>.48?"leaf":"leaf3",.65+n*.42,.85+n*.18,.92);
    shrub(x+dx+.16,1.0+n*.16,z+dz+.10,.26+n*.10,n>.6?"leaf4":"leaf2",.86,.82,1.10);
    cyl(n>.65?"flower2":n>.32?"flower":"flower3",x+dx,1.17+n*.18,z+dz,.12,.10,.12,5);
    if(n>.37)relief("leaf4",x+dx-.17,1.08,z+dz+.12,.24,.46,n*3.14,"ground","leaf");
   }
  }else if(type==="bench"||type==="workbench"){
   const h=type==="bench"?.55:1.02;
   box("wood",x,h,z,pw,.16,pd);for(const s of [-1,1])box("stone",x+s*(pw/2-.29),h*.45,z,.30,h*.90,pd*.72);
   if(type==="bench"){
    box("wood",x,.91,z+pd*.33,pw,.45,.12);
    for(const dy of [-.105,.105])box("stoneWarm",x,.91+dy,z+pd*.27,pw-.15,.035,.055);
    for(const side of [-1,1])box("dark",x+side*(pw/2-.14),.76,z,.12,.13,pd*.82);
   }else{
    for(let i=0;i<3;i++)box(i%2?"paper":"teal",x+(i-1)*.54,h+.13,z,.35,.07,.30,0,.14*i);
    // Small open folio, a brass binding and an ink vessel: all props within
    // the existing solid table footprint and not collectable objects.
    box("wood",x,h+.10,z-.23,.62,.06,.36);for(const s of [-1,1])box("paper",x+s*.16,h+.15,z-.23,.29,.045,.30,0,0,-s*.12);
    box("gold",x,h+.174,z-.23,.025,.02,.31);
    cyl("gold",x+pw*.38,h+.25,z,.18,.28,.34,8);
    cyl("dark",x-pw*.35,h+.18,z+.10,.13,.18,.16,7);
   }
  }else if(type==="column"){
   box("dark",x,.12,z,pw,.24,pd);cyl("stone",x,1.63,z,.43,.48,2.75,10);box("cut",x,3.07,z,pw,.23,pd);
   box("stoneWarm",x,.34,z,pw*.82,.16,pd*.82);box("dark",x,2.89,z,pw*.85,.10,pd*.85);

  }else if(type==="practice"){
   cyl("stone",x,.16,z,pw,pw,.32,10);cyl("dark",x,1.02,z,.62,.75,1.4,8);cyl("gold",x,1.78,z,.84,.84,.13,10);cyl("stone",x,2.05,z,.25,.57,.42,8);
   // Subtle pointed brass inlay on the shaft, purely ornamental.
   relief("gold",x,1.04,z+.39,.24,.53,0,"ground","diamond");relief("teal",x,1.04,z+.401,.14,.30,0,"ground","diamond");

  }else if(type==="monolith"){
   box("dark",x,.20,z,pw,.4,pd);box("stone",x,.55,z,pw-.25,.30,pd-.25);box("stone",x,1.96,z,.98,2.52,.75);box("cut",x,3.30,z,1.21,.17,.97);
   box("dark",x,.83,z,1.18,.16,.95);box("stoneWarm",x,3.14,z,1.12,.13,.90);
   relief("cut",x,2.39,z+.40,.81,1.03,0,"ground");relief(p.tint,x,2.39,z+.415,.66,.86,0,"ground");
   // Abstract ornamental house-colour motifs, NOT claims of new canon
   // coats of arms or portraits of unknown founders.
   if(p.house==="Aurora"){relief("gold",x,2.39,z+.431,.33,.48,0,"ground","diamond");for(const s of [-1,1])relief("paper",x+s*.15,2.37,z+.445,.09,.28,0,"ground","diamond");}
   else if(p.house==="Brumafria"){relief("paper",x,2.40,z+.431,.43,.49,0,"ground","diamond");relief("slate2",x,2.40,z+.442,.17,.31,0,"ground","diamond");}
   else{relief("leaf3",x,2.42,z+.431,.43,.56,0,"ground","leaf");relief("gold",x,2.38,z+.447,.09,.34,0,"ground","diamond");}

  }else if(type==="marker"){
   box("wood",x,.85,z,.18,1.7,.16);box("cut",x,1.56,z,pw,.40,pd);box("gold",x,1.56,z+pd/2+.02,pw*.72,.14,.045);
  }else if(type==="lantern"){
   cyl("dark",x,.14,z,pw,pw,.28,8);cyl("dark",x,1.20,z,.12,.22,1.94,8);box("gold",x,2.20,z,.37,.13,.37);box("amber",x,2.45,z,.25,.40,.25);box("dark",x,2.72,z,.42,.13,.42);
   for(const sx of [-1,1])for(const sz of [-1,1])box("dark",x+sx*.145,2.45,z+sz*.145,.032,.44,.032);
   cyl("dark",x,2.83,z,.10,.40,.20,6);

  }
 }
 // Distant academy, connected by unwalkable hillside, not a fake exit.
 box("moss",0,-.32,-23.0,38,.44,15.4);
 for(let s of [-1,1])for(let i=0;i<4;i++) {const x=s*(14.8+i%2*1.8),z=-18-i*2.4;cyl("wood",x,.9,z,.15,.25,1.8,6);cyl("leaf",x,2.1,z,.25,2.5,2.4,7);cyl("leaf2",x,3.16,z,.04,1.8,2.2,7);}
 const exterior=makeCastleExterior(scene,{sector:"garden",parent:root}),atlas=exterior.batches[0].material.albedoTexture;
 for(const [g,parts] of groups){
  const m=Mesh.MergeMeshes(parts,true,true);m.name=d.label+" | "+g;m.parent=root;m.isPickable=false;m.checkCollisions=false;
  const mat=new PBRMaterial(m.name+" material",scene);mat.albedoColor=Color3.White();mat.roughness=.94;mat.metallic=0;mat.albedoTexture=atlas;mat.maxSimultaneousLights=3;m.material=mat;mat.freeze();m.freezeWorldMatrix();materials.push(mat);batches.push(m);
  if(g!=="ground"){const b=m.getBoundingInfo().boundingBox;occluders.push({m,id:g,bounds:{minX:b.minimumWorld.x,minY:b.minimumWorld.y,minZ:b.minimumWorld.z,maxX:b.maximumWorld.x,maxY:b.maximumWorld.y,maxZ:b.maximumWorld.z}});}
 }
 const stats={batches:batches.length+exterior.batches.length,triangles:[...batches,...exterior.batches].reduce((n,m)=>n+m.getTotalIndices()/3,0)};
 let disposed=false;
 return {id,root,plan:d.plan,actors:d.actors,stats,occluders,exterior,updateView(player,camera){for(const o of occluders)o.m.isVisible=exteriorClearsSight(camera,player,o.bounds);exterior.updateVisibility(camera,player);},dispose(){if(disposed)return {};disposed=true;exterior.dispose();root.dispose(false,false);for(const m of materials)m.dispose(false,false);return {disposedMeshes:batches.length+2,disposedMaterials:materials.length+2};}};
}
