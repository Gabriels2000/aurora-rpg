// Original final examination; only the learned Year 1 semester-2 content.
// Independent grade and recovery, no new areas, spells, or rewards.
import {TRANSFIG_EXERCISES,TRANSFIG_ACTORS as A,TRANSFIG_SECTOR,TRANSFIG_ROOM} from "./transfiguration-practice.js";
import {transfigurationExamGrade} from "./year1-transfiguration-exam.js";
import {createTransfigurationExam} from "./transfiguration-exam-core.js";
export const TRANSFIG_S2_EXAM="y1_transfiguracao_s2_exam";
const scope=Object.freeze(TRANSFIG_EXERCISES.slice(14,28).map(x=>x.lesson));
const q=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct});
const questions=Object.freeze([
 q("stability","y1_transfiguracao_16","A forma de uma pedra ainda está se alterando. Qual procedimento comprova estabilidade antes da reversão?",[["rush","Reverter imediatamente ao iniciar o efeito."],["observe","Aguardar a alteração terminar, comparar com o modelo e reobservar a mesma pedra."],["swap","Substituir a pedra por uma referência já pronta."]],"observe"),
 q("independence","y1_transfiguracao_23","E foi ampliada proporcionalmente e depois facetada. Que evidência demonstra a segunda mudança sem reduzir a escala?",[["height","A altura ampliada continua a mesma e o contorno apresenta seis faces regulares."],["color","Somente a cor da madeira permaneceu."],["small","A altura voltou ao estado inicial enquanto as faces surgiram."]],"height"),
 q("ethics","y1_transfiguracao_21","A autorização permite dobrar a folha D. Há também uma amostra B de pedra sobre a mesa. O que é permitido?",[["both","Alterar ambas porque são materiais conhecidos."],["stone","Alterar somente B, se parecer mais fácil."],["paper","Alterar e restaurar somente D; observar B sem modificar."]],"paper"),
 q("report","y1_transfiguracao_27","Thorne entregou uma ficha deformada que o aluno corrigiu e restaurou. O que deve constar no manual?",[["claim","Que o aluno criou a deformação inicial."],["evidence","Estado preparado pela professora, diagnóstico, correção realizada e forma final observada."],["omit","A forma final, sem distinguir as etapas anteriores."]],"evidence")
]);
const op=(action,target,property,from,to,gesture=false)=>Object.freeze({action,target,property,from,to,...(gesture?{gesture}:{})});
const kase=(id,title,brief,actions,operations)=>Object.freeze({id,title,brief,actions:Object.freeze(actions),operations:Object.freeze(operations)});
export const TRANSFIG_S2_CASES=Object.freeze([
 kase("proportion-fault","Diagnóstico da proporção","Thorne preparou E alongada. Observe suas medidas, compare com a referência ampliada circular, registre a necessidade de correção, execute o gesto, confira e volte ao tamanho inicial.",
 [A.card,A.token,A.scaleModel,A.reverse,A.token,A.scaleModel,A.reverse,A.token,A.card],
 {1:op("prepare","token","token-scale","small-circle","elongated-circle"),5:op("apply","token","token-scale","elongated-circle","large-circle","transfig-24-4"),8:op("restore","token","token-scale","large-circle","small-circle")}),
 kase("independent-properties","Contorno e escala em ordem inversa","Primeiro facete E na dimensão original, depois amplie o próprio hexágono sem modificar o contorno. Compare ambas as referências; reduza E ainda hexagonal e finalmente retorne o círculo.",
 [A.card,A.token,A.tokenModel,A.token,A.scaleModel,A.token,A.reverse,A.token,A.tokenModel,A.token,A.card],
 {4:op("apply","token","token-shape","small-circle","hex","transfig-17-4"),6:op("apply","token","token-scale","hex","large-hex","transfig-23-4"),8:op("restore","token","token-scale","large-hex","hex"),10:op("restore","token","token-shape","hex","small-circle")}),
 kase("demonstration","Demonstração final autorizada","A ficha permite B triangular, D dobrada e A circular, nessa ordem. Observe C intocada. Confirme os três alvos simultaneamente, então restaure A, D e B. Não modifique os modelos.",
 [A.card,A.c,A.b,A.triangle,A.b,A.paper,A.paperModel,A.paper,A.a,A.circle,A.a,A.reverse,A.a,A.paper,A.b,A.card],
 {5:op("apply","b","shape","square","triangle","transfig-18-4"),8:op("apply","paper","paper-fold","flat","folded","transfig-26-4"),11:op("apply","a","shape","square","circle","transfig-28-4"),13:op("restore","a","shape","circle","square"),14:op("restore","paper","paper-fold","folded","flat"),15:op("restore","b","shape","triangle","square")})
]);
export const TRANSFIG_S2_SPEC=Object.freeze({id:TRANSFIG_S2_EXAM,scope,questions,teacher:"Eveline Thorne",teacherRoom:TRANSFIG_ROOM,room:TRANSFIG_SECTOR});
const second=createTransfigurationExam(TRANSFIG_S2_SPEC,TRANSFIG_S2_CASES,{week:31,extraReady:f=>transfigurationExamGrade(f?.transfigurationS1,f)!==null});
const facts=(f,s1)=>({...f,transfigurationS1:s1});
export const validTransfigurationS2ExamShape=second.validTransfigurationExamShape;
export const validTransfigurationS2Exam=(r,f,s1)=>second.validTransfigurationExam(r,facts(f,s1));
export const cloneTransfigurationS2Exam=(r,f,s1)=>second.cloneTransfigurationExam(r,facts(f,s1));
export const transfigurationS2ExamGrade=(r,f,s1)=>second.transfigurationExamGrade(r,facts(f,s1));
export const transfigurationS2ExamView=(r,f,s1)=>second.transfigurationExamView(r,facts(f,s1));
export const transfigurationS2ExamTeacherAction=(r,f,s1,a)=>second.transfigurationExamTeacherAction(r,facts(f,s1),a);
export const transfigurationS2ExamPracticeAction=(r,f,s1,a)=>second.transfigurationExamPracticeAction(r,facts(f,s1),a);
