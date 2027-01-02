import { Color3, Mesh, MeshBuilder, StandardMaterial, TransformNode } from "@babylonjs/core";

// Small, sector-local visual population. Routes are authored against the same
// walkability map as the student, not a second collision/navigation system.
export const castleLifeRoutes=Object.freeze([
  {id:"student-lyra",name:"Lyra Monteverde",kind:"student",house:"Raizalta",speed:1.25,phase:0,waypoints:[[3.2,-36],[3.2,-47],[1.3,-47],[1.3,-36]]},
  {id:"student-cassian",name:"Cassian Alvar",kind:"student",house:"Brumafria",speed:1.05,phase:6,waypoints:[[-3.4,-46],[-11,-46],[-11,-40],[-3.4,-40]]},
  {id:"ghost_aurora",name:"Guardião da Casa Aurora",kind:"ghost",house:"Aurora",speed:.72,phase:4,waypoints:[[16.9,-39.5],[21.7,-39.5],[21.7,-45],[16.9,-45]]}
]);
const DISTANCE=18;
export function routePose(route,seconds){
  const w=route.waypoints;
  const segments=w.map((a,i)=>{const b=w[(i+1)%w.length];return {a,b,len:Math.hypot(b[0]-a[0],b[1]-a[1])};});
  const circumference=segments.reduce((sum,s)=>sum+s.len,0);
  let distance=((seconds*route.speed+route.phase)%circumference+circumference)%circumference;
  for(const {a,b,len} of segments){
    if(distance<=len){const f=len?distance/len:0;return {x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,yaw:Math.atan2(b[0]-a[0],b[1]-a[1])};}
    distance-=len;
  }
  return {x:w[0][0],z:w[0][1],yaw:0};
}
export function verifyLifeRoutes(blocked,routes=castleLifeRoutes){
  for(const route of routes){
    const w=route.waypoints;
    for(let i=0;i<w.length;i++){
      const a=w[i],b=w[(i+1)%w.length],steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.18));
      for(let j=0;j<=steps;j++)if(blocked(a[0]+(b[0]-a[0])*j/steps,a[1]+(b[1]-a[1])*j/steps))return false;
    }
  }
  return true;
}
export function mountCastleLife(scene,parent,{blocked,routes=castleLifeRoutes}){
  if(!verifyLifeRoutes(blocked,routes))throw Error("Castle life route intersects a wall or obstacle");
  const root=new TransformNode("Vida do térreo",scene);root.parent=parent;
  const mats=[];
  const material=(name,hex,{alpha=1,emissive=0}={})=>{
    const m=new StandardMaterial("Vida • "+name,scene);m.diffuseColor=Color3.FromHexString(hex);m.specularColor=Color3.Black();
    m.emissiveColor=m.diffuseColor.scale(emissive);m.alpha=alpha;m.backFaceCulling=true;mats.push(m);return m;
  };
  const cloth=[material("Raizalta","#39765e"),material("Brumafria","#345c78")],faceTone=[material("pele quente","#bd865e"),material("pele clara","#ddb38b")];
  const hair=[material("cabelo castanho","#493329"),material("cabelo escuro","#24303d")];
  const boot=material("botas","#293139"),accent=material("costura dourada","#b49458"),spectral=material("espírito azul-prata","#9bd9eb",{alpha:.58,emissive:.38}),spectralAccent=material("faixa espectral","#e4f6ff",{alpha:.70,emissive:.48});
  const batch=(owner,mat,meshes,name)=>{
    const merge=meshes.length===1?meshes[0]:Mesh.MergeMeshes(meshes,true,true);merge.name=name;merge.parent=owner;merge.material=mat;merge.isPickable=false;return merge;
  };
  const at=(mesh,x,y,z)=>{mesh.position.set(x,y,z);return mesh;};
  const sphere=(x,y,z,dx,dy,dz)=>at(MeshBuilder.CreateSphere("forma",{diameterX:dx,diameterY:dy,diameterZ:dz,segments:6},scene),x,y,z);
  const cylinder=(x,y,z,dt,db,h)=>at(MeshBuilder.CreateCylinder("forma",{diameterTop:dt,diameterBottom:db,height:h,tessellation:10},scene),x,y,z);
  const box=(x,y,z,w,h,d)=>at(MeshBuilder.CreateBox("forma",{width:w,height:h,depth:d},scene),x,y,z);
  const actors=routes.map((r,i)=>{
    const node=new TransformNode(r.name,scene);node.parent=root;
    if(r.kind==="ghost"){
      batch(node,spectral,[cylinder(0,.65,0,.65,0,1.50),sphere(0,1.43,0,.8,.56,.57),sphere(0,1.98,0,.55,.63,.50),sphere(-.43,1.24,0,.18,.72,.19),sphere(.43,1.24,0,.18,.72,.19)],"Guardião • silhueta espectral");
      batch(node,spectralAccent,[sphere(-.10,1.57,.31,.12,.12,.07),sphere(.10,1.57,.31,.12,.12,.07),cylinder(0,1.63,0,.55,.58,.09)],"Guardião • luz suave");
      return {route:r,node,legs:[],clock:0,visualClock:0,yaw:null};
    }
    batch(node,cloth[i],[cylinder(0,.87,0,.56,.86,1.13),sphere(0,1.34,0,.81,.46,.49),sphere(-.43,1.09,0,.19,.62,.20),sphere(.43,1.09,0,.19,.62,.20)],r.name+" • uniforme");
    batch(node,faceTone[i],[sphere(0,1.73,.015,.47,.57,.48),sphere(-.43,.79,.045,.18,.18,.17),sphere(.43,.79,.045,.18,.18,.17)],r.name+" • rosto e mãos");
    batch(node,hair[i],[sphere(0,1.97,-.03,.52,.29,.54),sphere(0,1.75,-.16,.51,.41,.24),sphere(-.09,1.77,.239,.048,.05,.035),sphere(.09,1.77,.239,.048,.05,.035)],r.name+" • cabelo e olhos");
    batch(node,accent,[box(0,1.40,.25,.075,.35,.03),box(0,.32,.22,.40,.05,.03)],r.name+" • detalhes do traje");
    const legs=[-1,1].map(sign=>{
      const pivot=new TransformNode(r.name+" • perna",scene);pivot.position.set(sign*.19,.38,0);pivot.parent=node;
      batch(pivot,boot,[cylinder(0,-.13,0,.19,.23,.34),box(0,-.30,.055,.24,.16,.34)],r.name+" • bota");return pivot;
    });
    return {route:r,node,legs,clock:0,visualClock:0,yaw:null};
  });
  let previousTime=null,disposed=false;
  function update(player,now){
    if(disposed)return;
    const delta=previousTime===null?0:Math.max(0,Math.min(.10,now-previousTime));previousTime=now;
    for(const a of actors){
      const target=routePose(a.route,a.clock),distance=Math.hypot(target.x-player.x,target.z-player.z);
      // Wait rather than walk into the player; actors are visual and never trap circulation.
      const moving=distance>.95;
      if(moving)a.clock+=delta;
      a.visualClock+=delta;
      const pose=routePose(a.route,a.clock);
      a.node.position.set(pose.x,a.route.kind==="ghost"?.38+Math.sin(a.visualClock*1.7)*.14:0,pose.z);
      const facing=!moving&&distance>.15?Math.atan2(player.x-pose.x,player.z-pose.z):pose.yaw;
      a.yaw=a.yaw===null?facing:a.yaw+Math.atan2(Math.sin(facing-a.yaw),Math.cos(facing-a.yaw))*(1-Math.exp(-delta*8));
      a.node.rotation.y=a.yaw;
      a.node.rotation.z=a.route.kind==="ghost"?.025*Math.sin(a.visualClock*1.4):0;
      a.node.setEnabled(distance<DISTANCE);
      for(const [i,leg] of a.legs.entries())leg.rotation.x=moving?Math.sin(a.clock*7.1+i*Math.PI)*.30:0;
    }
  }
  return {root,update,snapshot:()=>actors.map(a=>({id:a.route.id,x:a.node.position.x,y:a.node.position.y,z:a.node.position.z,enabled:a.node.isEnabled(),legSwing:a.legs[0]?.rotation.x||0})),dispose(){if(disposed)return;disposed=true;root.dispose(false,false);for(const m of mats)m.dispose(false,false);},get disposed(){return disposed;}};
}
