// Year 1 C03.5: a copy of observed signs, not a new rune interpretation.
import {RESEARCH_RUNES,RESEARCH_ACTORS} from "./research-data.js";
const id="research-medallion",anchor=RESEARCH_ACTORS.find(a=>a.id===id);
const glyphs=RESEARCH_RUNES.filter(r=>["ael","lun"].includes(r.id));
const sequence=Object.freeze(glyphs.flatMap(r=>[r.id+":shape",...r.strokes.map((_,i)=>r.id+":stroke:"+i)]).concat("provenance"));
export const NOTEBOOK_STEPS=sequence;
export const NOTEBOOK_MISSION_ID="y1_ch03_notebook";
const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const near=(action)=>action.room==="court"&&action.actor===id&&Number.isFinite(action.position?.x)&&Number.isFinite(action.position?.z)&&Math.hypot(action.position.x-anchor.x,action.position.z-anchor.z)<=anchor.radius+.05;
export function notebookEligible(research,facts){
 return facts?.registered===true&&facts.clarusDone===true&&research?.authorized===true&&research.inspected===true&&
 Array.isArray(research.runes)&&["ael","lun"].every(r=>research.runes.includes(r));
}
export function validNotebook(record){
 return record===undefined||plain(record)&&Object.keys(record).length===2&&record.version===1&&Array.isArray(record.completed)&&
 record.completed.length>0&&record.completed.length<=sequence.length&&record.completed.every((step,i)=>step===sequence[i]);
}
export function notebookCoherent(record,research,facts){
 return validNotebook(record)&&(record===undefined||notebookEligible(research,facts));
}
export function notebookDone(record){return validNotebook(record)&&record?.completed.length===sequence.length;}
export function salvageNotebook(record,research,facts){return notebookCoherent(record,research,facts)&&record?{version:1,completed:[...record.completed]}:undefined;}
const copy=strokes=>strokes.map(s=>[...s]);
const omit=strokes=>copy(strokes).slice(0,-1);
const describe=([x1,y1,x2,y2])=>Math.abs(x2-x1)<.03?"vertical":Math.abs(y2-y1)<.03?"horizontal":(x2-x1)*(y2-y1)>0?"diagonal descendente":"diagonal ascendente";
const rotate=strokes=>strokes.map(([x1,y1,x2,y2])=>[-y1,x1,-y2,x2]);
const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const finite=p=>plain(p)&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Math.abs(p.x)<=.6&&Math.abs(p.y)<=.6;
function pointSegmentDistance(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy)));
 return distance(p,{x:a.x+t*dx,y:a.y+t*dy});
}
// Direction agnostic, reject wrong endpoints, off-path scribble, taps and
// discontinuous jumps. Coordinates are canonical glyph units, independent DPR.
export function traceMatches(stroke,points){
 if(!Array.isArray(points)||points.length<3||points.length>128||!points.every(finite))return false;
 const [x1,y1,x2,y2]=stroke,a={x:x1,y:y1},b={x:x2,y:y2};
 const first=points[0],last=points.at(-1);
 if(!((distance(first,a)<=.08&&distance(last,b)<=.08)||(distance(first,b)<=.08&&distance(last,a)<=.08)))return false;
 if(points.some(p=>pointSegmentDistance(p,a,b)>.065))return false;
 if(points.slice(1).some((p,i)=>distance(p,points[i])>.19))return false;
 const travel=points.slice(1).reduce((sum,p,i)=>sum+distance(p,points[i]),0);
 return travel>=distance(a,b)*.75&&travel<=distance(a,b)*1.8;
}
function exercise(index){
 const key=sequence[index];if(!key)return null;
 if(key==="provenance")return{kind:"provenance",prompt:"Onde e como devemos registrar estas cópias?",choices:[
 {id:"definitive",label:"Como prova definitiva da origem dos oito selos."},
 {id:"copy-observed",label:"Medalhão do Pátio; observadas com Lumen e Clarus, reproduções acadêmicas."},
 {id:"new-power",label:"Como feitiços novos que já posso conjurar."}]};
 const [runeId,kind,number]=key.split(":"),rune=glyphs.find(r=>r.id===runeId),strokes=copy(rune.strokes);
 if(kind==="shape"){
  const shapes=[{id:"missing",strokes:omit(strokes)},{id:"observed",strokes},{id:"turned",strokes:rotate(strokes)}];
  // Different deterministic order for each glyph; no future rune silhouettes.
  return{kind:"shape",rune:rune.name,prompt:"Compare com o sinal observado. Selecione o contorno de "+rune.name+".",glyph:strokes,choices:(runeId==="ael"?shapes:shapes.slice(2).concat(shapes.slice(0,2))).map((c,i)=>({...c,label:"Opção "+(i+1)+" · "+c.strokes.length+" traços ("+c.strokes.map(describe).join(", ")+")"}))};
 }
 const i=Number(number),target=strokes[i],alternatives=strokes.map((s,j)=>({id:"segment-"+j,label:"Segmento "+(j+1)+" · "+describe(s),strokes:[s]}));
 return{kind:"trace",rune:rune.name,prompt:"Copie o traço "+(i+1)+" de "+strokes.length+" de "+rune.name+". Desenhe sobre o traço em destaque ou selecione o segmento correspondente.",glyph:strokes,completedStrokes:i,target,choices:alternatives};
}
export function notebookView(record){
 const n=validNotebook(record)?record?.completed.length??0:0;
 return {completed:n,total:sequence.length,done:n===sequence.length,exercise:exercise(n)};
}
export function notebookAction(record,research,facts,action){
 const unhandled={handled:false,changed:false,record};
 if(!action||!near(action)||!notebookEligible(research,facts)||!notebookCoherent(record,research,facts))return unhandled;
 const v=notebookView(record),reply=(message,extra={})=>({handled:true,changed:false,record,message,...extra});
 if(v.done)return reply("A cópia de Ael e Lun já consta do caderno. Nenhuma recompensa adicional.");
 const e=v.exercise;
 if(action.type==="interact")return reply(v.completed?"Retome sua cópia acadêmica.":"Protagonista • Vou copiar apenas os traços que observei no medalhão, sem tentar traduzi-los.",{exercise:e,progress:v.completed,total:v.total});
 let correct=false;
 if(e.kind==="shape"&&action.type==="choose")correct=action.choice==="observed";
 else if(e.kind==="trace"&&action.type==="choose")correct=action.choice==="segment-"+e.completedStrokes;
 else if(e.kind==="trace"&&action.type==="trace")correct=traceMatches(e.target,action.points);
 else if(e.kind==="provenance"&&action.type==="choose")correct=action.choice==="copy-observed";
 else return unhandled;
 if(!correct)return reply("Ainda não. Compare o contorno e tente novamente, sem perder o que já copiou.",{exercise:e,progress:v.completed,total:v.total});
 const next={version:1,completed:sequence.slice(0,v.completed+1)},upcoming=notebookView(next);
 if(upcoming.done)return {...reply("Cópia registrada, não tradução definitiva. Ael e Lun foram reproduzidos conforme a observação no Medalhão do Pátio."),changed:true,completed:true,record:next};
 return {...reply("Traço conferido. Continue a cópia.",{exercise:upcoming.exercise,progress:upcoming.completed,total:upcoming.total}),changed:true,record:next};
}
export function notebookEvidence(record){
 return notebookDone(record)?{title:"Cópia acadêmica de Ael e Lun",place:"Medalhão do Pátio",detail:"Contornos observados com Lumen e Clarus, selecionados e copiados traço a traço. Reprodução acadêmica; não é tradução definitiva nem concede poder.",glyphs:glyphs.map(r=>({name:r.name,strokes:copy(r.strokes)}))}:null;
}
