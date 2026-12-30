// Original catalog tabs on actual furniture. One merged mesh per copy or index,
// no new collider, light or shader. The folio opens outward when examined.
import {Mesh,MeshBuilder,StandardMaterial,TransformNode,Color3,VertexBuffer} from "@babylonjs/core";
export function mountArchiveWorld(scene,parent,actors){
 if(!actors.length)return null;
 const root=new TransformNode("Biblioteca · índice e cópias de consulta",scene);root.parent=parent;
 const mat=new StandardMaterial("Cópias de consulta · couro e papel",scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.08,.07,.05);
 const entries=actors.map(a=>{
  const parts=[],box=(x,y,z,w,h,d,hex)=>{const m=MeshBuilder.CreateBox("Papel e couro",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);const c=Color3.FromHexString(hex),v=[];for(let i=0;i<m.getTotalVertices();i++)v.push(c.r,c.g,c.b,1);m.setVerticesData(VertexBuffer.ColorKind,v);parts.push(m);};
  const f=a.prop,index=a.kind==="archive-index";
  if(index){box(0,.03,0,.82,.055,.57,"#245451");box(0,.071,0,.77,.035,.53,"#eadcb6");box(0,.093,0,.028,.012,.5,"#ad8553");for(const s of [-1,1])for(let i=0;i<4;i++)box(s*.20,.095,-.15+i*.087,.26,.01,.015,"#7c7159");}
  else{box(0,0,0,.38,.45,.12,a.copy.color);box(0,0,.075,.34,.41,.038,"#e4d1a2");box(0,.14,.10,.30,.07,.022,a.copy.color);const n=Number(a.copy.code.slice(-1));for(let i=0;i<n;i++)box((i-(n-1)/2)*.065,0,.104,.026,.16,.018,"#886237");box(0,-.15,.104,.25,.035,.02,a.copy.color);}
  const m=Mesh.MergeMeshes(parts,true,true);m.name="Cota física · "+a.id;m.material=mat;m.parent=root;m.isPickable=false;
  if(index)m.position.set(f.x+f.w*.24,f.h+.005,f.z);else m.position.set(f.x,.09+(f.h-.22)/3+.04+.225,f.z+f.d*.36);
  return {a,m,z:m.position.z,started:0};
 });
 const inspect=(id,now)=>{const e=entries.find(e=>e.a.id===id);if(e){e.started=now||1;}};
 function update(pos,now){for(const e of entries){const near=Math.hypot(e.a.x-pos.x,e.a.z-pos.z)<16;if(e.m.isEnabled()!==near)e.m.setEnabled(near);if(e.started){const t=Math.min(1,(now-e.started)/700);if(e.a.kind==="archive-copy")e.m.position.z=e.z+Math.sin(Math.PI*t)*.19;if(t>=1)e.started=0;}}}
 return {actors,root,inspect,update,snapshot:()=>entries.map(e=>({id:e.a.id,z:e.m.position.z,rest:e.z,active:e.m.isEnabled()})),dispose(){root.dispose(false,false);mat.dispose();}};
}
