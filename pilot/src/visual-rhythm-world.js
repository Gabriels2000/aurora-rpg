import {tileResponse} from "./visual-rhythm-response.js";
import {Mesh,VertexData,StandardMaterial,DynamicTexture,Color3} from "@babylonjs/core";
import {visualRhythmLayout,visualRhythmView,RHYTHM_SYMBOLS,rhythmColor} from "./visual-rhythm-practice.js";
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
 const vd=new VertexData();vd.positions=positions;vd.indices=indices;vd.uvs=uvs;vd.normals=normals;vd.applyToMesh(mesh,true);
 const tiles=tileResponse(scene,mesh,layout,positions);
 const texture=typeof document!=="undefined"?new DynamicTexture("silent-visual-rhythm-local",{width:1024,height:512},scene,false):null,ctx=texture?.getContext();
 const mat=new StandardMaterial("silent-panel-shared-material",scene);mat.diffuseColor=Color3.White();mat.specularColor=Color3.Black();mat.emissiveColor=new Color3(.20,.20,.19);if(texture)mat.diffuseTexture=texture;mesh.material=mat;
 let progress=null,key="",exam=null;
 function glyph(symbol,x,y,size,bright=true,tint=null){
  ctx.save();ctx.translate(x,y);ctx.lineWidth=Math.max(4,size*.095);ctx.strokeStyle=tint??(bright?"#e9ce83":"#82939e");ctx.fillStyle=tint??(bright?"#e9ce83":"#82939e");
  const ring=(cx,r)=>{ctx.beginPath();ctx.arc(cx,0,r,0,2*Math.PI);ctx.stroke();};
  if(symbol==="circle"){ring(0,size*.31);if(bright){ctx.globalAlpha=.27;ctx.fill();}}
  else if(symbol==="double"){ring(-size*.19,size*.19);ring(size*.19,size*.19);ctx.beginPath();ctx.moveTo(-size*.07,0);ctx.lineTo(size*.07,0);ctx.stroke();}
  else if(symbol==="pause"){ctx.beginPath();ctx.moveTo(-size*.29,0);ctx.lineTo(size*.29,0);ctx.stroke();}
  else if(symbol==="diamond"){ctx.beginPath();ctx.moveTo(0,-size*.33);ctx.lineTo(size*.33,0);ctx.lineTo(0,size*.33);ctx.lineTo(-size*.33,0);ctx.closePath();ctx.stroke();}
  ctx.restore();
 }
 let last=null;
 function refresh(p){
  progress=p;const lesson=visualRhythmView(p),v=exam?.state==="practice"?{...lesson,index:20,examMode:true,id:"exam-"+exam.number,step:exam.filled,ready:true,done:false,patternIndex:exam.number-1,pattern:Array(exam.length).fill(null),task:exam.task,record:exam.record,filled:exam.filled,mistakes:exam.mistakes,phase:exam.phase}:lesson;
  const next=[v.id,v.index,v.step,v.ready,v.mistakes,v.phase].join(":");if(next===key)return;key=next;if(!ctx)return;
  const miss=last?.id===v.id&&v.mistakes>last.mistakes&&v.step===last.step;
  last=v;
  const accent=v.done?"#9be7ce":miss?"#ffac83":"#ebcc85";
  const ground=ctx.createLinearGradient(0,0,1024,345);
  ground.addColorStop(0,"#101e2b");
  ground.addColorStop(.46,v.done?"#195848":"#2d4653");
  ground.addColorStop(1,"#101e2b");
  ctx.fillStyle=ground;ctx.fillRect(0,0,1024,512);ctx.strokeStyle="#ae8954";ctx.lineWidth=6;ctx.strokeRect(6,5,1012,335);
  ctx.fillStyle="#f3dfab";ctx.font="bold 27px sans-serif";ctx.fillText(v.task.mode==="copy"?"BELLAMY · PADRÕES VISUAIS":v.task.clue.toUpperCase(),34,43);
  ctx.font="bold 22px sans-serif";ctx.fillText((v.examMode?"PROVA ":"MODELO ")+(v.patternIndex+1)+(v.examMode?"/3":"/2"),35,103);ctx.fillText("REGISTRO",35,240);
  ctx.save();
  ctx.textAlign="right";ctx.fillStyle=accent;
  ctx.fillText(v.done?"DOIS REGISTROS SELADOS":miss?"REVER CASA "+(v.filled+1):v.phase==="verify"?"CONFERIR NO PAINEL":v.filled+" / "+v.pattern.length,972,42);
  ctx.strokeStyle=accent;ctx.lineWidth=2;
  ctx.strokeRect(16,15,992,315);
  for(const x of [16,1008])for(const y of [15,330]){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillRect(-7,-7,14,14);ctx.restore();
  }
  ctx.restore();
  const n=v.pattern.length,cell=Math.min(177,Math.floor(760/n));
  for(let i=0;i<n;i++){
   const cx=257+cell*(i+.5);
   for(const yy of [126,271]){ctx.fillStyle="#182b37";ctx.fillRect(cx-cell*.4,yy-53,cell*.80,106);ctx.strokeStyle="#7d836f";ctx.lineWidth=3;ctx.strokeRect(cx-cell*.4,yy-53,cell*.80,106);}
   ctx.save();
   const active=i===v.filled&&v.phase==="select";
   ctx.fillStyle=active?accent:"#98aab3";
   ctx.textAlign="center";ctx.font="bold 18px sans-serif";
   ctx.fillText(String(i+1),cx,205);
   if(active||v.done){
     ctx.strokeStyle=accent;ctx.lineWidth=5;
     ctx.strokeRect(cx-cell*.4,218,cell*.8,106);
     ctx.fillRect(cx-3,177,6,10);
   }
   ctx.restore();
   const source=v.task.source[i];
   if(source&&(![2,4].includes(v.index)||source!=="pause"))glyph(source,cx,126,v.index<8?92:Math.min(78,cell*.66),true,v.task.mode==="color"?rhythmColor(source):null);
   if(v.task.labels?.[i]){ctx.fillStyle="#f3dfab";ctx.font="bold 21px sans-serif";ctx.textAlign="center";ctx.fillText(String(v.task.labels[i]),cx,85);ctx.textAlign="start";}
   if(["sync","precision"].includes(v.task.mode)&&i===v.filled&&v.phase==="select"){ctx.strokeStyle=accent;ctx.lineWidth=6;ctx.strokeRect(cx-cell*.4,73,cell*.8,106);}
   if(!source){ctx.strokeStyle="#789392";ctx.setLineDash([9,7]);ctx.strokeRect(cx-25,102,50,48);ctx.setLineDash([]);}
   if(i<v.record.length){if([2,4].includes(v.index)&&v.record[i]==="pause"){ctx.strokeStyle="#e9ce83";ctx.lineWidth=4;ctx.strokeRect(cx-cell*.40,271-53,cell*.80,106);}else glyph(v.record[i],cx,271,v.index<8?92:Math.min(78,cell*.66),true,v.task.mode==="color"?rhythmColor(v.record[i]):null);}
   else{ctx.strokeStyle=i===v.filled&&v.phase==="select"?"#eac473":"#506571";ctx.lineWidth=3;ctx.strokeRect(cx-17,271-17,34,34);}
  }
  for(const [i,s] of [...RHYTHM_SYMBOLS].reverse().entries()){
   const x=i*256;const brass=ctx.createLinearGradient(0,358,0,505);
   brass.addColorStop(0,"#765932");brass.addColorStop(.12,"#344b55");brass.addColorStop(.86,"#172935");brass.addColorStop(1,"#966e43");
   ctx.fillStyle=brass;ctx.fillRect(x+7,358,242,147);ctx.strokeStyle="#b89758";ctx.lineWidth=5;ctx.strokeRect(x+13,365,230,133);glyph(s,x+128,418,105,true,v.task.mode==="color"?rhythmColor(s):null);
   ctx.fillStyle="#f4e1b8";ctx.font="bold 20px sans-serif";ctx.textAlign="center";ctx.fillText(({circle:"CÍRCULO",double:"DUPLO",pause:"PAUSA",diamond:"LOSANGO"})[s],x+128,486);ctx.textAlign="start";
  }
  // Original enamel work. Engrave the existing atlas only on a state change.
  ctx.save();
  for(let i=0;i<4;i++){
   const x=i*256;
   ctx.strokeStyle="#dbb771";ctx.lineWidth=2;
   for(const side of [-1,1]){
    ctx.save();ctx.translate(x+128+side*105,376);ctx.scale(-side,1);
    ctx.beginPath();ctx.moveTo(0,30);ctx.lineTo(0,0);ctx.lineTo(30,0);
    ctx.lineTo(12,14);ctx.closePath();ctx.stroke();
    ctx.fillStyle="#f0d393";ctx.fillRect(4,4,5,5);
    ctx.fillStyle=["#95d5bd","#dfb1ce","#a0cae4","#eabb8e"][i];
    for(let n=0;n<=i;n++)ctx.fillRect(4,58+n*8,12,3);
    ctx.restore();
   }
  }
  ctx.restore();
  texture.update(false);
 }
 return {layout,actors:layout.actors,refresh,respond:tiles.play,refreshExam(v){exam=v;refresh(progress);},status(){return {practice:visualRhythmView(progress),exam,actors:layout.actors,atlas:{width:1024,height:512}};},dispose(){tiles.stop();mesh.dispose();mat.dispose(false,false);texture?.dispose();}};
}
