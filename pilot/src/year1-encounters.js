// Optional reflection with real reachable citizens after the partial report.
// This does not certify the academic year or end access to the castle.
import {knownContacts} from './social-progress.js';
import {coopDone} from './lote8-year1-mission-coop.js';
import {reflectionDone} from './journey-reflection.js';
const F=Object.freeze;
const allowedRoom=room=>room==='hall'||room==='cloister'||room==='garden'||typeof room==='string'&&(room.startsWith('academic-')||room.startsWith('residence-')||room.startsWith('court-'));
const slots=F(['peer','teacher']);
const phrases=F({
 peer:F([{id:'thanks',label:'Agradecer o apoio nos estudos.'},{id:'remember',label:'Recordar uma conversa importante.'}]),
 teacher:F([{id:'practice',label:'Agradecer a orientação e continuar praticando.'},{id:'questions',label:'Reconhecer que ainda há conhecimentos a aprender.'}])
});
const exact=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(x=>Object.hasOwn(o,x));
const person=(p,id)=>knownContacts(p.contacts).find(c=>c.id===id);
function qualifies(p,f,id,kind){const c=person(p,id);return !!c&&(kind==='peer'?c.kind==='student'&&c.year===1&&((c.relationship?.memories?.length??0)>0||coopDone(p.clubCoop)&&p.clubCoop.mode==='peer'&&p.clubCoop.partner===id):c.kind==='teacher'&&f?.completedTeacherNames?.includes(c.name));}
export const encountersReady=(p,f)=>f?.registered===true&&reflectionDone(p.foundationAssessment)&&p.castleReview?.guide?.length===5;
export const validYearEncounters=r=>r===undefined||Array.isArray(r)&&r.length>=1&&r.length<=2&&r.every((e,i)=>exact(e,['personId','choice','room'])&&typeof e.personId==='string'&&allowedRoom(e.room)&&phrases[slots[i]].some(c=>c.id===e.choice));
export const yearEncountersCoherent=(p,f)=>validYearEncounters(p.yearEncounters)&&(p.yearEncounters===undefined||encountersReady(p,f)&&p.yearEncounters.every((e,i)=>qualifies(p,f,e.personId,slots[i])));
export const yearEncountersClone=(p,f)=>yearEncountersCoherent(p,f)&&p.yearEncounters?p.yearEncounters.map(e=>({...e})):undefined;
export const yearEncountersDone=p=>p.yearEncounters?.length===2;
export function yearEncounterOffer(p,f,actor,room){const kind=slots[p.yearEncounters?.length??0];if(!kind||!encountersReady(p,f)||!yearEncountersCoherent(p,f)||!allowedRoom(room)||!actor?.personId||actor.id!=='school-citizen-'+actor.personId||!qualifies(p,f,actor.personId,kind))return null;return {kind,choices:phrases[kind],prompt:kind==='peer'?'Relembre um encontro que realmente aconteceu.':'Relembre as orientações das aulas já frequentadas.'};}
export function yearEncounterAction(p,f,{actor,room,choice,confirmed=false}={}){const no={changed:false,record:p.yearEncounters},offer=yearEncounterOffer(p,f,actor,room);if(!confirmed||!offer||!offer.choices.some(c=>c.id===choice))return no;return {changed:true,record:[...(p.yearEncounters??[]),{personId:actor.personId,choice,room}],message:offer.kind==='peer'?'Encontro com o colega registrado. Relembre também um professor de uma aula concluída.':'As conversas foram registradas no grimório. Você ainda tem aulas e avaliações a concluir.'};}
export function yearEncountersNote(p,f){if(!yearEncountersDone(p)||!yearEncountersCoherent(p,f))return null;return {title:'Os encontros do ano · memória parcial',place:'Academia Aurora',detail:p.yearEncounters.map((e,i)=>person(p,e.personId).name+': '+phrases[slots[i]].find(c=>c.id===e.choice).label).join(' ')+' O ano letivo ainda não terminou.'};}

// Teacher may stand inside a room info anchor. In this narrowly scoped
// late-year task, allow closer actual teacher to be selected without replacing
// doors, quest objects, access checks or the ordinary room info interaction.
export const yearEncounterTeacherFocus=(p,f,actor)=>p.yearEncounters?.length===1&&encountersReady(p,f)&&yearEncountersCoherent(p,f)&&actor?.kind==="teacher"&&f?.completedTeacherNames?.includes(actor.label);
