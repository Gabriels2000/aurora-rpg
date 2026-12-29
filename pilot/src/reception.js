import {Color3, Mesh, MeshBuilder, StandardMaterial, TransformNode} from "@babylonjs/core";

export const stops = [
  ["veyr","Seraphina Veyr",0,-17],
  ["register","Secretaria acadêmica",-7,-20],
  ["director","Aldren Valemont",7,-20],
  ["seal","Salão de cerimônias",0,-26],
  ["stairs","Escadaria",0,-29.8],
  ["exit","Voltar ao pátio",0,-10.8,3.4]
].map(([id,label,x,z,radius])=>({id,label,x,z,radius:radius || 2.15}));

export const errands = [
  ["veyr","Fale com Seraphina","Encontre a vice-diretora no tapete azul da recepção.",
    "Seraphina Veyr • A tinta do livro de matrícula sumiu. Vá à Secretaria, à esquerda, e veja o que restou na sua linha."],
  ["register","Leia o registro","Procure o livro aberto no balcão da ala oeste.",
    "Secretaria • Na página vazia há um relevo em forma de sol. Uma anotação na margem diz “Aldren guarda a segunda metade”. Procure o diretor na ala leste."],
  ["director","Encontre Aldren","Siga para a Diretoria, na ala leste.",
    "Aldren Valemont • O selo reage à luz. Leve esta metade ao salão, ao norte. Use Lumen junto ao disco e observe o que acontece."],
  ["seal","Ilumine o selo","No salão ao norte, aproxime-se do disco e use Lumen.",
    "As duas metades se unem. Seu nome surge em letras douradas. Mostre o selo a Seraphina na recepção."],
  ["veyr","Volte a Seraphina","Entregue o selo à vice-diretora no tapete azul.",
    "Seraphina Veyr • Agora consigo ler seu nome. Guarde o selo de matrícula. Ele é seu primeiro registro no térreo."],
  [null,"Matrícula confirmada","Selo de matrícula obtido. Explore o térreo ou volte ao pátio pela entrada sul."]
].map(([target,title,detail,line])=>({target,title,detail,line}));

const rectangle=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
const officeWalls = [-1,1].flatMap(side => [
 {x:side*4.1,z:-16.85,w:.32,d:3.7},
 {x:side*4.1,z:-23.15,w:.32,d:3.7},
 {x:side*7.1,z:-15,w:6,d:.32},
 {x:side*7.1,z:-25,w:6,d:.32}
]);
const sideWallRuns=[[-57.1,-52.25],[-48.75,-41.25],[-37.75,-31.3]];
const sideWallObstacles=[-1,1].flatMap(side=>sideWallRuns.map(([z0,z1])=>
  rectangle(side*14.35-.22,side*14.35+.22,z0,z1)));
const portalJambObstacles=[-1,1].flatMap(side=>[-50.5,-39.5].flatMap(z=>
  [-1,1].map(offset=>rectangle(side*14.35-.25,side*14.35+.25,z+offset*1.75-.21,z+offset*1.75+.21))));
const wingBoundaryObstacles=[-1,1].flatMap(side=>[
  rectangle(side*30.05-.22,side*30.05+.22,-55.5,-35.0),
  rectangle(side*22.175-8.25,side*22.175+8.25,-55.72,-55.28),
  rectangle(side*22.175-8.25,side*22.175+8.25,-35.22,-34.78),
  rectangle(side*27.6-1.4,side*27.6+1.4,-45.82,-44.68)
]);
const wingPillarObstacles=[-1,1].flatMap(side=>[side*16.2,side*28.15].flatMap(x=>
  [-52,-45.25,-38.5].map(z=>rectangle(x-.21,x+.21,z-.21,z+.21))));
export const plan={
  bounds:rectangle(-31,31,-57.5,-8),
  walkable:[
    rectangle(-13.5,13.5,-56,-12),rectangle(-2.9,2.9,-15,-8),
    rectangle(-29.8,-12.7,-55.2,-34.8),rectangle(12.7,29.8,-55.2,-34.8)
  ],
  obstacles:[
    ...officeWalls.map(({x,z,w,d})=>rectangle(x-w/2,x+w/2,z-d/2,z+d/2)),
    rectangle(-.55,.55,-17.5,-16.5),rectangle(5.3,8.7,-20.9,-19.3),rectangle(-8.7,-5.3,-20.9,-19.3),
    ...[-1,1].flatMap(s=>[-15,-23].map(z=>rectangle(s*4.25-.48,s*4.25+.48,z-.48,z+.48))),
    ...[-1,1].map(s=>rectangle(s*7-2.6,s*7+2.6,-24,-23.5)),
    ...sideWallObstacles,...portalJambObstacles,...wingBoundaryObstacles,...wingPillarObstacles,
    rectangle(-16,-8,-32.2,-31.8),rectangle(8,16,-32.2,-31.8),rectangle(-16,16,-57.35,-56.95)
  ],
  anchors:{
    ...Object.fromEntries(stops.map(p=>[p.id,p])),
    westWingCenter:{id:"westWingCenter",label:"Galeria Oeste",x:-22.175,z:-45.25,radius:2.4},
    eastWingCenter:{id:"eastWingCenter",label:"Galeria Leste",x:22.175,z:-45.25,radius:2.4},
    westNorthPassage:{id:"westNorthPassage",label:"Passagem Oeste Norte",x:-14.8,z:-50.5,radius:1.4},
    westSouthPassage:{id:"westSouthPassage",label:"Passagem Oeste Sul",x:-14.8,z:-39.5,radius:1.4},
    eastNorthPassage:{id:"eastNorthPassage",label:"Passagem Leste Norte",x:14.8,z:-50.5,radius:1.4},
    eastSouthPassage:{id:"eastSouthPassage",label:"Passagem Leste Sul",x:14.8,z:-39.5,radius:1.4}
  }
};
export function blocked(x,z) {
  const contains = (r,m)=>x>=r.minX-m && x<=r.maxX+m && z>=r.minZ-m && z<=r.maxZ+m;
  return !plan.walkable.some(r=>contains(r,-.34)) || plan.obstacles.some(r=>contains(r,.34));
}

// Construct on first entrance. One static batch for each finish.
export function makeHall(scene,woodTexture) {
  const root=new TransformNode("Academia • Térreo",scene);
  const groups=new Map();
  function finish(name,hex,glow=0){
    const m=new StandardMaterial(name,scene);
    m.diffuseColor=Color3.FromHexString(hex);
    m.specularColor=new Color3(.06,.05,.04);
    m.emissiveColor=m.diffuseColor.scale(glow);
    groups.set(m,[]);
    return m;
  }
  const oak=finish("Nogueira","#cb9060",.12),walnut=finish("Cedro","#673c2b"),shadow=finish("Índigo","#172338"),
    brass=finish("Latão","#dc9f48",.24),blue=finish("Veludo","#164a64"),ivory=finish("Pergaminho","#ffdda1",.12),
    ember=finish("Vidro mel","#ffb54b",1.3),leaf=finish("Raizalta","#33876a"),wine=finish("Vinho","#853446"),
    ice=finish("Brumafria","#76c5dc",.22),stone=finish("Mármore","#ab9174"),face=finish("Porcelana","#e8ac7b",.15);
  oak.diffuseTexture=woodTexture;
  let serial=0;
  function part(m,x,y,z,mesh){
    mesh.name="hall-"+(++serial); mesh.material=m; mesh.position.set(x,y,z);
    groups.get(m).push(mesh); return mesh;
  }
  const box=(m,x,y,z,width,height,depth)=>part(m,x,y,z,MeshBuilder.CreateBox("panel",{width,height,depth},scene));
  const cone=(m,x,y,z,diameterTop,diameterBottom,height,tessellation=12)=>part(m,x,y,z,MeshBuilder.CreateCylinder("turn",{diameterTop,diameterBottom,height,tessellation},scene));
  const orb=(m,x,y,z,diameterX,diameterY,diameterZ)=>part(m,x,y,z,MeshBuilder.CreateSphere("bead",{diameterX,diameterY,diameterZ,segments:5},scene));
  for(let i=0;i<24;i++){
    const w=i<20?20:5.8;
    box(oak,0,-.085,-31.5+i,w,.17,1.01);
    for(let x=-w/2+.25;x<w/2;x+=2) box(walnut,x+(i%2)*.65,-.005,-31.5+i,.012,.012,1);
  }
  box(blue,0,.019,-18,4,.036,20);
  for(const s of [-1,1]){
    for(const d of [1.72,1.9]) box(brass,s*d,.049,-18,.045,.02,20);
    box(shadow,s*10.1,1.1,-22,.34,2.2,20);
    box(brass,s*9.91,2.1,-22,.05,.09,20);
    box(walnut,s*7,1.44,-23.75,5.2,2.88,.46);
    box(brass,s*7,2.85,-23.75,5.32,.1,.52);
    for(const z of [-15,-23]){
      for(const [y,d,h,m] of [[.18,1,.36,stone],[.42,.85,.12,brass],[1.95,.6,3,stone],[3.47,.84,.17,brass],[3.67,1,.24,shadow],[4,.44,.55,ember]])
        cone(m,s*4.25,y,z,d,d,h,8);
    }
    const x=s*7;
    box(walnut,x,.52,-20,3.25,1.04,1.42);
    box(oak,x,1.08,-20,3.48,.14,1.54);
    for(const y of [.12,.96])box(brass,x,y,-19.28,3.27,.045,.045);
    for(let j=-2;j<=2;j++)box(brass,x+j*.67,.55,-19.26,.035,.8,.04);
    for(let j=-5;j<=5;j++) box([blue,wine,leaf,ivory][(j+6)%4],x+j*.35,1.57,-23.38,.30,1+(j%3)*.1,.3);
    for(const y of [1,2.18])box(oak,x,y,-23.37,4.4,.1,.6);
    for(const j of [-1,1])box(ivory,x+j*.28,1.2,-19.81,.54,.07,.68).rotation.z=j*.12;
    cone(brass,x+1.17,1.44,-20,.085,.14,.61);
    orb(ember,x+1.17,1.84,-20,.34,.5,.34);
  }
  // Low cutaway walls keep the isometric player and NPCs visible.
  for(const {x,z,w,d} of officeWalls){
    box(stone,x,.78,z,w,1.56,d);
    box(walnut,x,.14,z,w+.06,.28,d+.06);
    box(brass,x,1.59,z,w+.08,.10,d+.08);
  }
  for(const side of [-1,1]){
    for(const z of [-18.65,-21.35]){
      box(walnut,side*4.1,1.23,z,.48,2.46,.38);
      box(brass,side*4.1,2.46,z,.56,.12,.48);
    }
    box(walnut,side*4.1,2.48,-20,.48,.24,3.08);
    box(brass,side*4.1,2.63,-20,.52,.09,3.16);
  }
  // Architectural detail shares the existing material batches.
  for(const side of [-1,1]){
    const x=side*9.84;
    for(const z of [-16.5,-19.5,-22.5,-25.5,-28.5]){
      box(walnut,x,.48,z,.14,.78,2.55);
      box(brass,x-side*.09,.88,z,.08,.065,2.58);
      box(stone,x,1.55,z,.19,1.1,.19);
    }
    for(const z of [-18,-26]){
      box(walnut,x-side*.12,1.57,z,.15,1.1,.85);
      box(brass,x-side*.21,1.57,z,.04,.93,.69);
      box(blue,x-side*.24,1.57,z,.04,.78,.54);
      orb(ice,x-side*.28,1.67,z,.06,.31,.28);
    }
    for(const z of [-15,-23]){
      box(walnut,side*4.25,.12,z,.98,.12,.98);
    }
    // Border inlays, flush with floor and outside the central rug.
    box(brass,side*3.05,.012,-21,.035,.014,18);
    box(walnut,side*3.22,.012,-21,.09,.014,18);
  }
  for(const z of [-13,-29]){
    box(walnut,0,.014,z,6.2,.018,.12);
    box(brass,0,.025,z+.14,6.2,.014,.035);
  }
  // Recessed window surrounds and stone pilasters.
  for(const i of [-4,4]){
    const x=i*2.12;
    for(const dx of [-.78,.78])box(stone,x+dx,3.65,-31.49,.16,3.2,.18);
    box(stone,x,2.12,-31.47,1.72,.17,.32);
    box(brass,x,5.18,-31.46,1.64,.09,.15);
  }
    // A wide central arch keeps the diagonal camera-forward path clear.
  box(shadow,-11,3,-32,6,6,.4);
  box(shadow,11,3,-32,6,6,.4);
  box(shadow,0,5.72,-32,16,.56,.4);
  for(const x of [-8.2,8.2]){
    box(stone,x,2.75,-32,.42,5.5,.52);
    box(brass,x,5.55,-32,.62,.14,.62);
  }
  for(const i of [-4,4]){
    const x=i*2.12;
    box(ember,x,3.65,-31.75,1.35,2.94,.08);
    for(const y of [2.43,4.16])box(brass,x,y,-31.67,1.45,.08,.08);
    box(shadow,x,3.65,-31.68,.09,3,.1);
    cone(brass,x,5.36,-31.72,.01,1.8,.53,4);
  }
  for(let i=0;i<8;i++)box(i%2?stone:oak,0,.13+i*.24,-30-i*.25,5,.26,.31);
  for(const [x,m] of [[-10,ice],[10,leaf]]){
    box(m,x,3.78,-31.42,1.6,3.85,.09);
    box(ivory,x,3.45,-31.32,.7,.7,.1).rotation.z=Math.PI/4;
    box(m,x,3.45,-31.24,.44,.44,.1).rotation.z=Math.PI/4;
  }
  // G0 ground-floor enlargement: a long, readable gallery beyond reception.
  // It is one streamed sector; no room beyond its sealed side portals is built.
  box(stone,0,-.10,-44.2,27.2,.20,25.8);
  box(blue,0,.012,-44.2,7.2,.035,25.8);
  for(const side of [-1,1]){
    for(const [z0,z1] of sideWallRuns){
      const z=(z0+z1)/2, depth=z1-z0;
      box(shadow,side*14.35,3.05,z,.42,6.1,depth);
      box(brass,side*14.10,3.05,z,.10,6.1,depth);
    }
    for(const z of [-34.5,-40.5,-46.5,-52.5]){
      cone(stone,side*11.8,2.75,z,.92,1.18,5.5,8);
      cone(brass,side*11.8,.28,z,1.5,1.5,.22,8);
      cone(brass,side*11.8,5.52,z,1.42,1.42,.20,8);
      box(shadow,side*11.8,5.72,z,1.72,.22,.48);
    }
    // Four real openings: two per side, with a clear 3.1m walking aperture.
    for(const z of [-50.5,-39.5]){
      for(const offset of [-1,1]){
        box(stone,side*14.35,2.65,z+offset*1.75,.48,5.3,.42);
        box(brass,side*14.35,5.35,z+offset*1.75,.58,.16,.5);
      }
      box(shadow,side*14.35,5.42,z,.5,.34,3.95);
      box(brass,side*14.35,5.62,z,.55,.10,3.95);
      box(brass,side*14.35,.045,z,.66,.09,3.05);
    }
  }
  // Two lateral wings extend from the gallery; each has two return passages.
  for(const side of [-1,1]){
    const cx=side*22.175, cz=-45.25;
    box(stone,cx,-.10,cz,16.9,.20,21.0);
    box(blue,cx,.012,cz,5.2,.035,20.8);
    box(shadow,side*30.05,3.0,cz,.44,6.0,20.5);
    box(brass,side*29.80,3.0,cz,.08,6.0,20.5);
    for(const z of [-55.5,-35.0]){
      box(shadow,cx,3.0,z,16.0,6.0,.44);
      box(brass,cx,5.65,z,15.9,.12,.52);
    }
    for(const x of [side*16.2,side*28.15]){
      for(const z of [-52,-45.25,-38.5]){
        box(shadow,x,3.0,z,.42,6.0,.42);
        box(brass,x-side*.22,3.0,z,.08,6.0,.48);
      }
    }
    for(const z of [-52,-45.25,-38.5]){
      box(shadow,cx,5.95,z,15.8,.30,.48);
      box(brass,cx,5.72,z,15.8,.10,.56);
    }
    const benchX=side*27.6;
    box(walnut,benchX,.55,cz,2.6,1.1,.85);
    box(oak,benchX,1.15,cz,2.8,.14,1.0);
    for(const dx of [-1,1])box(brass,benchX+dx,.28,cz,.12,.55,.78);
    box(wine,side*18.1,2.9,-35.55,2.4,2.6,.12);
    box(brass,side*18.1,2.9,-35.46,2.15,2.35,.08);
    box(side<0?leaf:ice,side*18.1,2.9,-35.39,1.55,1.75,.06);
    cone(brass,side*18.1,2.9,-35.30,.22,.46,.85,6);
  }
  for(const z of [-36,-44,-52]){
    box(shadow,0,6.05,z,23.8,.34,.52);
    box(brass,0,5.82,z,23.8,.10,.62);
  }
  // A closed monumental north arch visually terminates the G0 gallery.
  box(shadow,0,3.0,-56.95,27.8,6.0,.45);
  for(const x of [-10,-5,0,5,10]){
    box(ice,x,3.05,-56.68,3.8,4.5,.08);
    box(brass,x,5.38,-56.60,4.05,.12,.12);
    box(brass,x, .78,-56.60,4.05,.12,.12);
  }
  box(wine,0,2.65,-56.48,2.5,2.5,.12);
  box(brass,0,2.65,-56.38,1.8,1.8,.08).rotation.z=Math.PI/4;

  cone(brass,0,.06,-26,6,6,.12,48);
  cone(shadow,0,.13,-26,5.8,5.8,.04,48);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(brass,Math.sin(a)*2.02,.161,-26+Math.cos(a)*2.02,.13,.02,i%2?.6:1.18).rotation.y=a;
  }
  cone(brass,0,.17,-26,2.55,2.55,.04,8);
  cone(blue,0,.2,-26,2.35,2.35,.04,8);
  const gem=MeshBuilder.CreateSphere("Selo de matrícula",{diameter:.7,segments:8},scene);
  gem.position.set(0,.67,-26);gem.parent=root;
  function person(x,z,m,hair,elder){
    cone(m,x,.79,z,.59,1.13,1.58);
    cone(brass,x,.14,z,1.08,1.1,.07);
    orb(m,x,1.47,z,1.04,.57,.68);
    orb(face,x,1.96,z,.68,.76,.63);
    orb(hair,x,2.21,z-.06,.79,.49,.75);
    orb(hair,x,1.96,z-.18,.77,.8,.5);
    if(elder)orb(hair,x,1.73,z+.24,.49,.45,.24);
    else orb(hair,x,2.43,z-.21,.47,.42,.48);
    for(const s of [-1,1]){
      orb(shadow,x+s*.13,2,z+.293,.066,.082,.051);
      orb(hair,x+s*.31,2.06,z+.1,.132,.51,.19);
      orb(m,x+s*.441,1.3,z+.12,.263,.73,.32).rotation.z=s*.28;
      orb(face,x+s*.46,1.09,z+.21,.19,.23,.19);
      box(brass,x+s*.14,1.5,z+.32,.069,.48,.08).rotation.z=-s*.61;
    }
    orb(ember,x,1.32,z+.39,.2,.22,.12);
  }
  person(0,-17,wine,shadow,false);
  person(7,-20.84,blue,ivory,true);
  for(const [m,items] of groups){
    if(!items.length)continue;
    const batch=Mesh.MergeMeshes(items,true,true);
    batch.name="Térreo • "+m.name;batch.parent=root;batch.isPickable=false;
    batch.freezeWorldMatrix();
  }
  let disposed=false;
  return {
    root,
    light(on){if(disposed)return;gem.material=on?ember:ice;gem.position.y=on?1.35:.67},
    dispose(){
      if(disposed)return;
      disposed=true;
      oak.diffuseTexture=null;
      const rootChildrenBefore=root.getChildMeshes(false).length;
      root.dispose(false,false);
      const remainingChildren=root.getChildMeshes(false).length;
      for(const m of groups.keys())m.dispose(false,false);
      groups.clear();
      return {disposed:true,rootChildrenBefore,remainingChildren};
    },
    get disposed(){return disposed}
  };
}
