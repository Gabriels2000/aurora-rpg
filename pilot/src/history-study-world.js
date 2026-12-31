import {historyS2ExamView} from "./year1-history-s2-exam.js";
import {historyExamView} from "./year1-history-exam.js";
import {Mesh,VertexData,StandardMaterial,DynamicTexture,Color3} from "@babylonjs/core";
import {historyStudyLayout,historyStudyView,HISTORY_STUDY} from "./history-study.js";
// Four accessible pages in one batch and one local atlas. Real text is drawn
// from the exact same source evidence that the interaction engine exposes.
export function mountHistoryStudy(scene,parent,plan){
 const layout=historyStudyLayout(plan);if(!layout)return null;
 const mesh=new Mesh("history-study-folio-atlas",scene);mesh.parent=parent;
 const positions=[],indices=[],uvs=[],normals=[];
 for(const [i,f] of layout.desks.entries()){
  const u=(i%2)*.5,v=Math.floor(i/2)*.5,o=i*4;
  // Reserve the right-hand side of desk D for the later canonical
  // catalog index (its existing prop is at x + 0.60).
  const x=f.x+(i===3?-.30:0),z=f.z,y=f.h+.052,w=i===3?.40:.55,d=.47;
  positions.push(x-w,y,z-d,x+w,y,z-d,x+w,y,z+d,x-w,y,z+d);
  // Read from the south-side interaction point, looking toward -Z.
  // In Babylon LH that view has +X at screen left. Map the atlas
  // deliberately to that physical reading direction, avoiding mirror text.
  uvs.push(u+.493,v+.007,u+.007,v+.007,u+.007,v+.493,u+.493,v+.493);
  // Babylon left-handed front-face winding, matching CreateGround.
  indices.push(o,o+1,o+2,o,o+2,o+3);for(let j=0;j<4;j++)normals.push(0,1,0);
 }
 const vd=new VertexData();vd.positions=positions;vd.indices=indices;vd.uvs=uvs;vd.normals=normals;vd.applyToMesh(mesh);
 const texture=typeof document!=="undefined"?new DynamicTexture("history-study-local-text",{width:1024,height:1024},scene,false):null,ctx=texture?.getContext();
 const mat=new StandardMaterial("history-study-folios",scene);mat.diffuseColor=new Color3(.85,.78,.61);mat.specularColor=Color3.Black();mat.emissiveColor=new Color3(.13,.12,.1);if(texture)mat.diffuseTexture=texture;mesh.material=mat;
 let index=-1,progress=null,examRecord,examFacts,examS2Record,displayKey="";
 const wrap=(text,maxWidth)=>{const lines=[];let line="";for(const word of text.split(" ")){const next=line?line+" "+word:word;if(ctx.measureText(next).width>maxWidth&&line){lines.push(line);line=word;}else line=next;}if(line)lines.push(line);return lines;};
 function currentExam(){const first=historyExamView(examRecord,examFacts),second=historyS2ExamView(examS2Record,{...examFacts,semesterHistoryExam:examRecord});return first.state==="practice"?{...first,semester:1,attempt:examRecord.attempt}:second.state==="practice"?{...second,semester:2,attempt:examS2Record.attempt}:first;}
 function refresh(p){
  progress=p;index=historyStudyView(p).index;const view=currentExam(),exam=view.state==="practice";
  const key=exam?"exam:"+(view.semester===2?"s2:":"")+view.dossier.id+":"+view.attempt:"lesson:"+index;
  if(key===displayKey)return;displayKey=key;if(!ctx)return;
  const exercise=exam?view.dossier:HISTORY_STUDY[index];
  for(let i=0;i<4;i++){
   const ox=i%2*512,oy=Math.floor(i/2)*512,card=exercise.cards[i]??(exam?{title:"Parecer · dossiê "+view.number+"/3",lines:["Consulte as fontes A, B e C antes de registrar uma conclusão.","O resultado será entregue apenas pelo professor."]}:{title:"Ficha de comparação",lines:["Leia as três fontes antes de comparar.","Verifique autoria, procedência e contexto.","Registre os limites da evidência."]});
   ctx.save();ctx.translate(ox,oy);ctx.fillStyle="#d8c8a2";ctx.fillRect(0,0,512,512);ctx.fillStyle="#e9dfc2";ctx.fillRect(12,12,488,488);ctx.strokeStyle="#795b39";ctx.lineWidth=4;ctx.strokeRect(23,23,466,466);
   ctx.fillStyle="#474033";ctx.font="bold 24px sans-serif";ctx.fillText((exam?"PROVA SEMESTRAL  ":"FONTE DIDÁTICA  ")+["A","B","C","D"][i],44,58);ctx.fillStyle="#8b603d";ctx.fillRect(44,72,424,4);
   ctx.fillStyle="#293841";ctx.font="bold 30px sans-serif";let y=119;for(const line of wrap(card.title,420)){ctx.fillText(line,44,y);y+=34;}
   y+=18;ctx.font="26px sans-serif";for(const text of card.lines){for(const line of wrap(text,420)){ctx.fillText(line,44,y);y+=31;}y+=12;}
   ctx.fillStyle="#795b39";ctx.font="19px sans-serif";ctx.fillText("Material de formação · Everhart",44,464);ctx.restore();
  }
  texture.update(false);
 }
 return {layout,actors:layout.actors,refresh,refreshExam(r,f,s2){examRecord=r;examFacts=f;examS2Record=s2;refresh(progress);},status(){return {index,displayKey,practice:historyStudyView(progress),exam:currentExam(),actors:layout.actors,atlas:1024};},dispose(){mesh.dispose();mat.dispose(false,false);texture?.dispose();}};
}
