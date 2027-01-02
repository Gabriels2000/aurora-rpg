// C07.4: correction on a practice slate, after feedback from the actual
// scheduled teacher. Real Vor inscription and academic mastery never change.
import {RESEARCH_RUNES} from "./research-data.js";
import {runicReviewCoherent} from "./runic-review.js";
import {schoolClock,scheduledTeachingSite} from "./school-population.js";
import {Y1_ELECTIVES_INTRO} from "./lessons-year1-electives.js";
import {traceMatches} from "./lote8-year1-mission-notebook.js";
export const CORRECTION_MISSION="y1_ch07_correct",CORRECTION_SECTOR="academic-floor-7",CORRECTION_ROOM="atelie_de_runas_e_artes",CORRECTION_TEACHER="faculty-elias-runehart",CORRECTION_TEACHER_ACTOR="school-citizen-"+CORRECTION_TEACHER;
export const CORRECTION_STROKES=Object.freeze(RESEARCH_RUNES.find(r=>r.id==="vor").strokes.map(s=>Object.freeze([...s])));
const plain=x=>x&&typeof x==="object"&&!Array.isArray(x);
const stampOk=q=>plain(q)&&Object.keys(q).length===2&&Number.isSafeInteger(q.day)&&q.day>=2&&Number.isInteger(q.block)&&q.block>=0&&q.block<=12&&schoolClock({actionDay:q.day,actionBlockIndex:q.block}).subject==="Caligrafia Rúnica";
const canonicalVor=Y1_ELECTIVES_INTRO.find(l=>l.id==="y1_caligrafia_runica_03");
export const CORRECTION_FEEDBACK_TEXT=canonicalVor.stages.find(s=>s.phase==="Correção e feedback").text;
const receiptOk=q=>plain(q)&&(q.kind==="reference"&&Object.keys(q).length===1||q.kind==="teacher"&&Object.keys(q).length===2&&stampOk(q.at));
const notAfter=(a,b)=>a.day<b.day||a.day===b.day&&a.block<=b.block;
export function correctionEligible(p,f){
 return f?.registered===true&&f.accessEvents?.includes("library-guidance")===true&&f.runicDone===true&&f.runicMeaningDone===true&&f.runicProtectionDone===true&&p?.runicReview?.verified===true&&runicReviewCoherent(p.runicReview,p.historyInvestigation,p.research,f);
}
const GUIDE_SEQUENCE=Object.freeze(["source","copy","bound"]);
export const guideCount=r=>r?.guide?.length??0;
export const guideDone=r=>correctionDone(r)&&guideCount(r)===3;
export const guideNote=r=>guideDone(r)?{title:"O guia rúnico · Vor",place:"Ateliê de Runas e Artes",detail:"Folio de referência da aula, reprodução conferida de Vor e registro reunidos fisicamente. Vor significa proteção; uma representação acadêmica não é uma proteção ativa."}:null;
export function validCorrection(r){
 if(r===undefined)return true;
 if(!plain(r)||(Object.keys(r).length!==5&&Object.keys(r).length!==6)||Object.keys(r).some(k=>!["version","observed","feedback","traces","verification","guide"].includes(k))||r.version!==1||r.observed!==true||!(r.feedback===null||receiptOk(r.feedback))||!Array.isArray(r.traces)||r.traces.length>3||!r.traces.every((points,i)=>traceMatches(CORRECTION_STROKES[i],points)&&points.every(q=>Object.keys(q).length===2))||(!r.feedback&&r.traces.length!==0)||!(r.verification===null||receiptOk(r.verification)))return false;
 if(r.guide!==undefined&&(!r.verification||!Array.isArray(r.guide)||r.guide.length<1||r.guide.length>3||!r.guide.every((v,i)=>v===GUIDE_SEQUENCE[i])))return false;
 return r.verification===null||r.feedback!==null&&r.traces.length===3&&(!(r.feedback.kind==="teacher"&&r.verification.kind==="teacher")||notAfter(r.feedback.at,r.verification.at));
}
export function correctionCoherent(r,p,f){
 if(!validCorrection(r))return false;
 if(r===undefined)return true;
 const now={day:f.actionDay,block:f.actionBlockIndex};
 return correctionEligible(p,f)&&[r.feedback,r.verification].every(q=>q?.kind!=="teacher"||p.contacts?.met?.includes(CORRECTION_TEACHER)===true&&notAfter(q.at,now));
}
const cloneReceipt=q=>q?{...q,...(q.at?{at:{...q.at}}:{})}:null;
export const salvageCorrection=(r,p,f)=>r&&correctionCoherent(r,p,f)?{...r,feedback:cloneReceipt(r.feedback),verification:cloneReceipt(r.verification),traces:r.traces.map(t=>t.map(q=>({x:q.x,y:q.y}))),...(r.guide?{guide:[...r.guide]}:{})}:undefined;
export const correctionDone=r=>validCorrection(r)&&!!r?.verification;
export const correctionNote=r=>correctionDone(r)?{title:"O traçado corrigido · Vor",place:"Ateliê de Runas e Artes",detail:(r.feedback.kind==="teacher"?"Elias Runehart explicou pessoalmente a ausência da base.":"Foi consultada a nota de feedback da aula de Vor já concluída.")+" As duas hastes e a base foram reproduzidas a mão livre e "+(r.verification.kind==="teacher"?"conferidas pelo professor.":"comparadas com o gabarito didático.")+" O símbolo significa proteção; sua cópia não ativa uma inscrição."}:null;
export function correctionLayout(plan,blocked){
 if(plan?.id!==CORRECTION_SECTOR||!plan.accessible)return null;
 const room=plan.rooms.find(r=>r.id===CORRECTION_ROOM&&!r.locked);if(!room)return null;
 const desks=plan.props.filter(d=>d.kind==="rune"&&d.x>room.minX&&d.x<room.maxX&&d.z>room.minZ&&d.z<room.maxZ).sort((a,b)=>b.x-a.x||b.z-a.z);if(desks.length<2)return null;
 // Two separate existing benches on the east side of the teacher's room,
 // away from Lucien's rhythm station and the classroom info anchor.
 const example=desks[0],practice=desks[1];
 const actors=[{id:"rune-correction-example",label:"Lousa de Vor incompleta",kind:"rune-correction",x:example.x,z:example.z+example.d/2+.73,radius:1.0,approach:true},{id:"rune-correction-feedback",label:"Nota de feedback da aula",kind:"rune-correction",x:example.x,z:example.z-example.d/2-.73,radius:1.0,approach:true},{id:"rune-correction-practice",label:"Lousa de correção de Vor",kind:"rune-correction",x:practice.x,z:practice.z+practice.d/2+.73,radius:1.0,approach:true},{id:"rune-correction-reference",label:"Gabarito de Vor",kind:"rune-correction",x:practice.x,z:practice.z-practice.d/2-.73,radius:1.0,approach:true}];
 return actors.every(a=>!blocked(a.x,a.z))?{room,example,practice,actors}:null;
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function reachable(a,p,blocked,body=0){
 if(!a||![a.x,a.z,a.radius,p?.x,p?.z,p?.y].every(Number.isFinite)||Math.abs(p.y)>.3||blocked(p.x,p.z))return false;
 const d=dist(a,p);if(d>a.radius)return false;
 const span=Math.max(0,d-body),n=Math.max(1,Math.ceil(span/.12));for(let i=0;i<=n;i++){const t=d===0?0:i/n*span/d;if(blocked(p.x+(a.x-p.x)*t,p.z+(a.z-p.z)*t))return false;}
 return true;
}
export function correctionTeacherReady(actor,f){
 return actor?.personId===CORRECTION_TEACHER&&actor.id===CORRECTION_TEACHER_ACTOR&&actor.roomId===CORRECTION_ROOM&&!!scheduledTeachingSite(actor,CORRECTION_SECTOR,schoolClock(f),f.accessEvents?.includes("library-guidance"));
}
export function correctionAction(r,p,f,action,layout,blocked){
 const unchanged={handled:false,changed:false,record:r},a=action?.actor,actor=layout?.actors.find(x=>x.id===a?.id),teacher=correctionTeacherReady(a,f);
 if(action?.room!==CORRECTION_SECTOR||!layout||(!actor&&!teacher)||!reachable(actor??a,action.position,blocked,teacher ? .28 : 0)||!correctionCoherent(r,p,f))return unchanged;
 const reply=(message,extra={})=>({...unchanged,handled:true,message,...extra}),change=(message,record,extra={})=>reply(message,{changed:true,record,...extra});
 if(!correctionEligible(p,f))return reply("Volte após verificar a interpretação de Vor e concluir as aulas correspondentes.");
 if(correctionDone(r)){
  if(guideDone(r))return reply("O guia de Vor já está reunido nas Crônicas. Nenhum domínio adicional é concedido.");
  const i=guideCount(r),expected=["rune-correction-feedback","rune-correction-practice","rune-correction-reference"][i];
  const labels=["Recolher folha de referência","Recolher folha do traçado conferido","Encadernar as duas folhas no guia"];
  const hints=["Consulte e recolha a folha de referência no verso da lousa incompleta.","Vá à lousa corrigida e recolha a folha com sua reprodução conferida.","Contorne a bancada e reúna os registros no volume do gabarito."];
  if(teacher||actor?.id!==expected)return reply("A correção de Vor já consta nas Crônicas. "+hints[i]);
  if(action.type==="interact")return reply(hints[i],{guideAction:{label:labels[i],index:i}});
  if(action.type==="guide-collect"&&action.index===i)return change(i===2?"Guia reunido: a interpretação demonstrada de Vor e a reprodução conferida foram registradas no caderno. Não há nova magia ou proteção ativa.":i===0?"Folha de referência recolhida. Leve-a à lousa corrigida.":"Reprodução conferida recolhida. Leve as duas folhas ao volume do gabarito.",{...r,guide:GUIDE_SEQUENCE.slice(0,i+1)},{completed:i===2});
  return reply(hints[i]);
 }
 if(teacher){
  if(!p.contacts?.met?.includes(CORRECTION_TEACHER)||!r)return reply("Elias Runehart • examine a lousa incompleta primeiro.");
  if(action.type==="feedback"&&!r.feedback)return change("Elias Runehart • As duas hastes estão presentes, mas a base está ausente. Refazer um exercício exige reproduzir o contorno inteiro: inicie pelas duas hastes e feche a base. Use a lousa limpa, nunca a inscrição verdadeira.",{...r,feedback:{kind:"teacher",at:{day:f.actionDay,block:f.actionBlockIndex}}});
  if(action.type==="verify"&&r.feedback&&r.traces.length===3)return change("Elias Runehart • As duas hastes e a base foram reproduzidas corretamente. Registre a revisão: reconhecer Vor não é ativar uma proteção.",{...r,verification:{kind:"teacher",at:{day:f.actionDay,block:f.actionBlockIndex}}},{completed:true});
  return reply("Elias Runehart • Termine o traçado na lousa limpa e volte para conferência.");
 }
 if(actor.id==="rune-correction-example"){
  if(action.type!=="interact")return unchanged;
  if(!r)return change("Exemplo didático · Vor incompleto. Compare com a inscrição que você verificou na Galeria de Clubes e consulte a nota de feedback no outro lado da mesa ou procure Elias Runehart em sua aula.",{version:1,observed:true,feedback:null,traces:[],verification:null});
  return reply("A lousa incompleta continua aqui para consulta. "+(r.feedback?"Reproduza Vor na lousa limpa.":"Consulte a nota de feedback da aula ou procure Elias Runehart no horário indicado na agenda."));
 }
 if(actor.id==="rune-correction-feedback"){
  if(action.type!=="interact")return unchanged;
  if(!r)return reply("Examine a lousa incompleta no lado oposto da mesa antes de consultar a nota.");
  if(r.feedback)return reply("Nota de feedback da aula concluída • "+CORRECTION_FEEDBACK_TEXT+" Reproduza o contorno na lousa limpa.");
  return change("Nota de feedback da aula concluída • "+CORRECTION_FEEDBACK_TEXT+" Refaça as duas hastes e a base na lousa limpa.",{...r,feedback:{kind:"reference"}});
 }
 if(actor.id==="rune-correction-reference"){
  if(action.type==="interact")return reply(r?.traces.length===3?"O gabarito conserva as três linhas. Compare os traços que você produziu e registre a leitura; não há uma proteção ativa.":"Complete os três traços da lousa antes de conferir.",{verify:r?.traces.length===3});
  if(action.type==="verify-reference"&&r?.feedback&&r.traces.length===3)return change("Contorno conferido com o gabarito da aula. Vor significa proteção; a cópia didática e o método de correção estão nas Crônicas.",{...r,verification:{kind:"reference"}},{completed:true});
  return unchanged;
 }
 if(!r?.feedback)return reply("Antes de corrigir o traçado, examine o exemplo incompleto e consulte a nota de feedback já conquistada ou procure Elias Runehart.");
 const i=r.traces.length;if(i===3)return reply("Traçado completo. Contorne a bancada para conferir o gabarito didático, ou procure Elias Runehart no horário de aula.");
 const exercise={kind:"trace",index:i,total:3,completed:r.traces.length,reference:CORRECTION_STROKES,prior:r.traces};
 if(action.type==="interact")return reply("Lousa limpa • reproduza a "+(i===0?"primeira haste":i===1?"segunda haste":"base")+" sem alterar o exemplo de origem. Compare o modelo de Vor.",{exercise});
 if(action.type!=="trace")return unchanged;
 if(!traceMatches(CORRECTION_STROKES[i],action.points))return reply("O traçado ainda não corresponde ao segmento indicado. Confira a forma e a extensão; os traços anteriores permanecem.",{exercise});
 const next={...r,traces:[...r.traces,action.points.map(q=>({x:q.x,y:q.y}))]};
 return change(i===2?"As três linhas foram reproduzidas. Contorne a bancada para conferir o gabarito ou procure o professor.":"Traço conferido. Continue na lousa.",next,{traced:true,...(i===2?{}:{exercise:{...exercise,index:i+1,completed:i+1,prior:next.traces}})});
}
