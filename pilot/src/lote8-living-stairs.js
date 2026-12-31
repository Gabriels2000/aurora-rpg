// PS2-style living flights: each one rests locked to a landing, then
// sweeps across the open well and locks on the other side. Scenic only.
// The real east spine and the two ground flights keep walk, save and permission.
import {Mesh,MeshBuilder,TransformNode} from "@babylonjs/core";

const SPECS=Object.freeze([
  {id:"w2",x:-6.5,y:3.35,z:-53.9,yawA:.05,yawB:.95,dwell:7.5,swing:2.4,phase:0,dock:"Térreo ↔ 2º"},
  {id:"e3",x:5.4,y:6.12,z:-53.2,yawA:-.12,yawB:-1.0,dwell:6.5,swing:2.6,phase:3.2,dock:"2º ↔ 3º"},
  {id:"w5",x:-6.5,y:9.48,z:-53.9,yawA:.15,yawB:1.05,dwell:8.0,swing:2.5,phase:8,dock:"4º ↔ 5º"},
  {id:"e6",x:5.4,y:12.84,z:-53.2,yawA:-.2,yawB:-.95,dwell:7.0,swing:2.3,phase:1.5,dock:"5º ↔ 6º"},
  {id:"w7",x:-6.5,y:16.2,z:-53.9,yawA:-.05,yawB:.85,dwell:6.8,swing:2.7,phase:11,dock:"6º ↔ 7º"},
  {id:"e8",x:5.4,y:19.56,z:-53.2,yawA:-.08,yawB:-1.05,dwell:8.2,swing:2.4,phase:5.5,dock:"7º ↔ 8º"}
]);

function dockYaw(now,spec){
  const cycle=spec.dwell*2+spec.swing*2;
  let t=((now+spec.phase)%cycle+cycle)%cycle;
  const {yawA:a,yawB:b}=spec;
  const ease=u=>u*u*(3-2*u);
  if(t<spec.dwell)return a;
  t-=spec.dwell;
  if(t<spec.swing)return a+(b-a)*ease(t/spec.swing);
  t-=spec.swing;
  if(t<spec.dwell)return b;
  t-=spec.dwell;
  return b+(a-b)*ease(t/spec.swing);
}

export function mountLivingStairs(scene,parent,material){
  const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches===true;
  const root=new TransformNode("Átrio • escadarias vivas",scene);
  root.parent=parent;
  const pier=MeshBuilder.CreateCylinder("Átrio • eixo das escadarias vivas",{diameterTop:.38,diameterBottom:.7,height:22.4,tessellation:8},scene);
  pier.position.set(-0.4,13.4,-52.6);pier.parent=root;pier.material=material;pier.isPickable=false;pier.checkCollisions=false;
  const flights=[];
  for(const spec of SPECS){
    const pivot=new TransformNode("Escadaria viva "+spec.id,scene);
    pivot.parent=root;pivot.position.set(spec.x,spec.y,spec.z);pivot.rotation.y=spec.yawA;
    const steps=11,run=.42,rise=.11,width=1.62,parts=[];
    for(let i=0;i<steps;i++){
      const tread=MeshBuilder.CreateBox("degrau vivo",{width,height:rise+.04,depth:run*.92},scene);
      tread.position.set(0,i*rise*.35,0.55+(i+.5)*run);parts.push(tread);
    }
    for(const side of [-1,1]){
      const rail=MeshBuilder.CreateBox("corrimão vivo",{width:.08,height:.1,depth:steps*run+.2},scene);
      rail.position.set(side*(width/2-.05),steps*rise*.35+.55,(0.55+steps*run)/2);parts.push(rail);
    }
    const mesh=Mesh.MergeMeshes(parts,true,true);
    mesh.name="Escadaria viva • "+spec.dock;mesh.parent=pivot;mesh.material=material;mesh.isPickable=false;mesh.checkCollisions=false;
    flights.push({pivot,...spec});
  }
  root.setEnabled(false);
  return {
    setEnabled(on){root.setEnabled(on);},
    update(now){
      if(!root.isEnabled()||reduced||!Number.isFinite(now))return;
      for(const f of flights)f.pivot.rotation.y=dockYaw(now,f);
    },
    snapshot(){return {flights:flights.map(f=>({id:f.id,y:f.y,dock:f.dock,yaw:f.pivot.rotation.y,locked:true})),reduced,enabled:root.isEnabled()};}
  };
}
