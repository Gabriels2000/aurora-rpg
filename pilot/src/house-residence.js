import {residenceIdentityOrnament,RESIDENCE_IDENTITY} from "./residence-identity.js";
import {styleColorsFor} from "./aurora-style-cards.js";
import {residenceCanopy} from "./interior-canopies.js";
// Three original Academy residences. Geometry and navigation share every
// structural/furniture footprint; only the active house is instantiated.
import {Color3, Mesh, MeshBuilder, StandardMaterial, TransformNode, VertexData} from "@babylonjs/core";
import {commonAnnex,dormAnnex,splitResidenceWall,buildResidenceAnnex} from "./residence-annexes.js";
import {mountResidenceSurfaces} from "./residence-surfaces.js";
import {wingById,wingGateActors,wingGateBlockers,residenceSideWalls,privateResidenceWingPlan,
  privateWingAt,privateWingInteractions,buildPrivateResidenceWing} from "./residence-wings.js";

const rect=(minX,maxX,minZ,maxZ)=>Object.freeze({minX,maxX,minZ,maxZ});
const footprint=(x,z,width,depth)=>rect(x-width/2,x+width/2,z-depth/2,z+depth/2);
const freeze=(o)=>Object.freeze(o);
export const houseResidences=freeze([
  freeze({id:"aurora",name:"Casa Aurora",sector:"residence-aurora",wing:"Ala Leste",
    primary:styleColorsFor("residence-aurora")[1],accent:styleColorsFor("residence-aurora")[3],rug:"#234e55",wood:styleColorsFor("residence-aurora")[2],stone:styleColorsFor("residence-aurora")[0],theme:"sol",
    common:"Comunal Aurora",dorm:"Dormitório Aurora"}),
  freeze({id:"brumafria",name:"Casa Brumafria",sector:"residence-brumafria",wing:"Ala Oeste",
    primary:styleColorsFor("residence-brumafria")[1],accent:styleColorsFor("residence-brumafria")[3],rug:"#30445d",wood:styleColorsFor("residence-brumafria")[2],stone:styleColorsFor("residence-brumafria")[0],theme:"cristal",
    common:"Comunal Brumafria",dorm:"Dormitório Brumafria"}),
  freeze({id:"raizalta",name:"Casa Raizalta",sector:"residence-raizalta",wing:"Ala Sul",
    primary:styleColorsFor("residence-raizalta")[1],accent:styleColorsFor("residence-raizalta")[3],rug:"#435847",wood:styleColorsFor("residence-raizalta")[2],stone:styleColorsFor("residence-raizalta")[0],theme:"folha",
    common:"Comunal Raizalta",dorm:"Dormitório Raizalta"})
]);

export function residenceById(house){
  if(typeof house!=="string")return null;
  const value=house.trim().toLowerCase();
  return houseResidences.find(h=>value===h.id||value===h.sector||value===h.name.toLowerCase())??null;
}

const allowedGuestGrant=freeze(["invitation","password","professor"]);
// Only callers that have checked a real story permission may supply a verified
// guest grant. In absence of such a system, the game must pass no grants.
export function canEnterResidence(house,{selectedHouse,registration,permissions=[]}={}){
  const destination=residenceById(house),own=residenceById(selectedHouse);
  if(!destination||!own||registration!==5)return false;
  if(destination.id===own.id)return true;
  return Array.isArray(permissions)&&permissions.some(g=>g&&g.verified===true&&
    residenceById(g.house)?.id===destination.id&&allowedGuestGrant.includes(g.type)&&g.revoked!==true);
}

const wallRuns=freeze([
  ...residenceSideWalls,
  ...splitResidenceWall({min:-7.6,max:7.6,door:dormAnnex.door}).map(a=>({x:a.center,z:-12.7,width:a.length,depth:.3,height:3.25})),
  {x:-4.27,z:8.7,width:6.65,depth:.3,height:1.05},
  ...splitResidenceWall({min:.945,max:7.595,door:commonAnnex.door}).map(a=>({x:a.center,z:8.7,width:a.length,depth:.3,height:1.05})),
  {x:-4.48,z:-2.0,width:6.24,depth:.34,height:1.08},{x:4.48,z:-2.0,width:6.24,depth:.34,height:1.08}
].map(freeze));
const beds=freeze([-1,1].flatMap(side=>[-9.65,-5.85].map(z=>freeze({x:side*5.75,z,side}))));
const chests=freeze(beds.map(b=>freeze({x:b.x,z:b.z+1.92})));
const desks=freeze([-1,1].map(side=>freeze({side,x:side*2.7,z:-11.67})));
const sofas=freeze([-1,1].map(side=>freeze({side,x:-5.13,z:2.5+side*1.75})));
const chairs=freeze([-1,1].map(side=>freeze({x:5.0,z:3.2+side*1.48})));
const bookcases=freeze([-6.72,6.72].map(x=>freeze({x,z:-.45})));

const furniture=freeze([
  ...beds.map(b=>footprint(b.x,b.z,1.82,2.66)),
  ...chests.map(c=>footprint(c.x,c.z,1.08,.53)),
  ...desks.map(d=>footprint(d.x,d.z,1.8,.78)),
  ...desks.map(d=>footprint(d.x,d.z+.86,.62,.60)),
  ...sofas.map(s=>footprint(s.x,s.z,2.66,.93)),
  ...chairs.map(c=>footprint(c.x,c.z,.78,.76)),
  ...bookcases.map(b=>footprint(b.x,b.z,.58,2.25)),
  footprint(-5.12,2.5,1.48,.74),
  footprint(5.0,3.2,2.28,1.18),
  footprint(-4.7,7.65,1.9,.60), // hearth sits aside from the entrance aisle
  footprint(-6.62,7.67,.66,.66),footprint(6.62,7.67,.66,.66)
]);
const walkable=freeze([rect(-7.45,7.45,-12.55,8.55),...commonAnnex.walkable,...dormAnnex.walkable]);
const obstacles=freeze([...wallRuns.map(w=>footprint(w.x,w.z,w.width,w.depth)),...furniture,...commonAnnex.obstacles,...dormAnnex.obstacles]);
const roomBounds=freeze({common:rect(-7.45,7.45,-1.82,commonAnnex.far),dorm:rect(-7.45,7.45,-dormAnnex.far,-2.18)});
const plans=new Map(houseResidences.flatMap(h=>[null,"feminina","masculina"].map(wing=>{
 const privatePlan=privateResidenceWingPlan(wing);
 const boxes=wingGateBlockers.filter(g=>g.wing!==wing).map(g=>g.box);
 return [h.id+":"+(wing??"legacy"),freeze({
  bounds:rect(privatePlan?.bounds.minX<-7.75?privatePlan.bounds.minX:-7.75,privatePlan?.bounds.maxX>7.75?privatePlan.bounds.maxX:7.75,-dormAnnex.far-.3,commonAnnex.far+.3),
  walkable:freeze([...walkable,...(privatePlan?.walkable??[])]),
  obstacles:freeze([...obstacles,...boxes,...(privatePlan?.obstacles??[])]),
  anchors:freeze({
    ...Object.fromEntries(wingGateActors.map(a=>[a.id,a])),
    commonAnnex:freeze({id:h.id+"-common-study",label:"Saleta de leitura · "+h.name,...commonAnnex.anchor}),
    dormAnnex:freeze({id:h.id+"-dorm-storage",label:"Vestiário · "+h.name,...dormAnnex.anchor}),
    ...(privatePlan?.anchors??{}),
    exit:freeze({id:"residence-exit",label:"Voltar à Academia",x:0,z:7.5,radius:1.85}),
    entrance:freeze({id:"residence-entrance",label:h.common,x:0,z:6.0}),
    communal:freeze({id:h.id+"-common",label:h.common,x:0,z:3.1}),
    dormitory:freeze({id:h.id+"-dorm",label:h.dorm,x:0,z:-6.75}),
    doorway:freeze({id:h.id+"-doorway",label:"Porta do dormitório",x:0,z:-2.0}),
    rest:freeze({id:"residence-rest",label:"Descansar na cama",x:-4.12,z:-5.85,radius:1.75}),
    chest:freeze({id:"residence-chest",label:"Baú pessoal",x:4.12,z:-3.93,radius:1.62}),
    books:freeze({id:"residence-books",label:"Estante de estudos",x:5.85,z:-.45,radius:1.45}),
    chair:freeze({id:"residence-chair",label:"Cadeira de estudos",x:3.5,z:1.72,radius:1.45}),
    bench:freeze({id:"residence-bench",label:"Banco da saleta de leitura",x:-2.8,z:15.30,radius:1.45})
  }),
  rooms:freeze([
    freeze({id:h.id+"-common",label:h.common,bounds:roomBounds.common}),
    freeze({id:h.id+"-dorm",label:h.dorm,bounds:roomBounds.dorm}),
    ...(privatePlan?.rooms??[])
  ])
 })];
})));
export function residencePlan(house,wing=null){const h=residenceById(house);return h?plans.get(h.id+":"+(wingById(wing)?.id??"legacy")):null;}
export function canUseResidenceBed(house,selectedHouse){
  const destination=residenceById(house),own=residenceById(selectedHouse);
  return Boolean(destination&&own&&destination.id===own.id);
}
export function residenceInteractions(house,wing=null){
  const p=residencePlan(house,wing);
  if(!p)return [];
  return [p.anchors.exit,p.anchors.rest,p.anchors.chest,p.anchors.books,p.anchors.chair,p.anchors.bench,...wingGateActors,...privateWingInteractions(wing)];
}
export function residenceBlocked(house,x,z,wing=null){
  const plan=residencePlan(house,wing);
  if(!plan||!Number.isFinite(x)||!Number.isFinite(z))return true;
  const contains=(r,m)=>x>=r.minX-m&&x<=r.maxX+m&&z>=r.minZ-m&&z<=r.maxZ+m;
  return !plan.walkable.some(r=>contains(r,-.34))||plan.obstacles.some(r=>contains(r,.34));
}
export function residenceLocation(house,x,z,wing=null){
  const h=residenceById(house);
  if(!h)return null;
  const inRoom=r=>x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ;
  const privateRoom=privateWingAt(wing,x,z),privatePlan=privateResidenceWingPlan(wing);
  if(privateRoom){
    if(privatePlan&&inRoom(privatePlan.annex.lounge))return {id:h.id+"-private-annex",label:privateRoom.label+" · Saleta de armários"};
    return {id:h.id+"-"+privateRoom.id,label:privateRoom.label};
  }
  if(inRoom(commonAnnex.lounge))return {id:h.id+"-common-study",label:h.common+" · Saleta de leitura"};
  if(inRoom(dormAnnex.lounge))return {id:h.id+"-dorm-storage",label:h.dorm+" · Vestiário"};
  if(z< -2.18)return {id:h.id+"-dorm",label:h.dorm};
  return {id:h.id+"-common",label:h.common};
}

export function makeHouseResidence(scene,house,wing=null){
  const h=residenceById(house);
  if(!h)throw new RangeError("Residência desconhecida");
  const root=new TransformNode(h.sector,scene),groups=new Map();
  const material=(name,hex,metal=false)=>{
    const m=new StandardMaterial(h.id+"-"+name,scene);
    m.diffuseColor=Color3.FromHexString(hex);
    m.specularColor=new Color3(metal ? .14 : .025,metal ? .14 : .025,metal ? .14 : .025);
    groups.set(m,[]);return m;
  };
  const stone=material("cantaria",h.stone), trim=material("cantaria-Escura","#51606a"),
    wood=material("madeira",h.wood),lightwood=material("madeira-clara","#977251"), fabric=material("tecido",h.primary),
    accent=material("detalhes",h.accent,true),rug=material("tapete",h.rug),
    linen=material("linho","#dad1b8"),paper=material("papel","#c8ad7e"),
    dark=material("ferragens","#354044"),plant=material("folhagem","#527e55"),earth=material("ceramica","#885534");
  const surfaces=mountResidenceSurfaces(scene,h.id);
  surfaces.assign("stone","stone",[stone],.48);
  surfaces.assign("wood","wood",[wood,lightwood],.65);
  surfaces.assign("cloth","cloth",[fabric,linen],2.1);
  surfaces.assign("rug","rug",[rug],.85);
  // Warm emissive fabric/pane accents are carried by the existing material
  // groups — no light source, no alpha layer, no new collision.
  linen.emissiveColor=new Color3(.048,.038,.023);
  accent.emissiveColor=new Color3(.035,.028,.014);

  function part(m,mesh,x,y,z,rx=0,ry=0,rz=0){
    surfaces.map(mesh,m,x,y,z);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.material=m;groups.get(m).push(mesh);return mesh;
  }
  function box(m,x,y,z,width,height,depth,ry=0,rz=0){
    // Decorative sheets (inlays, textiles, book pages and wall engravings) don't
    // need twelve faces. Keep a properly lit panel in the identical footprint.
    const lengths=[width,height,depth],axis=lengths.indexOf(Math.min(...lengths));
    if(lengths[axis]<=.055&&lengths.filter((_,i)=>i!==axis).every(v=>v>.060)){
      const [a,b]=[0,1,2].filter(i=>i!==axis),p=[],ix=[],normals=[],uvs=[];
      // Horizontal surfaces show only the top; other panels keep both faces so
      // turning the view never makes a curtain or wall detail disappear.
      const faces=axis===1&&!rz?[1]:[1,-1];
      for(const sign of faces){
        const start=p.length/3;
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          const q=[0,0,0];q[axis]=sign*lengths[axis]*.5;q[a]=u*lengths[a]*.5;q[b]=v*lengths[b]*.5;p.push(...q);uvs.push((u+1)/2,(v+1)/2);
        }
        const aligned=(axis!==1)===(sign===1);
        // Babylon uses clockwise faces. Determine face winding via the axis.
        if(aligned)ix.push(start,start+2,start+1,start,start+3,start+2);else ix.push(start,start+1,start+2,start,start+2,start+3);
      }
      const mesh=new Mesh("residence-ornament-panel",scene),v=new VertexData();
      VertexData.ComputeNormals(p,ix,normals);v.positions=p;v.indices=ix;v.normals=normals;v.uvs=uvs;v.applyToMesh(mesh);
      return part(m,mesh,x,y,z,0,ry,rz);
    }
    const solid=MeshBuilder.CreateBox("residence-part",{width,height,depth},scene);
    // Floor contacts and downward faces below the camera's minimum eye
    // height have no visible underside, even from the low orbital view.
    if(!rz&&y-height/2<.36)solid.setIndices(solid.getIndices().slice(0,-6));
    return part(m,solid,x,y,z,0,ry,rz);
  }
  function cylinder(m,x,y,z,diameter,height,tessellation=8,rx=0,rz=0){
    if(height<=.055&&diameter>.13){
      const mesh=MeshBuilder.CreateDisc("residence-medallion",{radius:diameter*.5,tessellation,sideOrientation:rx?Mesh.DOUBLESIDE:Mesh.FRONTSIDE},scene);
      return part(m,mesh,x,y,z,rx+Math.PI/2,0,rz);
    }
    return part(m,MeshBuilder.CreateCylinder("residence-part",{diameter,height,tessellation},scene),x,y,z,rx,0,rz);
  }
  function poly(m,{pos,faces},x,y,z,ry=0,rz=0){
    const mesh=new Mesh("residence-identity-sculpture",scene),positions=[],indices=[],normals=[],uvs=[];
    // Flat facets retain readable silhouette and light. Two-sided planar
    // ring faces have independent normals; no alpha or double-sided material.
    for(const f of faces)for(const i of f){positions.push(...pos[i]);indices.push(indices.length);uvs.push(0,0);}
    VertexData.ComputeNormals(positions,indices,normals);const vd=new VertexData();vd.positions=positions;vd.indices=indices;vd.normals=normals;vd.uvs=uvs;vd.applyToMesh(mesh);
    return part(m,mesh,x,y,z,0,ry,rz);
  }
  const identityObjects=[],identityPalette={wood,lightwood,accent,linen,dark,paper,plant,earth};
  function identity(x,y,z,large=false){identityObjects.push(residenceIdentityOrnament({box,cylinder,poly,palette:identityPalette,theme:h.theme,x,y,z,large}));}
  function cushion(m,x,y,z,w,h,d){
    const outline=[[-.34,-.5],[.34,-.5],[.5,-.32],[.5,.32],[.34,.5],[-.34,.5],[-.5,.32],[-.5,-.32]];
    const mesh=new Mesh("residence-rounded-cushion",scene),positions=[],uvs=[],indices=[],normals=[];
    for(const [level,scale] of [[-.5,1],[.5,.86]])for(const [px,pz] of outline){positions.push(px*w*scale,level*h,pz*d*scale);uvs.push(px+.5,pz+.5);}
    for(let i=0;i<8;i++){const j=(i+1)%8;indices.push(i,j,i+8,j,j+8,i+8);}
    for(let i=1;i<7;i++){indices.push(0,i+1,i,8,8+i,9+i);}
    VertexData.ComputeNormals(positions,indices,normals);const v=new VertexData();v.positions=positions;v.indices=indices;v.normals=normals;v.uvs=uvs;v.applyToMesh(mesh);
    return part(m,mesh,x,y,z);
  }
  // Open-top four-poster frame: curtains are drawn back inside the original
  // bed footprint; player and passage never hide behind a full canopy plane.
  function canopy(x,z,direction=1){
    const head=z-direction*1.19,foot=z+direction*1.16;
    for(const side of [-1,1]){
      box(wood,x+side*.74,1.25,head,.12,2.5,.12);
      box(wood,x+side*.74,1.25,foot,.11,2.5,.11);
      box(fabric,x+side*.66,1.84,head+direction*.13,.18,1.21,.24,side*.14);
      box(accent,x+side*.66,1.48,head+direction*.13,.19,.075,.25);
      box(lightwood,x+side*.74,2.49,z,.11,.12,2.42);
    }
    box(wood,x,2.49,head,1.59,.13,.12);
    box(wood,x,2.49,foot,1.59,.13,.12);
    for(const sign of [-1,1]){
      if(h.theme==="sol")box(accent,x+sign*.56,2.33,foot,.44,.08,.045,0,sign*.75);
      else if(h.theme==="cristal")box(linen,x+sign*.74,2.57,foot,.14,.14,.05,0,Math.PI/4);
      else for(const dy of [0,.18])box(plant,x+sign*.65,2.16+dy,foot,.24,.08,.05,0,-sign*.66);
    }
    // Half-canopy over the head, drawn back at the center; foot aisle and
    // protagonist remain visible instead of hiding beneath an opaque roof.
    box(fabric,x,2.48,head+direction*.40,1.48,.025,.78);
    box(fabric,x,2.30,head+direction*.04,1.50,.28,.13);
    if(h.theme==="sol")box(accent,x,2.20,head+direction*.09,.78,.055,.045);
    else if(h.theme==="cristal")box(linen,x,2.27,head+direction*.09,.23,.23,.045,0,Math.PI/4);
    else box(accent,x,2.27,head+direction*.09,.40,.095,.045,0,-.48);
  }
  function lamp(x,y,z){
    // Baked luminous colored shade; no physical dynamic light added.
    box(wood,x,y+.035,z,.24,.07,.24);
    box(dark,x,y+.19,z,.06,.26,.06);
    box(linen,x,y+.36,z,h.theme==="cristal"?.22:.28,.18,.22,0,h.theme==="cristal"?Math.PI/4:0);
    box(accent,x,y+.255,z,.25,.035,.23);
    if(h.theme==="sol"){
      cylinder(accent,x,y+.477,z,.32,.04,10);
      for(const sign of [-1,1])box(accent,x+sign*.127,y+.365,z,.068,.21,.025);
    }else if(h.theme==="cristal"){
      for(const sign of [-1,1])box(accent,x+sign*.086,y+.466,z,.07,.22,.05,0,sign*.72);
    }else{
      for(const sign of [-1,1])box(plant,x+sign*.108,y+.47,z,.17,.047,.085,0,sign*.63);
    }
  }
  const floorInlay=(x,z,w,d)=>box(accent,x,.034,z,w,.009,d);
  // Ornament remains inside existing furniture/wall footprints or flush to floor.
  // Three house motifs are deliberately distinct rather than recolored copies.
  function motif(x,z,r){
    if(h.theme==="sol"){
      cylinder(accent,x,.039,z,r*.46,.009,8);
      for(let i=0;i<6;i++){const a=i*Math.PI/3;box(accent,x+Math.sin(a)*r*.55,.039,z+Math.cos(a)*r*.55,.075,.012,r*.38,a);}
    }else if(h.theme==="cristal"){
      box(accent,x,.039,z,r*.70,.012,r*.70,Math.PI/4);
      box(rug,x,.047,z,r*.49,.009,r*.49,Math.PI/4);
      floorInlay(x,z,r*.055,r*.82);
    }else{
      floorInlay(x,z,.055,r*1.2);
      for(let i=0;i<4;i++)for(const sign of [-1,1])box(accent,x+sign*r*.19,.04,z-r*.35+i*r*.21,.09,.011,r*.43,sign*.77);
    }
  }
  // Layered stone floor, warm plank surface and inlaid central runners.
  box(stone,0,-.22,-2,15.5,.42,21.7);
  box(wood,0,-.014,-2,14.88,.028,21.08);

  for(const [z,d] of [[3.15,8.25],[-7.04,9.36]]){
    box(rug,0,.016,z,3.4,.022,d);box(accent,-1.54,.032,z,.075,.012,d-.12);box(accent,1.54,.032,z,.075,.012,d-.12);
  }
  for(const z of [-10.1,-4.1,.15,5.78])motif(0,z,.68);
  for(const side of [-1,1]){
    for(const z of [-7.1,3.15]){
      floorInlay(side*3.65,z,.06,9.2);
      for(const dz of [-4.5,4.5])floorInlay(side*3.65,z+dz,1.2,.06);
    }
  }
  for(const w of wallRuns){
    box(stone,w.x,w.height/2,w.z,w.width,w.height,w.depth);
    box(trim,w.x,.11,w.z,w.width+.05,.22,w.depth+.05);
    box(accent,w.x,w.height+.003,w.z,w.width+.06,.025,w.depth+.04);
  }
  // The tall rear elevation is a ribbed academy wall, with base courses,
  // carved pilasters and a cornice. Side/front walls remain camera cutaways.
  for(const x of [-7,-4.4,-1.5,1.5,3.85,7]){
    box(trim,x,1.68,-12.49,.24,2.92,.08);
    box(stone,x,.24,-12.42,.40,.32,.10);
    box(accent,x,2.96,-12.43,.35,.10,.12);
    for(const sign of [-1,1]){
      const crystal=h.theme==="cristal",sun=h.theme==="sol";
      box(sun?accent:crystal?linen:plant,x+sign*.14,2.58,-12.38,.09,crystal?.48:.36,.07,0,sign*(sun?.91:crystal?.52:.73));
      if(!sun)box(crystal?accent:plant,x+sign*.14,crystal?2.97:2.31,-12.38,.09,.34,.07,0,sign*(crystal?-.52:.73));
    }
  }
  for(const y of [.45,1.04,2.86,3.12])for(const w of wallRuns.filter(w=>w.z===-12.7))box(trim,w.x,y,-12.53,w.width-.05,.045,.03);
  for(const side of [-1,1]){
    for(let z=-11.9;z<4;z+=2.25){
      box(trim,side*7.48,.63,z,.15,1.07,.17);
      box(stone,side*7.38,.15,z,.21,.25,.28);
    }
  }
  // Closed wing doors coincide with collision gates; only assigned wing opens.
  for(const a of wingGateActors){
    const sign=Math.sign(a.x),x=sign*7.6,z=a.z;
    if(wing!==a.wing){
      box(wood,x,1.08,z,.26,2.16,2.82);
      box(accent,x-sign*.15,2.06,z,.07,.12,2.73);
      box(accent,x-sign*.16,1.04,z-.94,.08,.13,.13);
      box(dark,x-sign*.17,1.03,z,.06,.35,.42);
      box(accent,x-sign*.21,1.03,z,.025,.22,.24);
    }
    for(const dir of [-1,1])box(stone,x,1.25,z+dir*1.42,.43,2.5,.23);
    box(stone,x,2.63,z,.44,.25,3.03);
    box(accent,x,2.79,z,.42,.08,2.94);
  }
  // Open doors in the central room divider: leaves stay flush with the wall
  // so their collision is already captured by the architectural footprint.
  for(const side of [-1,1]){
    box(wood,side*1.38,1.34,-2.0,.22,2.68,.42);
    box(accent,side*1.38,2.55,-2.0,.34,.14,.46);
    box(wood,side*1.88,.89,-1.78,.81,1.78,.13);
    box(accent,side*1.57,1.02,-1.69,.085,.1,.05);
    box(stone,side*.98,1.06,8.69,.25,2.12,.38);
    box(accent,side*.98,2.06,8.69,.38,.18,.43);
  }
  box(stone,0,2.74,-2,3.03,.24,.42);
  box(accent,0,2.89,-2,2.9,.08,.38);
  box(stone,0,2.18,8.69,2.3,.24,.42);

  function banner(x,z){
    box(dark,x,2.71,z,1.35,.09,.1);
    box(fabric,x,1.94,z,.99,1.4,.045);
    box(accent,x,1.25,z,1,.09,.045);
    if(h.theme==="sol"){
      cylinder(accent,x,1.96,z+.035,.42,.045,12,Math.PI/2);
      for(const r of [0,Math.PI/4,Math.PI/2,-Math.PI/4])box(accent,x,1.96,z+.04,.66,.045,.05,0,r);
    }else if(h.theme==="cristal"){
      box(accent,x,1.96,z+.035,.42,.42,.05,0,Math.PI/4);
      box(linen,x,1.96,z+.067,.15,.62,.025);
    }else{
      box(accent,x,1.96,z+.035,.26,.62,.05,0,-.55);
      box(plant,x,1.96,z+.068,.08,.6,.025,0,-.55);
      box(accent,x-.14,1.94,z+.075,.34,.075,.025,0,.15);
    }
  }
  for(const x of [-5.75,0,3.85])banner(x,-12.50);
  // Tall window frames and house-tinted panes are opaque: no depth-sort cost.
  for(const x of [-3.0,3.0]){
    box(trim,x,2.1,-12.51,1.3,1.73,.09);
    box(fabric,x,2.1,-12.44,1.12,1.54,.045);
    for(const side of [-1,1]){
      box(linen,x+side*.27,2.43,-12.407,.31,.40,.028,0,side*.12);
      box(trim,x+side*.64,2.02,-12.39,.115,1.53,.10);
      box(accent,x+side*.32,2.92,-12.38,.075,.68,.05,0,side*.77);
      box(accent,x+side*.28,1.70,-12.37,.31,.035,.04,0,side*.67);
    }
    box(accent,x,3.15,-12.42,.12,.12,.10,0,Math.PI/4);
    for(const sign of [-1,1])box(trim,x+sign*.39,2.96,-12.40,.15,.83,.09,0,sign*.77);
    box(lightwood,x,1.22,-12.38,1.45,.11,.22);
    box(accent,x,2.10,-12.37,1.1,.045,.035,0,Math.PI/4);
    box(accent,x,2.1,-12.407,.075,1.54,.025);
    box(accent,x,2.11,-12.407,1.12,.075,.025);
  }
  // Four furnished beds with headboards, pillows, blankets and feet.
  for(const b of beds){
    const {x,z}=b;
    box(wood,x,.28,z,1.75,.32,2.58);
    for(const dx of [-.73,.73])for(const dz of [-1.13,1.13])box(dark,x+dx,.12,z+dz,.14,.24,.14);
    box(linen,x,.54,z,1.65,.23,2.44);
    box(fabric,x,.69,z+.35,1.61,.13,1.62);
    box(accent,x,.765,z+1.04,1.60,.024,.12);
    cushion(linen,x,.75,z-.91,1.30,.23,.48);
    box(wood,x,.82,z-1.22,1.79,1.14,.13);
    box(accent,x,1.37,z-1.22,1.79,.10,.13);
    canopy(x,z,1);
    box(accent,x,.768,z+.62,1.35,.012,.052);
    box(accent,x,.769,z+.39,.28,.012,.28,Math.PI/4);
    box(lightwood,x,1.02,z-1.14,1.35,.41,.055);

  }
  for(const c of chests){
    const{x,z}=c;
    box(wood,x,.28,z,1.08,.56,.53);box(lightwood,x,.62,z,1.12,.13,.56);
    for(const dx of [-.34,.34])box(accent,x+dx,.32,z,.11,.63,.57);
    box(dark,x,.35,z+.283,.18,.16,.045);
    // Suitcase-style carry handles on the same chest collision footprint.
    box(dark,x,.40,z+.277,.35,.075,.055);
    for(const sign of [-1,1])box(accent,x+sign*.15,.40,z+.287,.055,.12,.05);
    box(accent,x,.35,z+.317,.065,.085,.02);
  }
  // Desks, chairs, books and ink pots.
  for(const d of desks){
    const{x,z}=d;
    box(wood,x,.76,z,1.8,.14,.78);
    for(const dx of [-.78,.78])for(const dz of [-.29,.29])box(wood,x+dx,.36,z+dz,.12,.72,.12);
    box(lightwood,x,.58,z+.31,1.56,.22,.10);box(accent,x,.59,z+.38,.13,.045,.03);
    identity(x-.20,.83,z);
    box(fabric,x+.33,.87,z-.15,.29,.09,.36);
    lamp(x+.63,.84,z-.20);
    box(wood,x,.45,z+.86,.62,.12,.6);
    for(const dx of [-.25,.25])for(const dz of [-.25,.25])box(wood,x+dx,.2,z+.86+dz,.07,.4,.07);
    box(lightwood,x,.72,z+1.12,.62,.52,.09);
  }
  // Communal seating and study table, four visually distinct objects per side.
  for(const s of sofas){
    const{x,z}=s;
    box(wood,x,.28,z,2.66,.38,.93);
    box(fabric,x,.53,z,2.4,.26,.77);
    box(fabric,x,.84,z+s.side*.38,2.66,.64,.17);
    for(const side of [-1,1]){
      box(wood,x+side*1.23,.75,z,.20,.40,.85);
      box(accent,x+side*1.23,.98,z,.19,.06,.72);
    }
    for(const dx of [-.60,.60])cushion(linen,x+dx,.75,z+s.side*.25,.46,.40,.28);

  }
  for(const c of chairs){
    box(wood,c.x,.37,c.z,.78,.17,.76);
    box(fabric,c.x,.48,c.z,.70,.12,.68);
    box(wood,c.x,.82,c.z+(c.z<3.2?-1:1)*.35,.75,.58,.095);
    for(const dx of [-.30,.30])for(const dz of [-.30,.30])box(wood,c.x+dx,.15,c.z+dz,.08,.30,.08);
  }
  for(const[x,z,w,d]of [[-5.12,2.5,1.48,.74],[5.0,3.2,2.28,1.18]]){
    box(lightwood,x,.78,z,w,.13,d);
    for(const dx of [-w/2+.13,w/2-.13])for(const dz of [-d/2+.13,d/2-.13])box(wood,x+dx,.35,z+dz,.11,.69,.11);
    if(w>2){identity(x-.16,.845,z,true);lamp(x+.84,.845,z+.21);}
    else{box(paper,x-.29,.86,z,.35,.04,.23);box(linen,x-.29,.89,z,.30,.018,.20);box(dark,x-.29,.904,z,.015,.011,.18);lamp(x+.52,.85,z);box(fabric,x+.25,.865,z,.29,.07,.23);}
  }
  for(const b of bookcases){
    box(wood,b.x,1.13,b.z,.58,2.26,2.25);
    const face=b.x<0?1:-1;
    // Two lower closed cupboard doors; upper shelves remain readable books.
    for(const side of [-1,1]){
      box(lightwood,b.x+face*.294,.55,b.z+side*.55,.045,.88,1.02);
      box(wood,b.x+face*.328,.56,b.z+side*.55,.026,.65,.82);
      box(accent,b.x+face*.35,.58,b.z+side*.15,.07,.09,.08);
    }
    for(const y of [1.02,1.55,2.08]){
      box(lightwood,b.x,y,b.z,.63,.09,2.27);
      for(let j=0;j<5;j++)box([fabric,accent,paper][j%3],b.x+face*.31,y+.15,b.z-.88+j*.42,.13,.25+(j%2)*.05,.23+(j%2)*.035);
    }
  }
  // Hearth at side wall and ornamental plants near entry.
  box(trim,-4.7,.52,7.65,1.9,1.04,.6);
  box(dark,-4.7,.35,7.31,1.25,.65,.09);
  box(lightwood,-4.7,1.12,7.65,2.04,.16,.71);
  box(accent,-4.7,.27,7.26,.70,.08,.08);
  for(const x of [-5.48,-3.92])box(stone,x,.61,7.35,.25,1.02,.10);
  for(let i=0;i<5;i++)box(accent,-5.12+i*.21,.33+(i%2)*.08,7.252,.15,.25+(i%2)*.10,.05,0,(i%2?1:-1)*.27);
  box(wood,-4.7,.25,7.22,1.0,.06,.05);
  for(const sign of [-1,1]){
    box(stone,-4.7+sign*.56,.79,7.28,.29,.19,.13,0,sign*.56);
    box(accent,-4.7+sign*.82,.98,7.27,.13,.16,.08);
  }
  box(stone,-4.7,.96,7.27,.33,.19,.15);
  box(wood,-4.7,.18,7.25,.84,.12,.09);

  // House-specific wall decoration uses the existing batches, no extra lights.
  if(h.theme==="sol"){
    cylinder(accent,-4.7,1.44,7.49,.32,.09,12,Math.PI/2);
  }else if(h.theme==="cristal"){
    box(accent,-4.7,1.44,7.49,.32,.32,.08,0,Math.PI/4);
  }else{
    for(const sign of [-1,1])box(plant,-4.7+sign*.16,1.42,7.48,.34,.14,.08,0,sign*.55);
  }
  for(const x of [-6.62,6.62]){
    cylinder(earth,x,.22,7.67,.54,.44);
    cylinder(plant,x,.55,7.67,.2,.46);
    for(const side of [-1,1]){
      box(plant,x+side*.18,.65,7.67,.36,.06,.18,0,side*.44);
      box(plant,x+side*.14,.82,7.67,.28,.07,.12,0,-side*.58);
      box(plant,x,.71,7.67+side*.15,.16,.08,.32,side*.45);
    }
    cylinder(accent,x,.39,7.67,.57,.055,8);
  }
  const annexPalette={stone,trim,wood,lightwood,fabric,accent,rug,linen,paper,dark};
  buildResidenceAnnex(commonAnnex,{box,lamp,motif,palette:annexPalette});
  buildResidenceAnnex(dormAnnex,{box,lamp,motif,palette:annexPalette});
  // The arch lintel/columns mark the existing two new passage openings.
  for(const a of [commonAnnex,dormAnnex]){
    const z=a.old*a.sign;
    for(const side of [-1,1])box(wood,a.door+side*(a.half+.04),1.22,z,.15,2.44,.30);
    box(accent,a.door,2.49,z,a.half*2+.30,.13,.31);
  }
  const privateStats=buildPrivateResidenceWing({box,cylinder,cushion,canopy,lamp,motif,identity,palette:{stone,trim,wood,lightwood,fabric,accent,rug,linen,paper,dark}, theme:h.theme},wing);
  for(const [m,parts] of groups){
    if(!parts.length)continue;
    const batch=Mesh.MergeMeshes(parts,true,true);
    if(!batch)throw new Error("Falha ao agrupar residência");
    batch.name=h.sector+" • "+m.name;batch.parent=root;batch.isPickable=false;batch.freezeWorldMatrix();
  }
  const privateWing=wingById(wing)?.id??null;
  const stats={house:h.id,rooms:privateWing?4:2,beds:beds.length+privateStats.beds,chests:chests.length+privateStats.chests,
    desks:desks.length+privateStats.desks,privateWing,privateBeds:privateStats.beds,banners:3,batches:root.getChildMeshes().length,surfaceTextures:surfaces.count,identity:RESIDENCE_IDENTITY[h.theme].name,identityObjects};
  let disposed=false;
  const upperShell=residenceCanopy(scene,root,h,wallRuns,commonAnnex,dormAnnex,privateResidenceWingPlan(wing));
  return {root,plan:residencePlan(house,wing),stats,updateCanopy:near=>upperShell.update(near),dispose(){
    if(disposed)return{disposed:true,remainingChildren:0};
    disposed=true;upperShell.dispose();const before=root.getChildMeshes().length;root.dispose(false,false);
    for(const m of groups.keys())m.dispose(false,false);groups.clear();surfaces.dispose();
    return{disposed:true,rootChildrenBefore:before,remainingChildren:0};
  }};
}
