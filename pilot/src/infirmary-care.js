// Optional fictional care-and-protection activity. Never treats a person,
// alters HP, awards money/mastery, or expands the 60 canonical missions.
import {serviceStaffById} from './service-staff.js';
const F=Object.freeze;
export const CARE_SECTOR='academic-floor-2',CARE_ROOM='enfermaria',CARE_IVENA='staff-ivena-salgueiral',CARE_NOEMI='staff-noemi-alvarenga',CARE_ACTOR_ID='infirmary-care-simulacrum';
export const CARE_STEPS=F(['briefing','prepared','protected','observed']);
export const CARE_STATION=F({id:CARE_ACTOR_ID,kind:'infirmary-care',label:'Simulacro de cuidado · Primeira Luz',x:-12.15,z:-25.65,radius:1.65,target:F({x:-12.15,y:1.86,z:-27.05})});
export const careCount=r=>validCare(r)?r?.events.length??0:0;
export function validCare(r){return r===undefined||!!r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).length===2&&r.version===1&&Array.isArray(r.events)&&r.events.length>=1&&r.events.length<=4&&r.events.every((s,i)=>s===CARE_STEPS[i]);}
export function careEligible(facts){return facts?.registered===true&&facts.accessEvents?.includes('orientation-first-year')===true;}
export function careProtectionLearned(progress,facts){return careEligible(facts)&&facts.practiceLessons?.includes('custodia_minor')===true&&progress?.spellPractice?.completed?.includes('custodia_minor')===true;}
export function careCoherent(r,p,facts){return validCare(r)&&(r===undefined||careEligible(facts)&&(careCount(r)<3||careProtectionLearned(p,facts)));}
export function salvageCare(r,p,facts){if(careCoherent(r,p,facts))return r;if(validCare(r)&&careEligible(facts)&&careCount(r)>=3)return {version:1,events:CARE_STEPS.slice(0,2)};return undefined;}
export const careDone=r=>careCount(r)===4;
export const careNote=r=>careDone(r)?F({title:'O cuidado da Primeira Luz',place:'Enfermaria',detail:'Ivena e Noemi conferiram o preparo, a película de proteção e o repouso do simulacro de luz. Registro de cuidado responsável: nenhuma pessoa, HP, remédio ou avaliação foi alterada.'}):null;
export function infirmaryCareLayout(plan,blocked){
 const room=plan?.id===CARE_SECTOR&&plan.accessible&&plan.rooms.find(r=>r.id===CARE_ROOM&&!r.locked);
 const cabinet=room&&plan.props.find(f=>f.kind==='cabinet'&&f.x>room.minX&&f.x<room.maxX&&f.z>room.minZ&&f.z<room.maxZ);
 if(!cabinet||typeof blocked!=='function'||Math.abs(cabinet.x-CARE_STATION.target.x)>.02||Math.abs(cabinet.z+0.25-CARE_STATION.target.z)>.02||blocked(CARE_STATION.x,CARE_STATION.z))return null;
 return F({actor:CARE_STATION,target:CARE_STATION.target,cabinet:F({...cabinet})});
}
const finite=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z),near=(a,p,r)=>finite(a)&&finite(p)&&Math.hypot(a.x-p.x,a.z-p.z)<=r+.05;
const nurse=(actor,id,position)=>{const person=serviceStaffById(id);return person?.role==='Enfermeira'&&person.sector===CARE_SECTOR&&person.roomId===CARE_ROOM&&actor?.id==='school-citizen-'+id&&actor.kind==='service'&&actor.personId===id&&near(actor,position,Math.min(2,actor.radius??1.75));};
export function careAction(record,progress,facts,{type,spell,actor,room,position,layout,isBlocked,settled=false}={}){
 const no={handled:false,changed:false,record};if(room!==CARE_SECTOR||!careCoherent(record,progress,facts)||!careEligible(facts)||!finite(position)||typeof isBlocked!=='function'||isBlocked(position.x,position.z))return no;
 const n=careCount(record),respond=(message,extra={})=>({...no,handled:true,message,...extra}),commit=(message,extra={})=>respond(message,{changed:true,record:{version:1,events:CARE_STEPS.slice(0,n+1)},...extra});
 if(n===0&&nurse(actor,CARE_IVENA,position))return type==='briefing'?commit('Ivena • Ajude-nos a conferir a estação fictícia da Primeira Luz. Aproxime-se do pequeno simulacro sobre o armário. Não há tratamento de pessoas.'):respond('Ivena • Temos uma tarefa opcional de cuidado com um simulacro arcano, sem procedimentos de saúde.',{offer:'briefing'});
 if(n===3&&nurse(actor,CARE_NOEMI,position)){if(!settled)return respond('Noemi • Aguarde o repouso visual do simulacro antes de registrar a observação.');return type==='observed'?commit('Noemi • O brilho do simulacro repousou. Seu cuidado responsável ficou registrado no grimório. Nenhuma pessoa recebeu magia e seus pontos de vida não foram alterados.',{completed:true}):respond('Noemi • A proteção está conferida. Observe o brilho estabilizado e registre a conclusão fictícia.',{offer:'observed'});}
 if(n===4&&(nurse(actor,CARE_IVENA,position)||nurse(actor,CARE_NOEMI,position)))return respond('O cuidado da Primeira Luz está registrado. Obrigada por respeitar os limites da estação.',{completed:true});
 if(!layout||actor?.id!==CARE_ACTOR_ID||actor.kind!==CARE_STATION.kind||!near(actor,CARE_STATION,.02)||!near(position,CARE_STATION,CARE_STATION.radius))return no;
 if(n===0)return respond('Estação de observação. Procure Ivena Salgueiral para receber a tarefa opcional.');
 if(n===1)return type==='prepare'?commit('Estação preparada: a ficha, o suporte e o simulacro estão conferidos. Use Custodia Minor somente depois de aprender e demonstrar o feitiço na aula.'):respond('Conferir os três objetos fictícios de observação; nenhum material real de saúde é usado.',{offer:'prepare'});
 if(n===2){if(type!=='cast')return respond(careProtectionLearned(progress,facts)?'Use Custodia Minor no simulacro de luz, sem mirar pessoas.':'Aprenda e demonstre Custodia Minor na aula autorizada antes de proteger o objeto.');
  if(spell!=='custodia_minor'||!careProtectionLearned(progress,facts))return respond('Somente Custodia Minor já aprendido e demonstrado pode proteger este simulacro. Nada foi alterado.');
  return commit('A película amorteceu o pulso arcano fictício e o simulacro retomou seu brilho. Procure Noemi Alvarenga para registrar a observação.',{cast:spell,target:CARE_STATION});}
 return respond(n===3?'Simulacro estabilizado. Converse com Noemi para registrar a observação fictícia.':'Estação concluída e em repouso. Nenhuma recompensa adicional.');
}
