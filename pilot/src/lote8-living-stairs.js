// Living stair flights in the open well, in the spirit of a tall castle
// stair you can look up and down through. They are scenic: the real east
// spine and the two ground flights keep every walk, save and permission.
// No new texture, light, collision or sector door.
import {Mesh,MeshBuilder,TransformNode} from "@babylonjs/core";

const SPECS=Object.freeze([
  {id:"hall",y:3.2,period:16,phase:0.4,yaw:0.55,dock:"Térreo ↔ 2º"},
  {id:"lower",y:6.12,period:21,phase:1.3,yaw:-0.35,dock:"2º ↔ 3º"},
  {id:"middle",y:12.84,period:18,phase:2.4,yaw:0.2,dock:"5º ↔ 6º"},
  {id:"upper",y:19.56,period:24,phase:0.9,yaw:-0.5,dock:"7º ↔ 8º"}
]);
const SWING=0.92;

export function mountLivingStairs(scene,parent,material){
  const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches===true;
  const root=new TransformNode("Átrio • escadarias vivas",scene);
  root.parent=parent;
  const pier=MeshBuilder.CreateCylinder("Átrio • eixo das escadarias vivas",{diameterTop:.42,diameterBottom:.62,height:21.2,tessellation:8},scene);
  pier.position.set(0,13.7,-51.85);pier.parent=root;pier.material=material;pier.isPickable=false;pier.checkCollisions=false;
  const flights=[];
  for(const spec of SPECS){
    const pivot=new TransformNode("Escadaria viva "+spec.id,scene);
    pivot.parent=root;pivot.position.set(0,spec.y,-51.85);pivot.rotation.y=spec.yaw;
    const steps=8,run=.4,rise=.14,width=1.35,parts=[];
    const z0=-steps*run/2;
    for(let i=0;i<steps;i++){
      const tread=MeshBuilder.CreateBox("degrau vivo",{width,height:rise,depth:run*.9},scene);
      tread.position.set(0,i*rise-steps*rise/2,z0+(i+.5)*run);parts.push(tread);
    }
    for(const side of [-1,1]){
      const rail=MeshBuilder.CreateBox("corrimão vivo",{width:.07,height:.08,depth:steps*run+.16},scene);
      rail.position.set(side*(width/2-.04),steps*rise*.42,0);parts.push(rail);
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
      for(const f of flights)f.pivot.rotation.y=f.yaw+Math.sin(now/f.period+f.phase)*SWING;
    },
    snapshot(){return {flights:flights.map(f=>({id:f.id,y:f.y,dock:f.dock,yaw:f.pivot.rotation.y})),reduced,enabled:root.isEnabled()};}
  };
}
