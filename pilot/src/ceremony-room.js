import {styleColorsFor} from "./aurora-style-cards.js";
import {Color3,Mesh,MeshBuilder,StandardMaterial,TransformNode,VertexData} from "@babylonjs/core";
import {CEREMONY_ID,CEREMONY_LABEL,CEREMONY_HOUSES,ceremonyHouse,ceremonyRings,canEnterCeremony} from "./ceremony-state.js";
const rect=(minX,maxX,minZ,maxZ)=>Object.freeze({minX,maxX,minZ,maxZ});
const obstacle=(id,x,z,w,d)=>Object.freeze({id,...rect(x-w/2,x+w/2,z-d/2,z+d/2)});
const halfX=11,halfZ=13,chamfer=4.0;
const outline=Object.freeze([[-7,-13],[7,-13],[11,-9],[11,9],[7,13],[-7,13],[-11,9],[-11,-9]].map(p=>Object.freeze(p)));
const columns=Object.freeze([[-8.55,-7.4],[8.55,-7.4],[-9.4,0],[9.4,0],[-8.55,7.4],[8.55,7.4]].map(([x,z])=>Object.freeze({x,z})));
const basin=Object.freeze({x:0,z:-3.5,radius:2.05});
const entry=Object.freeze({x:0,z:9.9}),courtReturn=Object.freeze({x:0,z:-9.35});
const actors=Object.freeze([
  Object.freeze({id:"ceremony-basin",label:"Bacia da Primeira Luz",x:0,z:-.25,radius:1.75,kind:"ceremony-basin"}),
  Object.freeze({id:"ceremony-exit",label:"Voltar ao pátio",x:0,z:11.1,radius:1.55,kind:"ceremony-return"})
]);
const anchors=Object.freeze(Object.fromEntries([...actors.map(a=>[a.id,a]),["entrance",entry]]));
const obstacles=Object.freeze([obstacle("ceremony-basin",basin.x,basin.z,4.15,4.15),...columns.map((p,i)=>obstacle("ceremony-column-"+i,p.x,p.z,1.05,1.05))]);
// Atlas/minimap strips approximate the actual octagon; movement uses the
// exact same chamfer and margin, plus the physical basin and pillars.
const walkable=Object.freeze([rect(-11,11,-9,9),rect(-10,10,-10,10),rect(-9,9,-11,11),rect(-8,8,-12,12),rect(-7,7,-13,13)]);
export const ceremonyPlan=Object.freeze({id:CEREMONY_ID,label:CEREMONY_LABEL,bounds:rect(-11,11,-13,13),walkable,obstacles,anchors,actors,entry,courtReturn,outline,columns,basin});
export function ceremonyBlocked(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>halfX-.34||Math.abs(z)>halfZ-.34||Math.abs(x)+Math.abs(z)>halfX+halfZ-chamfer-.49)return true;
  return obstacles.some(r=>x>=r.minX-.34&&x<=r.maxX+.34&&z>=r.minZ-.34&&z<=r.maxZ+.34);
}
export function canRestoreCeremonyPosition(story,x,z){return canEnterCeremony(story)&&!ceremonyBlocked(x,z);}
export function ceremonyLocation(){return {id:CEREMONY_ID,label:CEREMONY_LABEL};}
export function makeCeremonyRoom(scene,{reducedMotion=false}={}){
  const root=new TransformNode(CEREMONY_LABEL,scene),groups=new Map(),upperGroups=new Map(),ceilingGroups=new Map(),materials=[];
  function material(name,hex,emissive=0){
    const m=new StandardMaterial(CEREMONY_ID+"-"+name,scene),c=Color3.FromHexString(hex);
    m.diffuseColor=c;m.specularColor=new Color3(.12,.11,.095);m.specularPower=36;
    if(emissive)m.emissiveColor=c.scale(emissive);
    materials.push(m);groups.set(m,[]);upperGroups.set(m,[]);ceilingGroups.set(m,[]);return m;
  }
  const [stoneTone,waterTone,woodTone,brassTone]=styleColorsFor(CEREMONY_ID);
  const slate=material("ardosia","#3D565F"),stone=material("cantaria",stoneTone),warm=material("calcario","#C0B09A"),dark=material("sombra","#334550"),wood=material("nogueira",woodTone),brass=material("latao",brassTone),water=material("agua",waterTone,.19),glow=material("luz","#F5C77D",.33);
  const banners=CEREMONY_HOUSES.map((h,i)=>material("estandarte-"+i,h.banner));
  function collect(m,mesh,upper=false){mesh.material=m;(upper==="ceiling"?ceilingGroups:upper?upperGroups:groups).get(m).push(mesh);return mesh;}
  function box(m,x,y,z,w,h,d,ry=0,rz=0,upper=false){const o=MeshBuilder.CreateBox("ceremony-part",{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.rotation.set(0,ry,rz);return collect(m,o,upper);}
  function cylinder(m,x,y,z,dt,db,h,n=12,upper=false){const o=MeshBuilder.CreateCylinder("ceremony-part",{diameterTop:dt,diameterBottom:db,height:h,tessellation:n},scene);o.position.set(x,y,z);return collect(m,o,upper);}
  function torus(m,x,y,z,diameter,thickness,n=24){const o=MeshBuilder.CreateTorus("ceremony-part",{diameter,thickness,tessellation:n},scene);o.position.set(x,y,z);return collect(m,o);}
  function polygon(m,y,scale=1,ceiling=false){
    const o=new Mesh("ceremony-octagon",scene),data=new VertexData(),pos=[0,y,0],indices=[],uv=[.5,.5];
    for(const [x,z] of outline){pos.push(x*scale,y,z*scale);uv.push((x*scale+halfX)/(halfX*2),(z*scale+halfZ)/(halfZ*2));}
    for(let i=0;i<outline.length;i++){const next=(i+1)%outline.length;if(ceiling)indices.push(0,next+1,i+1);else indices.push(0,i+1,next+1);}
    const normals=[];VertexData.ComputeNormals(pos,indices,normals);data.positions=pos;data.indices=indices;data.normals=normals;data.uvs=uv;data.applyToMesh(o);
    return collect(m,o,ceiling?"ceiling":false);
  }
  // Actual octagonal slab and concentric stone/metal floor mosaics.
  polygon(slate,-.035,1);polygon(brass,-.025,.965);polygon(warm,-.015,.948);
  polygon(dark,-.005,.72);polygon(slate,.005,.70);
  // Flush joints and brass inlays are large enough to read at game camera.
  for(let z=-8;z<=8;z+=2){const reach=Math.min(7.3,13.0-Math.abs(z));box(dark,0,.016,z,reach*2,.009,.038);}
  for(let x=-6;x<=6;x+=2)box(dark,x,.019,0,.038,.009,16.1);
  torus(brass,0,.055,-3.5,5.72,.085,32);torus(dark,0,.052,-3.5,6.25,.10,32);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;box(warm,Math.sin(a)*3.01,.075,-3.5+Math.cos(a)*3.01,.25,.025,.25,a+Math.PI/4);}
  // Clear aisle from door to basin approach; all floor motifs are planar.
  box(warm,0,.025,6.20,3.4,.035,11.3);
  for(const side of [-1,1])box(brass,side*1.61,.05,6.2,.08,.025,11.3);
  for(const z of [2.35,5.3,8.25])box(dark,0,.061,z,.64,.022,.64,Math.PI/4);
  for(let i=0;i<outline.length;i++){
    const [ax,az]=outline[i],[bx,bz]=outline[(i+1)%outline.length],dx=bx-ax,dz=bz-az;
    const x=(ax+bx)/2,z=(az+bz)/2,len=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
    // The front wall has an open visual entrance between two jambs, but
    // the movement boundary remains fixed; the return point is the route.
    if(i===4){
      for(const side of [-1,1])box(stone,side*4.8,.73,13,4.4,1.46,.36);
      box(stone,-2.5,1.42,13,.42,2.84,.42);box(stone,2.5,1.42,13,.42,2.84,.42);
      box(brass,0,2.90,13,5.3,.16,.46);
    }else{
      box(stone,x,.73,z,len+.10,1.46,.36,yaw);
      box(warm,x,1.52,z,len+.11,.15,.42,yaw);
      // Rear octagonal walls rise behind the ceremony but cut away when
      // the camera faces north. Side/front walls stay low for gameplay.
      if(i===0||i===1||i===7){
        box(stone,x,3.90,z,len+.10,4.65,.36,yaw,0,true);
        box(warm,x,6.29,z,len+.12,.22,.46,yaw,0,true);
      }
    }
  }
  // Six collision-backed slender ribs/caps, no new active lights.
  for(const c of columns){
    cylinder(dark,c.x,.15,c.z,.95,1.04,.30,8);
    cylinder(stone,c.x,.93,c.z,.68,.75,1.31,8);
    cylinder(brass,c.x,1.62,c.z,.90,.90,.11,8);
    cylinder(stone,c.x,2.96,c.z,.62,.68,2.65,8,true);
    cylinder(warm,c.x,4.36,c.z,.96,.82,.25,8,true);
    box(dark,c.x,1.87,c.z+.20,.25,.37,.22);
    box(glow,c.x,2.11,c.z+.23,.19,.27,.18);
  }
  // Three original house banners and pointed clerestory relief, fitted to
  // the solid north wall. No third-party artwork or copied symbols.
  for(const [i,h] of CEREMONY_HOUSES.entries()){
    const x=(i-1)*4.45,z=-12.73,m=banners[i];
    box(dark,x,2.95,z,2.50,2.35,.14,0,0,true);
    box(brass,x,4.14,z+.08,2.72,.13,.20,0,0,true);
    box(m,x,3.05,z+.10,2.12,1.94,.10,0,0,true);
    box(brass,x,3.06,z+.18,.92,.92,.055,0,Math.PI/4,true);
    box(warm,x,3.06,z+.23,.50,.50,.05,0,Math.PI/4,true);
    box(brass,x,2.03,z+.11,2.14,.12,.12,0,0,true);
    // Tall pointed stone reveal above every house standard.
    for(const side of [-1,1]){
      box(warm,x+side*1.42,3.75,z+.05,.18,2.95,.22,0,0,true);
      box(warm,x+side*.72,5.30,z+.05,.21,1.80,.23,0,side*.91,true);
    }
    box(glow,x,5.27,z+.13,.38,.76,.09,0,Math.PI/4,true);
  }
  // A physical bowl, not a flat icon: base, shaft, tapered outer bowl,
  // dark inset and a visible raised polished rim around the water.
  const gx=basin.x,gz=basin.z;
  cylinder(dark,gx,.12,gz,3.9,4.04,.24,16);
  cylinder(stone,gx,.40,gz,2.68,3.25,.32,16);
  cylinder(stone,gx,.84,gz,1.95,2.38,.56,12);
  cylinder(brass,gx,1.15,gz,2.63,2.27,.15,16);
  cylinder(stone,gx,1.42,gz,3.92,2.68,.45,32);
  cylinder(dark,gx,1.66,gz,3.64,3.52,.13,32);
  cylinder(water,gx,1.73,gz,3.48,3.48,.035,32);
  torus(brass,gx,1.79,gz,3.78,.20,32);
  torus(stone,gx,1.30,gz,3.20,.10,24);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;box(brass,gx+Math.sin(a)*1.48,.90,gz+Math.cos(a)*1.48,.17,.43,.17,a);}
  // Near view only: upper perimeter shell and octagonal ceiling slab with
  // timber beams, so the chamber reads enclosed close up. Classic view
  // keeps the open cutaway; the entrance bay stays open below its lintel.
  for(let i=0;i<outline.length;i++){
    const [ax,az]=outline[i],[bx,bz]=outline[(i+1)%outline.length],dx=bx-ax,dz=bz-az;
    const x=(ax+bx)/2,z=(az+bz)/2,len=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
    const bottom=i===4?2.98:1.60;
    box(stone,x,(bottom+6.40)/2,z,len+.10,6.40-bottom,.36,yaw,0,"ceiling");
    box(warm,x,6.29,z,len+.12,.22,.46,yaw,0,"ceiling");
  }
  polygon(slate,6.52,1.02,true);
  for(const z of [-9,-4.5,0,4.5,9])box(wood,0,6.34,z,Math.min(21.6,25.6-Math.abs(z)*1.15),.30,.34,0,0,"ceiling");
  box(wood,0,6.30,0,.34,.26,25.6,0,0,"ceiling");
  cylinder(brass,0,6.22,0,1.7,1.7,.16,8,"ceiling");
  const batches=[],upperBatches=[],ceilingBatches=[];
  for(const [map,upper] of [[groups,false],[upperGroups,true],[ceilingGroups,"ceiling"]])for(const [m,parts] of map){
    if(!parts.length)continue;
    const batch=Mesh.MergeMeshes(parts,true,true);batch.name=CEREMONY_ID+" • "+m.name+(upper==="ceiling"?" • teto":upper?" • corte":"");batch.parent=root;batch.material=m;batch.isPickable=false;batch.freezeWorldMatrix();batches.push(batch);if(upper===true)upperBatches.push(batch);if(upper==="ceiling"){batch.setEnabled(false);ceilingBatches.push(batch);}
  }
  // Three independent water rings are the only animated meshes. They
  // reuse tiny geometry, emit color but add zero scene lights.
  const ringMeshes=[],ringMaterials=[];let lastCount=0,pulseIndex=-1,pulseStarted=0,lastTime=0,disposed=false,upperHidden=false,ceilingVisible=false;
  for(let i=0;i<3;i++){
    const m=new StandardMaterial(CEREMONY_ID+"-anel-"+i,scene);m.diffuseColor=Color3.FromHexString("#75929B");m.emissiveColor=m.diffuseColor.scale(.24);ringMaterials.push(m);
    const mesh=MeshBuilder.CreateTorus(CEREMONY_ID+" • anel "+(i+1),{diameter:1.05+i*.91,thickness:.065,tessellation:32},scene);
    mesh.parent=root;mesh.position.set(gx,1.775+i*.009,gz);mesh.material=m;mesh.isPickable=false;ringMeshes.push(mesh);
  }
  function setProgress(progress,{pulse=false,now=lastTime}={}){
    const data=ceremonyRings(progress),count=data.filter(r=>r.active).length;
    data.forEach((r,i)=>{const c=Color3.FromHexString(r.color);ringMaterials[i].diffuseColor=c;ringMaterials[i].emissiveColor=c.scale(r.active?.64:.12);});
    if(pulse&&count>lastCount){pulseIndex=count-1;pulseStarted=now;}
    lastCount=count;return count;
  }
  function announce(id,now=lastTime){
    const h=ceremonyHouse(id);if(!h)return false;
    const c=Color3.FromHexString(h.ring);for(const m of ringMaterials){m.diffuseColor=c;m.emissiveColor=c.scale(.85);}
    pulseIndex=2;pulseStarted=now;return true;
  }
  function updateView(camera,now,options={}){
    if(disposed)return;lastTime=Number.isFinite(now)?now:lastTime;
    const near=options===true||options?.nearMode===true;
    if(near!==ceilingVisible){ceilingVisible=near;for(const m of ceilingBatches)m.setEnabled(near);}
    const hide=!!camera?.position&&!!camera?.target&&camera.position.z<camera.target.z-.7;
    if(hide!==upperHidden){upperHidden=hide;for(const m of upperBatches)m.setEnabled(!hide);}
    if(pulseIndex>=0){
      const t=Math.max(0,(lastTime-pulseStarted)/780),mesh=ringMeshes[pulseIndex];
      const factor=reducedMotion?1:1+.075*Math.sin(Math.min(1,t)*Math.PI);
      mesh.scaling.set(factor,1,factor);
      if(t>=1){mesh.scaling.setAll(1);pulseIndex=-1;}
    }
  }
  const stats=()=>({room:CEREMONY_ID,draws:batches.length+ringMeshes.length,triangles:[...batches,...ringMeshes].reduce((n,m)=>n+m.getTotalIndices()/3,0),rings:ringMeshes.length,litRings:lastCount,pulsing:pulseIndex>=0,upperHidden,ceilingVisible});
  return {id:CEREMONY_ID,root,plan:ceremonyPlan,actors,setProgress,announce,updateView,stats,dispose(){
    if(disposed)return {disposed:true,remainingChildren:0};disposed=true;const rootChildrenBefore=root.getChildMeshes(false).length;
    root.dispose(false,false);for(const m of [...materials,...ringMaterials])m.dispose(false,false);
    return {disposed:true,rootChildrenBefore,remainingChildren:root.getChildMeshes(false).length};
  }};
}
