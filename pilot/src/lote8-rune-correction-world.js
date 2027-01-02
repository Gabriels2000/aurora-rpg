// Separate small vertical slates clipped to the clear front edge of two
// existing engraving tables. The correctly drawn strokes appear one by one;
// no mutable changes to the canonical inscription, no extra illumination.
import {Mesh,MeshBuilder,StandardMaterial,TransformNode,Color3,VertexBuffer} from "@babylonjs/core";
import {CORRECTION_STROKES} from "./lote8-year1-mission-rune-correction.js";
export function mountRuneCorrection(scene,parent,layout){
 if(!layout)return null;
 const root=new TransformNode("Ateliê · correção de Vor",scene);root.parent=parent;
 const mat=new StandardMaterial("Lousas rúnicas · madeira, pedra e giz",scene);mat.diffuseColor=Color3.White();mat.specularColor=new Color3(.09,.08,.05);
 const parts=[];
 const box=(x,y,z,w,h,d,hex,rz=0)=>{const m=MeshBuilder.CreateBox("Lousa de treino",{width:w,height:h,depth:d},scene);m.position.set(x,y,z);m.rotation.z=rz;const c=Color3.FromHexString(hex),v=[];for(let i=0;i<m.getTotalVertices();i++)v.push(c.r,c.g,c.b,1);m.setVerticesData(VertexBuffer.ColorKind,v);parts.push(m);};
 const merge=name=>{const m=Mesh.MergeMeshes(parts.splice(0),true,true);m.name=name;m.parent=root;m.material=mat;m.isPickable=false;return m;};
 const frame=(f,rear=false)=>({x:f.x,y:f.h+.45,z:f.z+(rear?-1:1)*(f.d/2-.095)});
 function board(f,color,rear=false){const {x,y,z}=frame(f,rear),dir=rear?-1:1;box(x,y,z,.91,.77,.10,"#b38c46");box(x,y,z+dir*.057,.82,.68,.027,"#1d4949");box(x,y-.405,z,.7,.055,.17,"#705238");box(x,y+.32,z+dir*.075,.56,.032,.012,color);}
 function line(f,s,color,rear=false){
  const {x,y,z}=frame(f,rear),[ax,ay,bx,by]=s,dx=(bx-ax)*.88,dy=-(by-ay)*.88;
  box(x+(ax+bx)*.44,y-(ay+by)*.44,z+(rear?-1:1)*.077,Math.hypot(dx,dy),.032,.018,color,Math.atan2(dy,dx));
 }
 board(layout.example,"#bb7464");for(const s of CORRECTION_STROKES.slice(0,2))line(layout.example,s,"#dfcf96");
 {const {x,y,z}=frame(layout.example,true);box(x,y,z,.78,.59,.07,"#997946");box(x,y,z-.042,.69,.51,.022,"#e8d6a6");box(x,y+.19,z-.06,.5,.05,.012,"#92754c");for(let i=0;i<4;i++)box(x,y+.105-i*.074,z-.060,.49-(i===3?.12:0),.018,.012,"#746344");}
 merge("Vor incompleto · exemplo e nota da aula");
 board(layout.practice,"#78b9a6");board(layout.practice,"#78b9a6",true);for(const s of CORRECTION_STROKES)line(layout.practice,s,"#eddfa1",true);merge("Vor · lousa de correção e gabarito");
 const strokes=CORRECTION_STROKES.map((s,i)=>{line(layout.practice,s,"#f3dc9a");const m=merge("Vor corrigido · traço "+(i+1));m.setEnabled(false);return m;});
 // Three small folio models sit on the existing tabletop, outside the
 // walking footprint; only earned/available pages are visible.
 const folio=(f,offset,side,bound=false)=>{
  const x=f.x+offset,y=f.h+.055,z=f.z+side*f.d*.26;
  if(bound){box(x,y,z,.49,.075,.36,"#6c4930");box(x,y+.047,z,.44,.035,.31,"#d8c18e");box(x,y+.072,z,.49,.025,.36,"#244c48");box(x-.18,y+.087,z,.04,.009,.34,"#c8a45f");}
  else{box(x,y,z,.42,.023,.31,"#e5d1a3");for(let i=0;i<4;i++)box(x,y+.015,z-.105+i*.057,.28-(i===3?.07:0),.008,.012,"#8f7246");}
  return merge(bound?"Guia de Vor encadernado":"Folha de Vor disponível");
 };
 const folios=[folio(layout.example,.49,-1),folio(layout.practice,-.48,1),folio(layout.practice,.49,-1,true)];
 let count=0,guide=0;function refresh(r){count=r?.traces?.length??0;guide=r?.guide?.length??0;for(let i=0;i<strokes.length;i++)strokes[i].setEnabled(i<count);folios[0].setEnabled(!!r?.verification&&guide===0);folios[1].setEnabled(!!r?.verification&&guide===1);folios[2].setEnabled(guide===3);}
 refresh(undefined);
 return {actors:layout.actors,layout,root,refresh,status:()=>({count,guide,visibleFolios:folios.map(m=>m.isEnabled()),visibleStrokes:strokes.filter(m=>m.isEnabled()).length,meshes:root.getChildMeshes().length}),dispose(){root.dispose(false,false);mat.dispose();}};
}
