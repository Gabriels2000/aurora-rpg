import {Mesh,VertexData,StandardMaterial,DynamicTexture,Color3} from "@babylonjs/core";
import {visualRhythmLayout,visualRhythmView,RHYTHM_SYMBOLS} from "./visual-rhythm-practice.js";
// One local atlas, five physical surfaces, never an audio engine. The upper
// model and the lower registry redraw only when validated progress changes.
export function mountVisualRhythm(scene,parent,plan){
 const layout=visualRhythmLayout(plan);if(!layout)return null;
 const mesh=new Mesh("silent-visual-rhythm-panel-and-tiles",scene);mesh.parent=parent;
 const positions=[],indices=[],uvs=[],normals=[];
 const quad=(x,y,z,w,d,u0,u1,v0,v1)=>{
  const o=positions.length/3;positions.push(x-w/2,y,z-d/2,x+w/2,y,z-d/2,x+w/2,y,z+d/2,x-w/2,y,z+d/2);
  // South reading side faces -Z; +X appears at screen left in Babylon LH.
  uvs.push(u1,v0,u0,v0,u0,v1,u1,v1);indices.push(o,o+1,o+2,o,o+2,o+3);for(let j=0;j<4;j++)normals.push(0,1,0);
 };
 const desk=layout.desk;quad(desk.x,desk.h+.082,desk.z-.19,2.23,.84,.005,.995,.008,.67);
 for(const [i,t] of layout.tokens.entries()){
  // The atlas follows the physical reading side: +X to the left.
  const tile=3-i;quad(t.x,desk.h+.130,t.z,.46,.36,tile*.25+.008,(tile+1)*.25-.008,.70,.988);
 }
 const vd=new VertexData();vd.positions=positions;vd.indices=indices;vd.uvs=uvs;vd.normals=normals;vd.applyToMesh(mesh);
 const texture=typeof document!=="undefined"?new DynamicTexture("silent-visual-rhythm-local",{width:1024,height:512},scene,false):null,ctx=texture?.getContext();
 const mat=new StandardMaterial("silent-panel-shared-material",scene);mat.diffuseColor=Color3.White();mat.specularColor=Color3.Black();mat.emissiveColor=new Color3(.20,.20,.19);if(texture)mat.diffuseTexture=texture;mesh.material=mat;
 let progress=null,key="";
 function glyph(symbol,x,y,size,bright=true){
  ctx.save();ctx.translate(x,y);ctx.lineWidth=Math.max(4,size*.095);ctx.strokeStyle=bright?"#e9ce83":"#82939e";ctx.fillStyle=bright?"#e9ce83":"#82939e";
  const ring=(cx,r)=>{ctx.beginPath();ctx.arc(cx,0,r,0,2*Math.PI);ctx.stroke();};
  if(symbol==="circle"){ring(0,size*.31);if(bright){ctx.globalAlpha=.27;ctx.fill();}}
  else if(symbol==="double"){ring(-size*.19,size*.19);ring(size*.19,size*.19);ctx.beginPath();ctx.moveTo(-size*.07,0);ctx.lineTo(size*.07,0);ctx.stroke();}
  else if(symbol==="pause"){ctx.beginPath();ctx.moveTo(-size*.29,0);ctx.lineTo(size*.29,0);ctx.stroke();}
  else if(symbol==="diamond"){ctx.beginPath();ctx.moveTo(0,-size*.33);ctx.lineTo(size*.33,0);ctx.lineTo(0,size*.33);ctx.lineTo(-size*.33,0);ctx.closePath();ctx.stroke();}
  ctx.restore();
 }
 function refresh(p){
  progress=p;const v=visualRhythmView(p),next=[v.index,v.step,v.ready].join(":");if(next===key)return;key=next;if(!ctx)return;
  ctx.fillStyle="#25394a";ctx.fillRect(0,0,1024,512);ctx.strokeStyle="#ae8954";ctx.lineWidth=6;ctx.strokeRect(6,5,1012,335);
  ctx.fillStyle="#f3dfab";ctx.font="bold 27px sans-serif";ctx.fillText("BELLAMY · PADRÕES VISUAIS",34,43);
  ctx.font="bold 22px sans-serif";ctx.fillText("MODELO "+(v.patternIndex+1)+"/2",35,103);ctx.fillText("REGISTRO",35,240);
  const n=v.pattern.length,cell=Math.min(177,Math.floor(760/n));
  for(let i=0;i<n;i++){
   const cx=257+cell*(i+.5);
   for(const yy of [126,271]){ctx.fillStyle="#182b37";ctx.fillRect(cx-cell*.4,yy-53,cell*.80,106);ctx.strokeStyle="#7d836f";ctx.lineWidth=3;ctx.strokeRect(cx-cell*.4,yy-53,cell*.80,106);}
   if(![2,4].includes(v.index)||v.pattern[i]!=="pause")glyph(v.pattern[i],cx,126,92);
   if(i<v.record.length){if([2,4].includes(v.index)&&v.record[i]==="pause"){ctx.strokeStyle="#e9ce83";ctx.lineWidth=4;ctx.strokeRect(cx-cell*.40,271-53,cell*.80,106);}else glyph(v.record[i],cx,271,92);}
   else{ctx.strokeStyle=i===v.filled&&v.phase==="select"?"#eac473":"#506571";ctx.lineWidth=3;ctx.strokeRect(cx-17,271-17,34,34);}
  }
  for(const [i,s] of [...RHYTHM_SYMBOLS].reverse().entries()){
   const x=i*256;ctx.fillStyle="#344b55";ctx.fillRect(x+7,358,242,147);ctx.strokeStyle="#b89758";ctx.lineWidth=5;ctx.strokeRect(x+13,365,230,133);glyph(s,x+128,418,105);
   ctx.fillStyle="#f4e1b8";ctx.font="bold 20px sans-serif";ctx.textAlign="center";ctx.fillText(({circle:"CÍRCULO",double:"DUPLO",pause:"PAUSA",diamond:"LOSANGO"})[s],x+128,486);ctx.textAlign="start";
  }
  texture.update(false);
 }
 return {layout,actors:layout.actors,refresh,status(){return {practice:visualRhythmView(progress),actors:layout.actors,atlas:{width:1024,height:512}};},dispose(){mesh.dispose();mat.dispose(false,false);texture?.dispose();}};
}
