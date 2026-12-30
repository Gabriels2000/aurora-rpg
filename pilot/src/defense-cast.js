// Presentation only. No enemy scheduler, hit test, spell grant or save I/O.
// The owner supplies authoritative coordinates, outcomes and normalized phase.
import {Color3,Mesh,StandardMaterial,TransformNode,VertexData,Vector3} from "@babylonjs/core";
import designs from "./defense-cast.json" with {type:"json"};

function surface(scene,name,parts,material,parent){
 const data=new VertexData(),positions=[],indices=[],colors=[],normals=[];
 for(const [,hex,vertices,faces] of parts){
   const c=Color3.FromHexString("#"+hex),base=positions.length/3;
   for(let i=0;i<vertices.length;i+=3)colors.push(c.r,c.g,c.b,1);
   for(let i=0;i<faces.length;i+=3)indices.push(base+faces[i],base+faces[i+2],base+faces[i+1]);
   positions.push(...vertices);
 }
 VertexData.ComputeNormals(positions,indices,normals);
 Object.assign(data,{positions,indices,colors,normals});
 const mesh=new Mesh(name,scene);
 data.applyToMesh(mesh);mesh.material=material;mesh.parent=parent;mesh.isPickable=false;
 return mesh;
}

export function createDefenseCast(scene,parent,{reduced=false}={}){
 const material=new StandardMaterial("Defesa • esmalte",scene);
 material.specularColor.set(.11,.11,.11);
 material.maxSimultaneousLights=3;
 const pool=new Map();
 let active=null;
 function acquire(kind){
   if(pool.has(kind))return pool.get(kind);
   const root=new TransformNode(kind,scene);root.parent=parent;
   const source=designs[kind],parts=["core","-1","1"].map(label=>{
     const mesh=surface(scene,kind+label,source.filter(p=>p[0]===label),material,root);
     mesh.setPivotPoint(new Vector3(Number(label)||0,0,0).scale(kind==="armor"?.32:kind==="winged"?.10:0));
     return mesh;
   });
   const item={root,parts};pool.set(kind,item);return item;
 }
 function hide(){active?.root.setEnabled(false);active=null;}
 function draw({kind,position,yaw=0,phase,progress,seconds=0,visible=true,distance=0}){
   if(!visible||!Object.hasOwn(designs,kind)){hide();return;}
   const model=acquire(kind);
   if(active!==model){hide();active=model;model.root.setEnabled(true);}
   const {root,parts}=model;
   root.position.copyFrom(position);
   const t=Math.min(1,Math.max(0,progress??0)),rest=phase==="neutralized"?t:0;
   const pulse=reduced?0:Math.sin(t*Math.PI),hit=phase==="impact"?pulse:0;
   const speed={idle:2,approach:5,flight:8,telegraph:10,charge:12,stunned:1}[phase]??3;
   const wave=reduced||distance>14?0:Math.sin(seconds*speed)*(1-rest);
   root.position.y+=wave*(kind==="armor"?.018:.074);
   root.rotation.set((phase==="charge"?.49*pulse:0)-hit*.48+rest*1.36,yaw,phase==="stunned"?.42+.08*wave:hit*.28);
   root.scaling.set(1+.14*hit,1-.19*hit,1+.14*hit);
   for(const i of [1,2]){
     const side=i===1?-1:1;
     const flap=(kind==="winged"?.8:kind==="book"?.34:.18)*wave;
     parts[i].rotation.set(kind==="armor"?-.25+side*flap-pulse*.5:0,
       kind==="book"?-side*(.33+flap+1.12*rest):0,
       kind==="book"?0:side*(flap+(phase==="telegraph"?.62*pulse:0)-rest*.76));
   }
   return root;
 }
 return {draw,hide,dispose(){hide();for(const item of pool.values())item.root.dispose();pool.clear();material.dispose();}};
}
