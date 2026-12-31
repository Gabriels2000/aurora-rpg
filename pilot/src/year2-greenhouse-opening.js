// Year 2 opening inquiry: only after the acknowledged Year 1 transcript;
// seven physical steps using existing actors and evidence. No year advance,
// new ability, permission or second seal is awarded by this preliminary report.
import {year1DepartureDone} from './year1-departure.js';
import {MAINTENANCE_ISSUER} from './maintenance-license.js';
import {RESERVE_ACTORS} from './garden-reserve-plan.js';
const F=Object.freeze,TEACHER='school-citizen-faculty-lysandra-florent';
const coord=F({id:MAINTENANCE_ISSUER.actor,x:MAINTENANCE_ISSUER.x,z:MAINTENANCE_ISSUER.z,radius:MAINTENANCE_ISSUER.radius});
const R=id=>RESERVE_ACTORS.find(a=>a.id===id);
const S=(id,room,actor,location,label,kind='observe')=>F({id,room,actor,location,label,kind});
export const YEAR2_OPENING_TITLE='O Sinal das Estufas';
export const YEAR2_OPENING_STEPS=F([
 S('return-commitment','academic-floor-2',coord,'coordenacao_academica','Assumir compromisso de retorno na Coordenação','commit'),
 S('lysandra-briefing','garden',TEACHER,'greenhouse-1','Ouvir Lysandra na Estufa de Botânica','teacher'),
 S('rare-collection','garden',F({id:'greenhouse-3',x:15,z:-2.1,radius:2.1}),'greenhouse-3','Conferir as coleções autorizadas'),
 S('annex-comparison','garden',F({id:'greenhouse-annex-collections',x:15,z:-14.5,radius:1.55}),'greenhouse-annex-collections','Comparar as fichas da Galeria de Coleções'),
 S('reserve-route','garden',R('garden-reserve-sign'),'garden-botanical-reserve','Consultar a trilha de observação da Reserva'),
 S('reserve-evidence','garden',R('garden-canopy-walk-table'),'garden-canopy-walk','Examinar o herbário da trilha e preservar a pista'),
 S('lysandra-report','garden',TEACHER,'greenhouse-1','Entregar o relato preliminar a Lysandra','report')
]);
const actorId=s=>typeof s.actor==='string'?s.actor:s.actor.id;
const CHOICES=F([F({id:'preserve',label:'Preservar os exemplares e pedir comparação de registros.'}),F({id:'compare',label:'Cruzar os registros com Poções e Criaturas, mantendo as espécies protegidas.'}),F({id:'claim',label:'Declarar que uma criatura específica causou a alteração.'})]);
const correct=new Set(['preserve','compare']);
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
export const year2OpeningEligible=(p,f)=>!!p&&!!p.year1Departure&&year1DepartureDone(p,f)&&f?.registered===true&&f.accessEvents?.includes('botany-orientation')===true;
export function validYear2Opening(r){
 if(r===undefined)return true;
 if(!r||r.version!==1||!Array.isArray(r.events)||!r.events.length||r.events.length>YEAR2_OPENING_STEPS.length)return false;
 const done=r.events.length===YEAR2_OPENING_STEPS.length;if(!exact(r,done?['version','events','approach']:['version','events'])||done&&!correct.has(r.approach))return false;
 return YEAR2_OPENING_STEPS.slice(0,r.events.length).every((s,i)=>{const e=r.events[i];return exact(e,['id','day'])&&e.id===s.id&&Number.isSafeInteger(e.day)&&e.day>=219&&(!i||e.day>=r.events[i-1].day);});
}
export function year2OpeningCoherent(r,p,f){return validYear2Opening(r)&&(r===undefined||year2OpeningEligible(p,f)&&r.events.every(e=>e.day>=p.year1Departure.records[1].day&&e.day<=f.actionDay));}
export function cloneYear2Opening(r,p,f){return r&&year2OpeningCoherent(r,p,f)?{version:1,events:r.events.map(e=>({...e})),...(r.approach?{approach:r.approach}:{})}:undefined;}
export function year2OpeningView(p,f){const eligible=year2OpeningEligible(p,f),r=p?.year2Opening,count=year2OpeningCoherent(r,p,f)?r?.events.length??0:0;return {eligible,count,total:YEAR2_OPENING_STEPS.length,done:eligible&&count===YEAR2_OPENING_STEPS.length,next:eligible?YEAR2_OPENING_STEPS[count]??null:null,approach:count===YEAR2_OPENING_STEPS.length?r.approach:null};}
const same=(actual,anchor)=>actual?.id===anchor?.id&&Number.isFinite(actual?.x)&&Number.isFinite(actual?.z)&&Math.hypot(actual.x-anchor.x,actual.z-anchor.z)<.03;
function near(position,anchor,blocked){
 if(!anchor||![position?.x,position?.y,position?.z,anchor.x,anchor.z,anchor.radius].every(Number.isFinite)||Math.abs(position.y)>.18||typeof blocked!=='function')return false;
 const dx=anchor.x-position.x,dz=anchor.z-position.z,dist=Math.hypot(dx,dz);if(dist>Math.min(anchor.radius,2.1)+.035)return false;
 try{const n=Math.max(1,Math.ceil(dist/.12));for(let i=0;i<=n;i++)if(blocked(position.x+dx*i/n,position.z+dz*i/n))return false;return true;}catch{return false;}
}
function teacher(actor,confirmed){return confirmed===true&&actor?.id===TEACHER&&actor.personId==='faculty-lysandra-florent'&&actor.kind==='teacher'&&actor.label==='Lysandra Florent'&&actor.subject==='Herbologia'&&actor.roomId==='greenhouse-1'&&actor.teaching===true;}
const notes=F({
 'return-commitment':'Coordenação • Registre o compromisso de retorno à Academia para o próximo ciclo. O calendário e as alas continuam sujeitos às autorizações existentes.',
 'lysandra-briefing':'Lysandra • Chegaram relatos de plantas raras que perderam vigor e de criaturas que se afastaram do reservatório. Antes de atribuir causa, confira as coleções e a trilha da Reserva. Não retire amostras nem persiga criaturas.',
 'rare-collection':'Registro da Estufa de Coleções: compare o exemplar de folhas e pétalas descaídas com os demais e as etiquetas preservadas. Cor ou aparência isolada não comprovam a causa da alteração.',
 'annex-comparison':'Compare os materiais da Galeria de Coleções com a ficha anterior. A origem das alterações permanece em investigação.',
 'reserve-route':'A placa delimita as trilhas de observação e os canteiros. A rota da Reserva é uma pista para examinar relatos de deslocamento, não prova de fuga nem da espécie envolvida.',
 'reserve-evidence':'A folha prensada do herbário conserva a nervura e as ramificações. Registre a referência e as marcas irregulares próximas; não deduza por elas a presença ou identidade de uma criatura.',
 'lysandra-report':'Lysandra • A comparação inicial está concluída. Não afirmaremos uma causa sem evidência. Como deseja orientar a investigação?'
});
export function year2OpeningAction(p,f,{actor,room,location,position,blocked,confirmed=false,type='interact',choice=null}={}){
 const r=p?.year2Opening,no={handled:false,changed:false,record:r};if(!year2OpeningCoherent(r,p,f)||!year2OpeningEligible(p,f))return no;
 const v=year2OpeningView(p,f),s=v.next;if(!s||room!==s.room||actor?.id!==actorId(s))return no;
 const moving=typeof s.actor==='string';if(location!==s.location||!(moving?teacher(actor,confirmed):same(actor,s.actor))||!near(position,moving?actor:s.actor,blocked))return {...no,handled:true,message:'Aproxime-se pelo caminho autorizado, no local e horário correspondentes.'};
 if(s.kind==='commit'||s.kind==='teacher'){
  if(type==='interact')return {...no,handled:true,offer:s.id,message:notes[s.id]};
  if(type!=='confirm'||choice!==s.id)return no;
 }else if(s.kind==='report'){
  if(type==='interact'||type==='choose'&&!correct.has(choice))return {...no,handled:true,choices:CHOICES,message:type==='choose'?'Não foi comprovada uma causa. Revise os registros.':notes[s.id]};
  if(type!=='choose'||!correct.has(choice))return no;
 }else if(type!=='interact')return no;
 const record={version:1,events:[...(r?.events??[]),{id:s.id,day:f.actionDay}],...(s.kind==='report'?{approach:choice}:{})};
 if(!year2OpeningCoherent(record,p,f))return no;
 return {handled:true,changed:true,record,completed:s.kind==='report',message:s.kind==='report'?'Relatório preliminar registrado. O Sinal das Estufas está em investigação. Nenhum novo setor ou segundo selo foi liberado.':notes[s.id]+' Próxima etapa: '+YEAR2_OPENING_STEPS[record.events.length].label+'.'};
}
export function year2OpeningNote(p,f){return year2OpeningView(p,f).done?{title:'O Sinal das Estufas · relato preliminar',place:'Estufa de Botânica',detail:p.year2Opening.approach==='compare'?'Propus cruzar os registros de Herbologia, Poções e Criaturas. A origem da alteração e o destino das criaturas ainda não foram comprovados.':'Propus preservar os exemplares e conferir os registros. A causa da alteração permanece em aberto.'}:null;}
