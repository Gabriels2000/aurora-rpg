import assert from 'node:assert/strict';
import {fundamentalTeacherOffer,fundamentalTeacherAction,fundamentalAdmitted,FUNDAMENTAL_ADMISSION_SKILLS} from './src/fundamental-admission.js';
import {applyPracticeAction,normalizeNarrativeProgress,emptyNarrativeProgress,narrativeProgressCoherent} from './src/narrative-engine.js';
import {createPracticeChallenge} from './src/practice-challenge.js';
const f={registered:true,magicDone:true,accessEvents:['orientation-first-year'],practiceLessons:[...FUNDAMENTAL_ADMISSION_SKILLS]};
const actor={kind:'teacher',label:'Celestine Arvand',roomId:'sala_de_magia_i',id:'school-citizen-faculty-celestine-arvand',personId:'faculty-celestine-arvand'},where='academic-floor-4';
let p={...emptyNarrativeProgress(),spellPractice:{version:1,completed:['ventus']}};
assert(!fundamentalTeacherOffer(p,{...f,magicDone:false},actor,where));
assert(!fundamentalTeacherOffer(p,f,{...actor,kind:'student'},where));
assert(!fundamentalTeacherAction(p,f,{actor,where,type:'invite'}).changed);
const invite=fundamentalTeacherAction(p,f,{actor,where,type:'invite',confirmed:true});assert(invite.changed);
p={...p,fundamentalAdmission:invite.record};assert(narrativeProgressCoherent(p,f));assert(!fundamentalAdmitted(p,f));
assert(!fundamentalTeacherAction(p,f,{actor,where,type:'approve',confirmed:true}).changed);
const act=spell=>({room:where,type:'cast',actor:'practice-'+spell,spell});
for(const spell of FUNDAMENTAL_ADMISSION_SKILLS){
 const action=act(spell);
 assert(applyPracticeAction(p,f,action).challengeRequired,'Re-demonstrate even previously mastered techniques');
 assert(!applyPracticeAction(p,f,{...action,challengeReceipt:{spell}}).changed);
 assert(!applyPracticeAction(p,f,{...action,room:'hall'}).changed);
 const c=createPracticeChallenge(spell),cfg=c.config;
 c.aimAt((cfg.aim.min+cfg.aim.max)/2);assert(c.confirmAim().ok);
 let result;
 if(cfg.mode==='translation'){for(let n=10;n<=70;n+=10)assert(c.moveAlong(n).ok);c.moveAlong(78);result=c.confirmMotion();}
 else for(let i=0;i<cfg.pulses;i++){c.beginCharge();while(c.snapshot().charge<(cfg.charge.min+cfg.charge.max)/2)c.advance(20);result=c.releaseCharge();}
 assert(result.ok&&result.receipt);
 const done=applyPracticeAction(p,f,{...action,challengeReceipt:result.receipt});assert(done.changed&&done.cast===spell);
 p=normalizeNarrativeProgress(JSON.parse(JSON.stringify(done.progress)),f);
 assert(p.fundamentalAdmission.proofs.includes(spell)&&p.spellPractice.completed.includes(spell));
 assert(!fundamentalAdmitted(p,f));
}
assert.equal(p.fundamentalAdmission.proofs.length,3);
const approved=fundamentalTeacherAction(p,f,{actor,where,type:'approve',confirmed:true});
assert(approved.changed);p=normalizeNarrativeProgress({...p,fundamentalAdmission:approved.record},f);assert(fundamentalAdmitted(p,f));
const broken={...p,fundamentalAdmission:{...p.fundamentalAdmission,proofs:['motus']}};
assert(!narrativeProgressCoherent(broken,f));assert(!normalizeNarrativeProgress(broken,f).fundamentalAdmission);assert.deepEqual(normalizeNarrativeProgress(broken,f).spellPractice,p.spellPractice);
console.log('FUNDAMENTAL_ADMISSION_FRESH_THREE_PROOFS_REAL_CONTROLLER_RELOAD_TEACHER_FINAL_APPROVAL_PASS');
