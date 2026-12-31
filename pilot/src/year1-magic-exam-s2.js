// Separate S2 assessment engine. A physical action must be backed by the
// actual controller receipt or existing legitimate cast-world observation.
import {PRACTICE_STATIONS,practiceActor} from "./practice-progress.js";
import {verifiedPracticeChallenge} from "./practice-challenge.js";
import {castleMagicTarget,castleMagicCoherent} from "./castle-magic-progress.js";
import {semesterExamGrade} from "./year1-semester-exams.js";
export const MAGIC_S2_EXAM="y1_magia_s2_exam";
const F=Object.freeze,scope=F(Array.from({length:14},(_,i)=>"y1_magia_"+(15+i)));
const choices=a=>F(a.map(([id,label])=>F({id,label})));
const q=(id,lesson,prompt,options,correct)=>F({id,lesson,prompt,options:choices(options),correct});
const questions=F([
 q("small","y1_magia_17","A ficha pequena deixa pouca margem de mira. Que ajuste preserva o tamanho do alvo?",[["power","Aumentar a força."],["align","Centralizar a mira e conduzir dentro do limite."],["jump","Saltar diretamente ao fim."]],"align"),
 q("failure","y1_magia_18","A água atinge fora do recipiente apesar de uma dosagem correta. Qual correção antecede nova tentativa?",[["pour","Aumentar a quantidade."],["heat","Aquecer o recipiente."],["axis","Realinhar o eixo antes de dosar."]],"axis"),
 q("safe","y1_magia_22","Uma ficha precisa subir e retornar; qual aplicação foi demonstrada para este alvo?",[["aeris","Aeris Levitas, limitada ao aro e retorno."],["flamma","Flamma Minor sobre a ficha."],["motus","Motus para deslocar o aro inteiro."]],"aeris"),
 q("record","y1_magia_27","Um registro de conservação já aparece no guia. O que a nova verificação permite?",[["reward","Repetir a recompensa."],["verify","Conferir o suporte no local sem duplicar o registro."],["access","Abrir um setor não autorizado."]],"verify")
]);
const cast=(spell,objective)=>F({type:"cast",spell,profile:"course_final_"+spell,objective});
const field=(target,objective)=>F({type:"field",target,spell:castleMagicTarget(target).spell,objective});
const explain=(options,correct)=>F({type:"explain",options:choices(options),correct});
const kase=(id,title,brief,actions)=>F({id,title,brief,actions:F(actions)});
export const MAGIC_S2_CASES=F([
 kase("control","Dosagem e altura","Controle dois suportes independentes na Sala de Prática; encerre com explicação do procedimento.",[
 cast("aqua","Dose somente no recipiente."),cast("aeris_levitas","Eleve até o aro e devolva à base."),
 explain([["return","Dosagem localizada e ficha devolvida à base."],["power","Potência máxima para ambos."],["merge","Combinar os efeitos."]],"return")]),
 kase("form","Forma e conservação","Use os modelos autorizados da bancada, sem alterar outros objetos.",[
 cast("sphaera","Confira as duas dimensões do modelo."),cast("refectio_minor","Encaixe somente os três fragmentos autorizados."),
 explain([["match","Dimensões em correspondência e três bordas legítimas encaixadas."],["all","Restaurar todos os objetos da sala."],["width","Basta uma dimensão."]],"match")]),
 kase("world","Conservação no castelo","Percorra o Salão de Convivência. A placa e a balança exigem domínio já demonstrado. Não abrem passagens.",[
 field("castle-custodia-reading-plate","Visite a placa e aplique a película autorizada, ou confira seu registro."),field("castle-motus-balance","Visite o comparador, ajuste o contrapeso e confira o equilíbrio. Exige placa móvel e rosácea já registradas."),
 explain([["proof","Película encerrada e braço nivelado; registros de conservação, não acessos."],["unlock","A placa libera uma ala."],["damage","A balança autoriza mover mobiliário."]],"proof")])
]);
export const MAGIC_S2_SPEC=F({id:MAGIC_S2_EXAM,scope,questions,teacher:"Celestine Arvand",teacherRoom:"sala_de_magia_i",room:"academic-floor-4",cases:MAGIC_S2_CASES});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const s1Passed=f=>(semesterExamGrade(f?.semesterMagicExam,f)?.total??0)>=60;
const mastered=(f,spell)=>f?.practiceLessons?.includes(spell)&&f.spellPractice?.completed?.includes(spell);
const ready=f=>s1Passed(f)&&f?.registered===true&&f?.light===true&&f.accessEvents?.includes("orientation-first-year")&&scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=31&&MAGIC_S2_CASES.every(c=>c.actions.every(a=>!a.spell||mastered(f,a.spell)))&&["castle-motus-plaque","castle-refectio-reading-disc"].every(id=>f.castleMagic?.completed?.includes(id))&&castleMagicCoherent(f.castleMagic,f.spellPractice,f);
const no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
const accepted=(q,a)=>q.options.some(o=>o.id===a);
export function validMagicS2ExamShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validMagicS2ExamShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 if(r.version!==1||r.id!==MAGIC_S2_EXAM||!Number.isInteger(r.attempt)||r.attempt<1||r.attempt>999||!Array.isArray(r.answers)||r.answers.length>4||!r.answers.every((a,i)=>accepted(questions[i],a))||!Array.isArray(r.steps)||r.steps.length!==3||!Array.isArray(r.errors)||r.errors.length!==3||typeof r.submitted!=="boolean")return false;
 return MAGIC_S2_CASES.every((c,i)=>{const n=r.steps[i],e=r.errors[i];return Number.isInteger(n)&&n>=0&&n<=c.actions.length&&Number.isInteger(e)&&e>=0&&e<=10&&(!(n||e)||r.answers.length===4&&(i===0||r.steps[i-1]===MAGIC_S2_CASES[i-1].actions.length))&&(!r.submitted||n===c.actions.length);});
}
function fieldsCoherent(r,f){return !r||MAGIC_S2_CASES.every((c,i)=>c.actions.slice(0,r.steps[i]).every(a=>a.type!=="field"||f.castleMagic?.completed?.includes(a.target)))&&(!r.previousBest||fieldsCoherent(r.previousBest,f));}
export const validMagicS2Exam=(r,f)=>validMagicS2ExamShape(r)&&(r===undefined||ready(f)&&fieldsCoherent(r,f));
const grade=r=>{const theory=10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice=r.steps.reduce((n,s,i)=>n+(s===MAGIC_S2_CASES[i].actions.length?Math.max(0,20-r.errors[i]*2):0),0);return {theory,practice,total:theory+practice,attempt:r.attempt};};
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
export function cloneMagicS2Exam(r,f){return r&&validMagicS2Exam(r,f)?{...r,answers:[...r.answers],steps:[...r.steps],errors:[...r.errors],...(r.previousBest?{previousBest:{...r.previousBest,answers:[...r.previousBest.answers],steps:[...r.previousBest.steps],errors:[...r.previousBest.errors]}}:{})}:undefined;}
export function magicS2ExamGrade(r,f){const b=validMagicS2Exam(r,f)?best(r):null;return b?grade(b):null;}
export function magicS2ExamView(r,f){
 if(!ready(f)||!validMagicS2Exam(r,f))return {available:false,missing:scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<31,awaitingS1:!s1Passed(f)};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted)return {available:true,state:"graded",grade:magicS2ExamGrade(r,f)};
 const question=questions[r.answers.length];
 if(question)return {available:true,state:"theory",question:{id:question.id,prompt:question.prompt,options:question.options},number:r.answers.length+1,total:4};
 const index=MAGIC_S2_CASES.findIndex((c,i)=>r.steps[i]<c.actions.length);
 if(index<0)return {available:true,state:"return"};
 const c=MAGIC_S2_CASES[index],step=r.steps[index],a=c.actions[step];
 return {available:true,state:"practice",index,number:index+1,total:3,step,stepsTotal:c.actions.length,caseId:c.id,title:c.title,brief:c.brief,next:a.type,...(a.type==="explain"?{choices:a.options}:{spell:a.spell,objective:a.objective,...(a.type==="cast"?{profile:a.profile}:{target:a.target})})};
}
const teacher=(a,f)=>ready(f)&&a?.confirmed===true&&a.room===MAGIC_S2_SPEC.room&&a.actor?.kind==="teacher"&&a.actor.personId==="faculty-celestine-arvand"&&a.actor.id==="school-citizen-"+a.actor.personId&&a.actor.label===MAGIC_S2_SPEC.teacher&&a.actor.roomId===MAGIC_S2_SPEC.teacherRoom&&a.actor.teaching===true&&a.actor.subject==="Magia";
function advance(r,v){const steps=[...r.steps];steps[v.index]++;return {changed:true,ok:true,record:{...r,steps},message:"Resposta verificada. Continue a sequência ou retorne à professora para explicar."};}
function error(r,v,message,extra={}){const errors=[...r.errors];errors[v.index]=Math.min(10,errors[v.index]+1);return {changed:errors[v.index]!==r.errors[v.index],ok:false,record:{...r,errors},message,...extra};}
export function magicS2ExamTeacherAction(r,f,a){
 if(!teacher(a,f)||!validMagicS2Exam(r,f))return no(r,"A prova exige Celestine presencial, semana 31, S1 aprovada e práticas autorizadas.");
 const v=magicS2ExamView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:MAGIC_S2_EXAM,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&v.question.options.some(o=>o.id===a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="explain"&&v.state==="practice"&&v.next==="explain"){const e=MAGIC_S2_CASES[v.index].actions[v.step];if(!accepted(e,a.answer))return no(r,"Selecione uma resposta disponível.");if(a.answer!==e.correct)return error(r,v,"A explicação não corresponde à evidência. Observe e tente novamente.");return advance(r,v);}
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:magicS2ExamGrade(record,f)};}
 return no(r,"Etapa de avaliação indisponível.");
}
export function magicS2ExamPracticeAction(r,f,{room,actor,position,isBlocked,supervised=false,type="interact",spell,challengeReceipt}={}){
 const v=magicS2ExamView(r,f);
 if(v.state!=="practice"||v.next==="explain"||!supervised)return no(r,"Obtenha autorização e consulte a etapa da prova.");
 const field=v.next==="field",station=PRACTICE_STATIONS.find(s=>s.spell===v.spell),target=field?castleMagicTarget(v.target):practiceActor(station);
 if(!target||actor?.id!==target.id||room!==(field?target.room:MAGIC_S2_SPEC.room)||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||Math.hypot(position.x-target.x,position.z-target.z)>target.radius||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Aproxime-se do suporte autorizado.");
 const n=Math.ceil(Math.hypot(position.x-target.x,position.z-target.z)/.12);for(let i=1;i<=n;i++){const t=i/n;if(isBlocked(position.x+t*(target.x-position.x),position.z+t*(target.z-position.z)))return no(r,"A passagem está obstruída.");}
 if(field){if(type!=="verify"||!f.castleMagic?.completed?.includes(target.id))return no(r,"Aplique o feitiço original no suporte ou confira o registro existente.",{fieldRequired:true,target:target.id,spell:v.spell});return advance(r,v);}
 if(type==="interact")return no(r,v.objective,{challengeRequired:true,station:{...station,spell:v.profile,courseSpell:v.spell,magicExamS2:true}});
 if(type!=="cast"||spell!==v.spell||!verifiedPracticeChallenge(challengeReceipt,v.profile))return no(r,"Comprove o controle pelo exercício correto.");
 return {...advance(r,v),cast:spell,station,handled:true};
}
