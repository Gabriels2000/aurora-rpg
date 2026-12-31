import {SANCTUARY_ID,SANCTUARY_RETURN,sanctuaryDef,sanctuaryHeight} from './sanctuary-plan.js';
const F=Object.freeze, REPORT='academic-info-coordenacao_academica', REPORT_ROOM='academic-floor-2';
const S=(id,actor,type,label,room=SANCTUARY_ID,spell=null)=>F({id,actor,type,label,room,spell});
export const EXPEDITION_STEPS=F([
 S('prepared','sanctuary-inscription','prepare','Preparar a expedição'),
 S('illumination','sanctuary-inscription','cast','Iluminar a placa com Lumen',SANCTUARY_ID,'lumen'),
 S('water','sanctuary-water','interact','Observar as correntes sem tocar na água'),
 S('tree','sanctuary-tree-observe','interact','Observar a árvore sem recolher nada'),
 S('relic','sanctuary-reliquary-inspect-1-2','cast','Conferir o aro do relicário com Clarus',SANCTUARY_ID,'clarus'),
 S('aurora','sanctuary-founder-inspect-0','interact','Conferir a figura com o emblema de Aurora'),
 S('brumafria','sanctuary-founder-inspect-1','interact','Conferir a figura com o emblema de Brumafria'),
 S('raizalta','sanctuary-founder-inspect-2','interact','Conferir a figura com o emblema de Raizalta'),
 S('reading','sanctuary-three-founders','choose','Registrar a leitura das três evidências'),
 S('returned',SANCTUARY_RETURN.id,'depart','Retornar pela escadaria antiga e pelo portal'),
 S('reported',REPORT,'report','Entregar a síntese na Coordenação',REPORT_ROOM)
]);
const known=new Set(EXPEDITION_STEPS.map(s=>s.actor)), readingChoices=F([
 F({id:'preserve',label:'Conservar o registro dos emblemas; autoria não comprovada.'}),
 F({id:'research',label:'Registrar a hipótese de uma relação histórica a pesquisar no futuro.'}),
 F({id:'assign',label:'Atribuir nomes aos três fundadores pela aparência.'})
]),readings=new Set(['preserve','research']);
const anchors=sanctuaryDef.plan.anchors;
export const EXPEDITION_TARGETS=F({
 'sanctuary-inscription':F({anchor:anchors['sanctuary-inscription'],spell:'lumen',count:2,target:F({x:6.00,y:1.38,z:6.4})}),
 'sanctuary-reliquary-inspect-1-2':F({anchor:anchors['sanctuary-reliquary-inspect-1-2'],spell:'clarus',count:5,target:F({x:19.55,y:-2.67,z:-58})})
});
export const expeditionTarget=id=>Object.hasOwn(EXPEDITION_TARGETS,id)?EXPEDITION_TARGETS[id]:null;
export function expeditionEligible(p,f){
 return f?.registered===true&&f.clarusDone===true&&f.magicDone===true&&f.foundationAssessmentReady===true&&
 f.accessEvents?.includes('orientation-first-year')===true&&f.accessEvents?.includes('coordination-service-routes')===true&&
 p?.research?.seal===true&&p.research.reviewed===true&&p.translation?.solved?.length===10&&p.castleReview?.evidence?.length===4&&p.foundationAssessment?.reported===true;
}
export function validExpedition(r){
 if(r===undefined)return true;
 if(!r||r.version!==1||!Array.isArray(r.events)||r.events.length<1||r.events.length>EXPEDITION_STEPS.length||!EXPEDITION_STEPS.slice(0,r.events.length).every((s,i)=>r.events[i]===s.id))return false;
 const has=r.events.length>=9,keys=Object.keys(r);
 return keys.length===(has?3:2)&&keys.every(k=>['version','events',...(has?['reading']:[])].includes(k))&&(has?readings.has(r.reading):!Object.hasOwn(r,'reading'));
}
export const expeditionCount=r=>validExpedition(r)?r?.events.length??0:0;
export const expeditionCoherent=(r,p,f)=>validExpedition(r)&&(r===undefined||expeditionEligible(p,f));
export const cloneExpedition=(r,p,f)=>r&&expeditionCoherent(r,p,f)?{version:1,events:[...r.events],...(r.reading?{reading:r.reading}:{})}:undefined;
export function expeditionView(r,p,f){
 const eligible=expeditionEligible(p,f),count=expeditionCoherent(r,p,f)?expeditionCount(r):0;
 return {eligible,count,total:EXPEDITION_STEPS.length,done:eligible&&count===EXPEDITION_STEPS.length,next:eligible?EXPEDITION_STEPS[count]??null:null,reading:r?.reading??null};
}
const finite=p=>[p?.x,p?.y,p?.z].every(Number.isFinite);
const same=(a,b)=>a?.id===b?.id&&Number.isFinite(a?.x)&&Number.isFinite(a?.z)&&Math.hypot(a.x-b.x,a.z-b.z)<.025;
function approach(a,position,room,blocked){
 if(!a||!finite(position)||typeof blocked!=='function'||Math.abs(position.y-(room===SANCTUARY_ID?sanctuaryHeight(position.x,position.z):0))>.18)return false;
 const dx=a.x-position.x,dz=a.z-position.z,dist=Math.hypot(dx,dz);if(dist>a.radius+.035)return false;
 const n=Math.max(1,Math.ceil(dist/.12));for(let i=0;i<=n;i++)if(blocked(position.x+dx*i/n,position.z+dz*i/n))return false;return true;
}
export function expeditionAction(r,p,f,{actor,room,position,blocked,reportAnchor,type='interact',spell=null,answer=null}={}){
 const no={handled:false,changed:false,record:r},v=expeditionView(r,p,f);if(!v.eligible||v.done||!known.has(actor?.id)||!expeditionCoherent(r,p,f))return no;
 const next=v.next;
 if(!v.count&&actor.id!==next.actor)return no; // optional expedition does not seize ordinary exploration
 if(actor.id!==next.actor||room!==next.room){if(actor.id===REPORT||actor.id===SANCTUARY_RETURN.id)return no;return {...no,handled:true,message:'Etapa seguinte: '+next.label+'.'};}
 const expected=room===REPORT_ROOM&&actor.id===REPORT&&reportAnchor?.roomId==='coordenacao_academica'&&reportAnchor?.id===REPORT?reportAnchor:anchors[actor.id];
 if(!same(actor,expected)||!approach(expected,position,room,blocked))return {...no,handled:true,message:'Aproxime-se pelo caminho autorizado.'};
 const speak=(message,extra={})=>({...no,handled:true,message,...extra});
 if(next.type==='prepare'||next.type==='report'){
  if(type==='interact')return speak(next.type==='prepare'?'Expedição de encerramento da investigação. Reúna evidências sem abrir outro selo ou alterar relíquias.':'Conferência do percurso: três figuras, luz e fontes. A conclusão letiva continua condicionada às avaliações.',{offer:next.type});
  if(type!==next.type)return speak('Confirme a tarefa autorizada.');
 }else if(next.type==='cast'){
  if(type==='interact')return speak('Use '+(next.spell==='lumen'?'Lumen':'Clarus')+' no ponto indicado.');
  if(type!=='cast'||spell!==next.spell)return speak('Esse feitiço não corresponde à evidência. Nenhuma alteração registrada.');
 }else if(next.type==='choose'){
  if(type==='interact')return speak('Qual síntese respeita as inscrições observadas?',{choices:readingChoices});
  if(type!=='choose'||!readings.has(answer))return speak('A autoria não foi comprovada. Revise o registro.',{choices:readingChoices});
 }else if(type!=='interact')return speak('Examine o ponto indicado sem conjurar.');
 const record={version:1,events:[...(r?.events??[]),next.id],...(r?.reading?{reading:r.reading}:next.type==='choose'?{reading:answer}:{})};
 const completed=record.events.length===EXPEDITION_STEPS.length;
 const message=completed?'Síntese conferida. A expedição foi registrada; o encerramento letivo continua condicionado ao currículo e às avaliações.':next.id==='reading'?'Sua interpretação foi anotada. Retorne pelo caminho por onde entrou.':next.id==='returned'?'Retorne à Coordenação para conferir o relato.':('Observação registrada. '+EXPEDITION_STEPS[record.events.length].label+'.');
 return {handled:true,changed:true,record,message,completed,depart:next.type==='depart',...(next.type==='cast'?{cast:next.spell,target:expeditionTarget(actor.id)}:{})};
}
export function expeditionNote(r){return expeditionCount(r)===EXPEDITION_STEPS.length?{title:'As Nascentes Arcanas · expedição conferida',place:'Coordenação Acadêmica',detail:r.reading==='research'?'Registrei os três emblemas e reservei a relação histórica como hipótese de estudo. Nenhum segundo selo foi aberto.':'Preservei somente as evidências observadas. A autoria das figuras permanece não comprovada. Nenhum segundo selo foi aberto.'}:null;}
