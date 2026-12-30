// Year 1 academic complement, independent of the 60 canonical story missions.
import {verifiedPracticeChallenge} from './practice-challenge.js';
import {PRACTICE_STATIONS} from './practice-progress.js';
export const FUNDAMENTAL_ADMISSION_TEACHER='Celestine Arvand';
export const FUNDAMENTAL_ADMISSION_SKILLS=Object.freeze(['ventus','motus','aqua']);
const room='academic-floor-4',name=FUNDAMENTAL_ADMISSION_TEACHER;
const eligible=f=>f?.registered===true&&f?.magicDone===true&&f?.accessEvents?.includes('orientation-first-year')===true;
const exact=(o,keys)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
export function validFundamentalAdmission(r){
 return r===undefined||exact(r,['version','invited','proofs','approved'])&&r.version===1&&r.invited===true&&typeof r.approved==='boolean'&&Array.isArray(r.proofs)&&r.proofs.length<=3&&r.proofs.every((id,i)=>id===FUNDAMENTAL_ADMISSION_SKILLS[i])&&(!r.approved||r.proofs.length===3);
}
export function fundamentalAdmissionCoherent(p,f){
 const r=p.fundamentalAdmission;
 return validFundamentalAdmission(r)&&(r===undefined||eligible(f)&&r.proofs.every(id=>f.practiceLessons?.includes(id)&&p.spellPractice?.completed?.includes(id)));
}
export function fundamentalAdmitted(p,f){return fundamentalAdmissionCoherent(p,f)&&p.fundamentalAdmission?.approved===true;}
export function fundamentalAdmissionClone(p,f){const r=p.fundamentalAdmission;return r&&fundamentalAdmissionCoherent(p,f)?{...r,proofs:[...r.proofs]}:undefined;}
export function fundamentalTeacherOffer(p,f,actor,where){
 if(!eligible(f)||!fundamentalAdmissionCoherent(p,f)||where!==room||actor?.label!==name||actor.kind!=='teacher'||actor.roomId!=='sala_de_magia_i'||actor.id!=='school-citizen-'+actor.personId)return null;
 const r=p.fundamentalAdmission;
 if(r?.approved)return {type:'review',label:'Consultar autorização da Escala Fundamental'};
 if(!r)return {type:'invite',label:'Solicitar missão de ingresso na Escala Fundamental'};
 if(r.proofs.length===3)return {type:'approve',label:'Apresentar as três provas à professora'};
 return {type:'review',label:'Consultar missão de ingresso • '+r.proofs.length+'/3'};
}
export function fundamentalTeacherAction(p,f,{actor,where,type,confirmed=false}={}){
 const no={changed:false,record:p.fundamentalAdmission};
 const offer=fundamentalTeacherOffer(p,f,actor,where);
 if(!confirmed||!offer||offer.type!==type)return no;
 if(type==='invite')return {changed:true,record:{version:1,invited:true,proofs:[],approved:false},message:'Celestine Arvand: demonstre Ventus, Motus e Aqua Minor em ordem na Sala de Prática Supervisionada. Eveline Thorne orienta o controle de formas e Theron Voss, a segurança. Retorne após as três provas.'};
 if(type==='approve')return {changed:true,record:{...p.fundamentalAdmission,approved:true},message:'Celestine Arvand conferiu as três aplicações supervisionadas e autorizou sua entrada na Escala Fundamental.'};
 return {...no,message:p.fundamentalAdmission?.approved?'Sua autorização permanece registrada.':'Próxima prova: '+FUNDAMENTAL_ADMISSION_SKILLS[p.fundamentalAdmission.proofs.length]};
}
export function fundamentalNeedsChallenge(p,f,spell){
 const r=p.fundamentalAdmission;
 return !!r&&!r.approved&&fundamentalAdmissionCoherent(p,f)&&spell===FUNDAMENTAL_ADMISSION_SKILLS[r.proofs.length]&&f.practiceLessons?.includes(spell);
}
export function fundamentalPracticeProof(p,f,action){
 const r=p.fundamentalAdmission,no={changed:false,record:r};
 if(!fundamentalNeedsChallenge(p,f,action?.spell)||action.room!==room||action.type!=='cast'||action.actor!==PRACTICE_STATIONS.find(s=>s.spell===action.spell)?.id||!verifiedPracticeChallenge(action.challengeReceipt,action.spell)||!p.spellPractice?.completed?.includes(action.spell))return no;
 return {changed:true,record:{...r,proofs:[...r.proofs,action.spell]},message:'Prova da Escala Fundamental registrada: '+(r.proofs.length+1)+'/3.'};
}
export function fundamentalAdmissionNote(p,f){
 const r=p.fundamentalAdmission;
 return r&&fundamentalAdmissionCoherent(p,f)?{title:'Ingresso na Escala Fundamental',place:'Magia I • Celestine Arvand',detail:r.approved?'Ingresso autorizado após três provas práticas.':r.proofs.length===3?'Três provas concluídas. Retorne à professora.':r.proofs.length+'/3 provas; próxima: '+FUNDAMENTAL_ADMISSION_SKILLS[r.proofs.length]}:null;
}
