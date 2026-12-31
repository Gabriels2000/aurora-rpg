// Two distinct receivers for the fifth and sixth bridges. Original geometry,
// physical walkable deck, gates and collision share one source of truth.
// A caller must supply the actual access predicate; unknown = sealed.
// This module grants no story, academic, inventory or permission progress.
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexBuffer,VertexData,RawTexture,Texture} from "@babylonjs/core";
import {annexAtlasBytes,annexUV,ANNEX_ATLAS_W,ANNEX_ATLAS_H} from "./annex-surface-paint.js";
import {styleColorsFor} from "./aurora-style-cards.js";
import {creatureArt} from "./creature-art.js";
const F=Object.freeze,rect=(minX,maxX,minZ,maxZ)=>F({minX,maxX,minZ,maxZ});
export const WILDLIFE_ID="magical-wildlife-reserve",CONTAINMENT_ID="dangerous-greenhouse";
const box=(id,kind,x,z,w,d)=>F({id,kind,x,z,w,d,bounds:rect(x-w/2,x+w/2,z-d/2,z+d/2)});
const make=(id,label,width,depth,bridgeLength,fixtures,rooms)=>{
 const half=width/2,north=-depth,south=0,rail=2.3;
 const entry=F({id:id+"-entry",label:"Entrada · "+label,x:0,z:bridgeLength+2.4,radius:1.5});
 const gate=F({id:id+"-gate",label:"Acesso restrito · "+label,x:0,z:bridgeLength+.7,radius:1.6});
 const deck=rect(-rail,rail,-1,bridgeLength+1),approach=rect(-5,5,bridgeLength-.3,bridgeLength+4);
 const walls=[
  box(id+"-west","wall",-half+.19,north/2,.38,depth),
  box(id+"-east","wall",half-.19,north/2,.38,depth),
  box(id+"-north","wall",0,north+.19,width,.38),
  ...[-1,1].map(s=>box(id+"-front-"+s,"wall",s*(half+rail)/2,-.19,half-rail,.38)),
  ...[-1,1].map(s=>box(id+"-rail-"+s,"rail",s*(rail-.10),bridgeLength/2,.20,bridgeLength+.3))
 ];
 const seal=rect(-rail,rail,bridgeLength-.12,bridgeLength+.12);
 return F({id,label,entry,gate,bridgeLength,bridge:deck,seal,rooms:F(rooms),fixtures:F(fixtures),walls:F(walls),
  plan:F({bounds:rect(-half,half,north,bridgeLength+4),walkable:F([rect(-half,half,north,south+.55),deck,approach]),
  obstacles:F([...walls,...fixtures].map(p=>p.bounds)),anchors:F({[entry.id]:entry,[gate.id]:gate}),rooms:F(rooms)})});
};
const room=(id,label,minX,maxX,minZ,maxZ)=>F({id,label,bounds:rect(minX,maxX,minZ,maxZ),x:(minX+maxX)/2,z:(minZ+maxZ)/2});
const reserveFixtures=[
 ...[-1,1].flatMap(s=>[
  box("habitat-grove-"+s,"grove",s*13,-10,10,10),
  box("habitat-stones-"+s,"rock",s*12,-24,9,9),
  box("habitat-bed-"+s,"bed",s*5.8,-32,5,4),
  box("habitat-watch-"+s,"bench",s*7.8,-4,3,.9),
  box("habitat-lamp-"+s,"lamp",s*3.6,-2,.65,.65),
  box("habitat-cabinet-"+s,"cabinet",s*17,-33,3,1.2)
 ]),
 box("habitat-observation-pond","pond",0,-36,6,5)
];
const containmentFixtures=[
 ...[-1,1].flatMap(s=>[-7,-14,-21,-28].map((z,i)=>box("sealed-plant-"+s+"-"+i,"plant",s*7.8,z,4.2,4.6))),
 ...[-1,1].flatMap(s=>[box("sealed-bench-"+s,"cabinet",s*4.8,-3,3,1.1),box("sealed-lamp-"+s,"lamp",s*3.2,-2,.6,.6)]),
 box("containment-archive","cabinet",0,-33,5,1.3)
];
export const annexes=F([
 make(WILDLIFE_ID,"Reserva Mágica de Criaturas",44,42,13,reserveFixtures,[
  room("reserve-watch","Terraço dos observadores",-21,21,-6,0),room("reserve-wood","Bosques protegidos",-21,21,-17,-6),
  room("reserve-rock","Recintos rochosos",-21,21,-30,-17),room("reserve-pond","Lago dos refúgios",-21,21,-42,-30)
 ]),
 make(CONTAINMENT_ID,"Estufa de Contenção · seção perigosa",30,36,10,containmentFixtures,[
  room("containment-entry","Ante-câmara de segurança",-14,14,-5,0),
  room("containment-study","Corredor protegido de observação",-14,14,-30,-5),
  room("containment-record","Arquivo de contenção",-14,14,-36,-30)
 ])
]);
export const annexById=id=>annexes.find(a=>a.id===id)??null;
const contains=(r,x,z,m=0)=>x>=r.minX-m&&x<=r.maxX+m&&z>=r.minZ-m&&z<=r.maxZ+m;
export function annexBlocked(id,x,z,authorized=false){
 const a=annexById(id);return !a||!Number.isFinite(x)||!Number.isFinite(z)||!a.plan.walkable.some(r=>contains(r,x,z,-.34))||
 a.plan.obstacles.some(r=>contains(r,x,z,.34))||(!authorized&&(z<a.bridgeLength+.12||contains(a.seal,x,z,.34)));
}
export function annexLocation(id,x,z){
 const a=annexById(id);if(!a)return null;if(z>0&&z<a.bridgeLength)return {id:id+"-bridge",label:id===WILDLIFE_ID?"Ponte dos Refúgios":"Ponte da Contenção"};
 return a.rooms.find(r=>contains(r.bounds,x,z))??{id,label:a.label};
}
// Shared painted and emissive batches, one local authored atlas; no new
// lights, particles or external assets. Moving flight/foliage only lives
// within its enclosure. All scenery lies within colliders except high roofwork.
export function makeWildlifeAnnex(scene,id,{authorized=false}={}){
 const a=annexById(id);if(!a)throw Error("Annex not defined");
 const root=new TransformNode(id+"-root",scene),mat=new StandardMaterial(id+"-paint",scene),glow=new StandardMaterial(id+"-pigment",scene);
 mat.diffuseColor=Color3.White();mat.backFaceCulling=false;mat.specularColor=new Color3(.075,.07,.06);
 const scenery=new StandardMaterial(id+"-hand-painted",scene);scenery.diffuseColor=Color3.White();scenery.backFaceCulling=false;scenery.specularColor=new Color3(.065,.065,.055);
 const atlas=RawTexture.CreateRGBATexture(annexAtlasBytes(),ANNEX_ATLAS_W,ANNEX_ATLAS_H,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);atlas.name=id+"-painted-atlas";atlas.wrapU=atlas.wrapV=Texture.CLAMP_ADDRESSMODE;scenery.diffuseTexture=atlas;
 glow.diffuseColor=Color3.White();glow.emissiveColor=new Color3(.20,.17,.08);glow.specularColor=Color3.Black();
 // Eight visual profiles, deliberately not invented species names or spells.
// Each is constrained to its existing observation enclosure.
 const botanicalProfiles=[
  {height:2.65,diam:.23,leaf:1.12,spread:.52,crown:.52,color:"#b34a55",rise:.42,turn:.17,petals:4},
  {height:1.52,diam:.35,leaf:1.43,spread:.79,crown:1.1,color:"#8a74b8",rise:.13,turn:.44,petals:8},
  {height:2.15,diam:.27,leaf:.98,spread:.35,crown:.68,color:"#cba350",rise:.52,turn:.76,petals:5},
  {height:1.78,diam:.33,leaf:1.24,spread:.65,crown:.96,color:"#6a92c9",rise:.08,turn:.96,petals:7},
  {height:2.50,diam:.23,leaf:1.28,spread:.43,crown:.61,color:"#a065a8",rise:.34,turn:1.13,petals:3},
  {height:1.40,diam:.40,leaf:1.40,spread:.82,crown:1.15,color:"#c57246",rise:.04,turn:1.36,petals:8},
  {height:2.28,diam:.28,leaf:1.05,spread:.51,crown:.76,color:"#c2b36a",rise:.26,turn:1.61,petals:6},
  {height:1.92,diam:.30,leaf:1.19,spread:.63,crown:.89,color:"#a74f79",rise:.19,turn:1.85,petals:7}
 ];
 const [stone,areaLeaf,wood,brass]=styleColorsFor(id);
 const normal=[],luminous=[],motions=[],pollen=[],colors=["#686f6f","#82847a","#94978a","#6d7768","#999689"],soil="#4d4738",leaf=[areaLeaf,"#64925f","#92b97f",id===WILDLIFE_ID?"#456c78":"#486c4c"];
 let n=0;
 function tint(m,color){const c=Color3.FromHexString(color),v=new Float32Array(m.getTotalVertices()*4);for(let i=0;i<v.length;i+=4){v[i]=c.r;v[i+1]=c.g;v[i+2]=c.b;v[i+3]=1;}m.setVerticesData(VertexBuffer.ColorKind,v);m.isPickable=false;return m;}
 function add(kind,col,x,y,z,w,h,d,target=normal,rz=0,ry=0){
  let m=kind==="ball"?MeshBuilder.CreateIcoSphere(id+"-form-"+n++,{radius:.5,subdivisions:1,flat:true},scene):kind==="stem"?MeshBuilder.CreateCylinder(id+"-form-"+n++,{diameter:1,height:1,tessellation:7},scene):MeshBuilder.CreateBox(id+"-form-"+n++,{size:1},scene);
  m.position.set(x,y,z);m.scaling.set(w,h,d);m.rotation.set(0,ry,rz);if(target!==luminous){
   const kind=leaf.includes(col)?"leaf":col===wood||col==="#725542"?"wood":col===brass?"metal":col===soil?"soil":col==="#32646c"?"water":col==="#445941"?"grass":col==="#919083"||colors.includes(col)&&h<.25?"flagstone":col===stone||colors.includes(col)||col==="#aba996"?"stone":"neutral";
   const uv=m.getVerticesData(VertexBuffer.UVKind),buf=new Float32Array(m.getTotalVertices()*2);
   for(let i=0;i<buf.length;i+=2)buf.set(annexUV(kind,uv?.[i]??.5,uv?.[i+1]??.5),i);
   m.setVerticesData(VertexBuffer.UVKind,buf);
  }
  target.push(tint(m,col));return m;
 }
 function b(col,x,y,z,w,h,d,target=normal,rz=0,ry=0){return add("box",col,x,y,z,w,h,d,target,rz,ry);}
 function o(col,x,y,z,w,h,d,target=normal,rz=0,ry=0){return add("ball",col,x,y,z,w,h,d,target,rz,ry);}
 // Sculpted leaves use raised midribs and alternating pigment rather than
 // generic ellipsoids. The serrated silhouette is in geometry, so both near
 // and distant cameras read the shape without adding another texture pass.
 function blade(color,x,y,z,angle,length,width,rise,target,textureKind="leaf"){
  const mesh=new Mesh(id+"-veined-leaf-"+n++,scene),positions=[],indices=[],normals=[],uv=[],rgba=[];
  const a=Math.cos(angle),b=Math.sin(angle),base=Color3.FromHexString(color),highlight=Color3.FromHexString("#c3d497");
  const point=(side,row)=>{const t=row/10,spread=Math.sin(Math.PI*t)**.78*(row%2?.78:1)*width/2,offset=side*spread;
   positions.push(x+a*t*length-b*offset,y+rise*t+.09*Math.sin(Math.PI*t)+(side===0?.06:0),z+b*t*length+a*offset);
   uv.push(...annexUV(textureKind,(side+1)/2,t));
   const c=Color3.Lerp(base,highlight,side===0?.41:row%2?.12:.02);rgba.push(c.r,c.g,c.b,1);};
  for(let j=0;j<=10;j++)for(const side of [-1,0,1])point(side,j);
  for(let j=0;j<10;j++)for(let k=0;k<2;k++){const q=j*3+k;indices.push(q,q+3,q+1,q+1,q+3,q+4);}
  VertexData.ComputeNormals(positions,indices,normals);const data=new VertexData();Object.assign(data,{positions,indices,normals,uvs:uv,colors:rgba});data.applyToMesh(mesh);
  mesh.isPickable=false;target.push(mesh);
 }
 const merge=(parts,name,material,parent)=>{const m=Mesh.MergeMeshes(parts,true,true);m.name=name;m.material=material;m.parent=parent;m.useVertexColors=true;m.isPickable=false;m.checkCollisions=false;return m;};
 const r=a.plan.walkable[0],W=r.maxX-r.minX,D=-r.minZ;
 b(stone,0,-.22,-D/2,W,.44,D);
 b(id===WILDLIFE_ID?"#445941":"#64665b",0,.014,-D/2,W-.42,.025,D-.42);
 // Small original painted tiles over the base plane, shared material and
 // no new colliders. Meters-scale UVs avoid a single stretched grass swatch.
 const ground=new Mesh(id+"-painted-ground-tiles",scene),ps=[],ns=[],us=[],cs=[],is=[];
 const rows=Math.ceil(D/4),cols=Math.ceil(W/4);
 for(let iz=0;iz<rows;iz++)for(let ix=0;ix<cols;ix++){
  const x0=-W/2+.23+ix*(W-.46)/cols,x1=-W/2+.23+(ix+1)*(W-.46)/cols,z0=-D+.23+iz*(D-.46)/rows,z1=-D+.23+(iz+1)*(D-.46)/rows;
  const v=ps.length/3,c=Color3.FromHexString(id===WILDLIFE_ID?"#526d4a":"#737c70"),shade=.86+.12*(.5+.5*Math.sin(ix*2.31+iz*3.73));
  ps.push(x0,.028,z0,x1,.028,z0,x1,.028,z1,x0,.028,z1);is.push(v,v+2,v+1,v,v+3,v+2);
  for(const [u,w] of [[0,0],[1,0],[1,1],[0,1]]){ns.push(0,1,0);us.push(...annexUV(id===WILDLIFE_ID?"grass":"flagstone",ix%2?1-u:u,iz%2?1-w:w));cs.push(c.r*shade,c.g*shade,c.b*shade,1);}
 }
 const gd=new VertexData();Object.assign(gd,{positions:ps,indices:is,normals:ns,uvs:us,colors:cs});gd.applyToMesh(ground);normal.push(ground);
 b("#919083",0,.03,-D/2,4.1,.03,D-.35);
 for(let j=0;j<Math.floor(D/1.4);j++)b(colors[j%5],0,.052,-.7-j*1.4,4.02,.03,1.34);
 for(let i=0;i<Math.ceil(a.bridgeLength/.46);i++)b(colors[i%5],0,-.055,(i+.5)*a.bridgeLength/Math.ceil(a.bridgeLength/.46),4.6,.20,a.bridgeLength/Math.ceil(a.bridgeLength/.46)-.018);
 b(stone,0,-.32,a.bridgeLength/2,4.6,.39,a.bridgeLength);
 b(stone,0,-.21,a.bridgeLength+2,10,.42,4);
 for(const wall of a.walls){
  const rail=wall.kind==="rail",h=rail?.96:id===WILDLIFE_ID?1.65:2.6;
  b(stone,wall.x,h/2,wall.z,wall.w,h,wall.d);
  b("#aba996",wall.x,h-.03,wall.z,wall.w+.10,.12,wall.d+.10);
  const along=wall.w>wall.d,length=along?wall.w:wall.d;
  for(let j=0;j<Math.floor(length/1.55);j++){const u=-length/2+.78+j*1.55;b(colors[j%5],wall.x+(along?u:0),h*.58,wall.z+(along?0:u),along?1.48:wall.w+.03,.19,along?wall.d+.03:1.48);}
 }
 for(const s of [-1,1]){
  for(let i=0;i<Math.floor(a.bridgeLength/2.1);i++)b("#a39c83",s*2.18,.68,i*2.1+.8,.40,1.36,.40);
  for(const z of [0,a.bridgeLength]){b(stone,s*2.5,1.6,z,.55,3.2,.66);b(brass,s*2.5,3.26,z,.73,.20,.76);}
 }
 const moving=(parts,col,name,x,z,phase,mode)=>{const p=new TransformNode(name,root.getScene());p.parent=root;p.position.set(x,0,z);merge(parts,name+"-mesh",col,p);motions.push({p,x,z,phase,mode});};
 for(const [i,f] of a.fixtures.entries()){
  const {x,z,w,d}=f;
  if(f.kind==="lamp"){b(stone,x,.21,z,.54,.42,.54);b(wood,x,1.18,z,.16,1.98,.16);o(brass,x,2.16,z,.50,.48,.50);o("#f4c875",x,2.22,z,.26,.31,.26,luminous);continue;}
  if(f.kind==="bench"||f.kind==="cabinet"){
   const h=f.kind==="bench"?.53:1.16;
   b(wood,x,h,z,w,.14,d);
   for(const s of [-1,1])b(stone,x+s*w*.36,h*.45,z,.22,h*.90,d*.75);
   if(f.kind==="cabinet"){b("#725542",x,.61,z,w*.92,.95,d*.94);for(let j=0;j<5;j++){b(brass,x+(j-2)*w*.16,h+.09,z,.22,.15,.27);b("#ddd0a2",x+(j-2)*w*.16,h+.18,z,.18,.05,.22);}}
   continue;
  }
  b(stone,x,.20,z,w,.40,d);b(f.kind==="pond"?"#32646c":soil,x,.42,z,w-.28,.05,d-.28);
  // Contrasting dressed stone copings follow the existing collider footprint.
  for(const s of [-1,1]){
   b("#a39c83",x+s*(w/2-.11),.43,z,.18,.09,d-.1);
   b("#a39c83",x,.43,z+s*(d/2-.11),w-.3,.09,.18);
  }
  if(f.kind==="pond"){
   for(let j=0;j<7;j++)o("#779f68",x+(j%3-1)*1.2,.46,z+(j-3)*.53,.61,.07,.47);
   for(const s of [-1,1])for(let j=0;j<3;j++)b("#627447",x+s*(w/2-.45),.62+j*.055,z+(j-1)*.8,.065,.4+j*.13,.09,normal,(-1)**j*.19);
   continue;
  }
  if(f.kind==="grove"){
   for(let j=0;j<4;j++){const xx=x+(j%2-.5)*w*.48,zz=z+(Math.floor(j/2)-.5)*d*.48,h=3.5+(j%3)*.7;
    add("stem",wood,xx,h*.55,zz,.48,h,.48);for(let k=0;k<5;k++){const az=k*1.45+j*.7;o(leaf[(k+j)%4],xx+Math.cos(az)*.91,h+.30+(k%3)*.53,zz+Math.sin(az)*.91,2.64+(j%2)*.28,2.12+(k%2)*.26,2.53+(k%3)*.17);}
    // Low shrubs inside the bed: broader blades and varied pigment, not
    // extra trees or geometry in walking space.
    for(let k=0;k<3;k++){const aa=k*2.09+j;const v=tint(MeshBuilder.CreateDisc(id+"-shrub-leaf",{radius:.68,tessellation:5},scene),leaf[(k+j)%4]);v.position.set(xx+Math.cos(aa)*.62,.58+k*.11,zz+Math.sin(aa)*.62);v.rotation.set(Math.PI/2-.53,aa,.18);const uv=new Float32Array(v.getTotalVertices()*2);for(let q=0;q<uv.length;q+=2)uv.set(annexUV("leaf",(q/2)%2,.35+(q/2%3)*.18),q);v.setVerticesData(VertexBuffer.UVKind,uv);normal.push(v);}}
   continue;
  }
  if(f.kind==="rock"){for(let j=0;j<8;j++)o(colors[j%5],x+Math.cos(j*2.4)*w*.30,.83+j%3*.16,z+Math.sin(j*2.4)*d*.28,1.4+j%2,.8+j%3*.31,1.4,normal,0,j);continue;}
  if(f.kind==="plant"){
   // Observation enclosure: actual boundary, metal uprights and a visibly
   // distinctive animated specimen. Its motion cannot reach the aisle.
   for(const s of [-1,1]){b(stone,x+s*(w/2-.14),.75,z,.23,.7,d-.1);b(brass,x+s*(w/2-.14),1.65,z,.11,.12,d-.1);for(const t of [-1,1])b(wood,x+s*(w/2-.14),1.14,z+t*(d/2-.14),.14,1.48,.14);}
   for(const s of [-1,1]){
    b("#444b4a",x+s*(w/2-.14),1.22,z,.10,.105,d-.2);
    for(const t of [-1,1])b(brass,x+s*(w/2-.14),1.92,z+t*(d/2-.14),.22,.16,.22);
   }
   const parts=[],profile=botanicalProfiles[i%8],H=profile.height;
   add("stem",leaf[i%4],0,.46+(H-.46)/2,0,profile.diam,H-.46,profile.diam,parts);
   for(let j=0;j<9;j++){const theta=j*2.4+profile.turn,h=.51+(j%5)*(H-.75)/5;blade(leaf[(j+i)%4],0,h,0,theta,profile.leaf*(.76+.07*(j%4)),profile.spread,profile.rise+.055*(j%4),parts);}
   for(let j=0;j<profile.petals;j++){
    const t=j*2*Math.PI/profile.petals+profile.turn;
    blade(profile.color,0,H+(j%2)*.035,0,t,profile.crown*(1+.07*Math.cos(j*2.4)),.25+profile.spread*.32,profile.rise*.8+.06*Math.cos(t),parts,"petal");
   }
   // Four sculpted understory fans per enclosure, each with six triangles.
   // The blades grow from the existing bed, not the walkway. Their ridge
   // is colored and folded; no transparency, external asset or extra batch.
   for(let k=0;k<4;k++){
    const a0=profile.turn+k*Math.PI/2,xc=x+1.02*Math.cos(a0),zc=z+1.02*Math.sin(a0);
    const positions=[],indices=[],normals=[],uv=[],colors=[];
    for(let j=0;j<3;j++){
     const ang=a0+(j-1)*.54,dx=Math.cos(ang),dz=Math.sin(ang),sz=.66+.10*((i+j+k)%3),b=positions.length/3;
     positions.push(xc,.455,zc,xc+dx*sz*.42-dz*.13,.64,zc+dz*sz*.42+dx*.13,xc+dx*sz,.83+.06*j,zc+dz*sz,xc+dx*sz*.42+dz*.13,.64,zc+dz*sz*.42-dx*.13);
     indices.push(b,b+2,b+1,b,b+3,b+2);
     const c=Color3.FromHexString(leaf[(k+j+i)%4]);
     for(let v=0;v<4;v++){const t=v===2?.27:v===0?.0:.12,shade=Color3.Lerp(c,Color3.FromHexString("#d5e1a1"),t);colors.push(shade.r,shade.g,shade.b,1);uv.push(...annexUV("leaf",[.5,0,.5,1][v],[0,.45,1,.45][v]));}
    }
    VertexData.ComputeNormals(positions,indices,normals);
    if(normals.some((v,i)=>i%3===1&&v<=0))throw Error("Understory leaf faces must point toward the sky");
    const under=new Mesh(id+"-understory-"+i+"-"+k,scene),data=new VertexData();
    Object.assign(data,{positions,indices,normals,uvs:uv,colors});data.applyToMesh(under);
    under.isPickable=false;normal.push(under);
   }
   // Armored specimen collars or thorns, wholly within the existing bed.
   for(let j=0;j<3;j++){const t=j*2.09+profile.turn;add("stem",i%2?leaf[3]:"#704854",Math.cos(t)*.24,.62+j*.20,Math.sin(t)*.24,.09,.34+.04*(i%3),.09,parts,.65*Math.sin(t),t);}
   o("#e8c986",0,H+.055,0,.32+profile.crown*.1,.25,.32+profile.crown*.1,parts);moving(parts,scenery,id+"-botanical-"+i,x,z,i,"plant");
   for(let j=0;j<4;j++){
    const mesh=o(i%2?"#bbd4ef":"#e8c986",x+Math.cos(j*1.7+profile.turn)*profile.crown*.65,H-.1+j*.10,z+Math.sin(j*1.7+profile.turn)*profile.crown*.65,.065,.065,.065,luminous);
    pollen.push({mesh,x,z,phase:i*.74+j*1.7});
   }
  }else{for(let j=0;j<7;j++)o(leaf[j%4],x+(j%3-1)*w*.26,.65+(j%3)*.12,z+(j-3)*d*.12,.57,.60,.56);}
 }
 if(id===WILDLIFE_ID){
  // Reuse the existing canonical, fully animated Aurora species. These
  // protected exhibits grant no encounter progress in the Year 1 garden.
  function habitatCreature(species,x,z,phase,mode){
   const p=new TransformNode(id+"-"+mode+"-"+species+"-"+phase,scene);p.parent=root;p.position.set(x,.45,z);
   const art=creatureArt(scene,p,mode==="flight"?glow:mat,species);
   motions.push({p,x,z,phase,mode,art});
  }
  habitatCreature("lumifelis",-12,-24,0,"ground");
  habitatCreature("raposa",12,-24,1,"ground");
  for(let i=0;i<3;i++)habitatCreature("pirilampo",i===0?-13:13,-10-i*7,i,"flight");
 }else{
  // Conservatory's distinctive high cage-like rib silhouette, open cutaway.
  const width=W;for(let z=-3;z>-D;z-=6){for(const s of [-1,1])b("#53605d",s*(width/2-.55),2.5,z,.23,5,.25);for(const s of [-1,1])b("#6c837d",s*width*.25,5.85,z,width*.52,.16,.25,normal,-s*.13);}
 }
 if(!authorized){for(let i=-3;i<=3;i++)b("#6a5547",i*.58,1.10,a.bridgeLength,.12,2.2,.12);b(brass,0,1.51,a.bridgeLength,4.5,.19,.20);}
 // Pollen is part of the existing luminous batch: one bounded vertex
 // update at 10 Hz, no extra draw calls or light and no moving lamps.
 let vertexOffset=0;
 for(const m of luminous){
  const p=pollen.find(v=>v.mesh===m);
  if(p){p.start=vertexOffset;p.end=vertexOffset+m.getTotalVertices()*3;}
  vertexOffset+=m.getTotalVertices()*3;
 }
 const staticMesh=merge(normal,id+"-paint-batch",scenery,root),emissive=merge(luminous,id+"-emissive-batch",glow,root);
 const basePollen=pollen.length?Float32Array.from(emissive.getVerticesData(VertexBuffer.PositionKind)):null;
 const pollenVertices=basePollen?.slice();let pollenTick=-1;
 if(pollenVertices)emissive.setVerticesData(VertexBuffer.PositionKind,pollenVertices,true);
 const animate=(t,player=null,reducedMotion=false)=>{
  if(pollenVertices&&!reducedMotion&&Math.floor(t*10)!==pollenTick){
   pollenTick=Math.floor(t*10);let changed=false;
   for(const p of pollen){
    if(player&&Math.hypot(player.x-p.x,player.z-p.z)>15)continue;
    const a=t*.67+p.phase,dx=.12*Math.sin(a),dy=.16*Math.sin(a*1.11),dz=.12*Math.cos(a);
    for(let n=p.start;n<p.end;n+=3){pollenVertices[n]=basePollen[n]+dx;pollenVertices[n+1]=basePollen[n+1]+dy;pollenVertices[n+2]=basePollen[n+2]+dz;}
    changed=true;
   }
   if(changed)emissive.updateVerticesData(VertexBuffer.PositionKind,pollenVertices,false,false);
  }
  for(const m of motions){
  if(player&&Math.hypot(player.x-m.x,player.z-m.z)>15)continue;
  if(reducedMotion)continue;
  if(m.mode==="plant"){m.p.rotation.z=(.035+.009*(m.phase%4))*Math.sin(t*(.95+.11*(m.phase%5))+m.phase);m.p.rotation.x=.035*Math.cos(t+m.phase);}
  else{
   const a=t*.51+m.phase,fly=m.mode==="flight";
   m.p.position.x=m.x+1.3*Math.sin(a);m.p.position.z=m.z+1.3*Math.cos(a);
   m.p.position.y=fly?1.35+.3*Math.sin(t*1.22+m.phase):.45;
   m.p.rotation.y=a+Math.PI/2;
   m.art?.pose(t*1000,true);
  }
 }};
 const meshes=root.getChildMeshes();return {root,animate,stats:{triangles:meshes.reduce((n,m)=>n+m.getTotalIndices()/3,0),groups:meshes.length,moving:motions.length,pollen:pollen.length,newLights:0,paintedAtlas:[ANNEX_ATLAS_W,ANNEX_ATLAS_H]},dispose(){root.dispose(false,false);mat.dispose();glow.dispose();scenery.dispose();atlas.dispose();}};
}
