// One drifting column of original motes in the stair well. No light, no
// texture, no collision. It reads as warm dust and cool aurora together.
import {Color3,Mesh,StandardMaterial,VertexBuffer,VertexData} from "@babylonjs/core";

const TET=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]];
const COUNT=36;

export function mountMagicVeil(scene,parent){
  const reduced=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches===true;
  const positions=[],colors=[],indices=[],motes=[];
  let v=0;
  for(let i=0;i<COUNT;i++){
    const angle=i*2.399963,radius=1.15+(i%6)*.78,s=.04+(i%3)*.018;
    const base={x:Math.cos(angle)*radius,y:1.7+(i%9)*2.15,z:-52.55+Math.sin(angle)*radius*.42,phase:i*.61,rise:.22+(i%5)*.05,sway:.22+(i%4)*.08,s};
    motes.push({...base,vertex:v});
    const gold=i%3!==1;
    for(const p of TET){
      positions.push(base.x+p[0]*s,base.y+p[1]*s,base.z+p[2]*s);
      colors.push(gold?1:.42,gold?.78:.92,gold?.38:.88,1);
    }
    indices.push(v,v+1,v+2,v,v+2,v+3,v,v+3,v+1,v+1,v+3,v+2);
    v+=4;
  }
  const normals=[];VertexData.ComputeNormals(positions,indices,normals);
  const mesh=new Mesh("Átrio • véu mágico",scene);
  const data=new VertexData();
  data.positions=positions;data.indices=indices;data.normals=normals;data.colors=colors;
  data.applyToMesh(mesh,true);
  mesh.parent=parent;mesh.isPickable=false;mesh.checkCollisions=false;mesh.useVertexColors=true;
  const material=new StandardMaterial("Átrio • véu mágico",scene);
  material.diffuseColor=Color3.Black();material.specularColor=Color3.Black();material.emissiveColor=Color3.White();material.disableLighting=true;material.backFaceCulling=false;
  mesh.material=material;mesh.setEnabled(false);
  const dropDefault=()=>{const def=scene.getMaterialByName("default material");if(def&&scene.meshes.every(m=>m.material!==def))def.dispose();};
  dropDefault();
  const rest=Float32Array.from(positions);
  return {
    setEnabled(on){mesh.setEnabled(on);},
    update(now){
      if(!mesh.isEnabled()||reduced||!Number.isFinite(now))return;
      const next=mesh.getVerticesData(VertexBuffer.PositionKind);
      for(const m of motes){
        const climb=((now*m.rise+m.phase)%16);
        const y=1.5+climb,sway=Math.sin(now*.55+m.phase)*m.sway,drift=Math.cos(now*.37+m.phase)*m.sway*.6;
        for(let k=0;k<4;k++){
          const i=(m.vertex+k)*3;
          next[i]=rest[i]+sway;
          next[i+1]=rest[i+1]-m.y+y;
          next[i+2]=rest[i+2]+drift;
        }
      }
      mesh.updateVerticesData(VertexBuffer.PositionKind,next,false,false);
    },
    dispose(){material.dispose();dropDefault();}
  };
}
