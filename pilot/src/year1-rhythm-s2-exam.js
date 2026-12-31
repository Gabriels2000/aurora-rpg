// Bellamy's independent second-semester assessment: strictly silent visual
// composition and actual panel interactions, not music notation or playback.
import {VISUAL_RHYTHM_IDS,VISUAL_RHYTHM_SECTOR,VISUAL_RHYTHM_ROOM} from "./visual-rhythm-practice.js";
import {rhythmExamGrade} from "./year1-rhythm-exam.js";
import {createRhythmExam} from "./rhythm-exam-core.js";
export const RHYTHM_S2_EXAM="y1_musica_arcana_s2_exam";
export const RHYTHM_S2_SPEC=Object.freeze({id:RHYTHM_S2_EXAM,teacher:"Lucien Bellamy",room:VISUAL_RHYTHM_SECTOR,teacherRoom:VISUAL_RHYTHM_ROOM,scope:Object.freeze(VISUAL_RHYTHM_IDS.slice(14,28))});
const q=(id,lesson,prompt,options,correct)=>({id,lesson,prompt,options:options.map(([id,label])=>({id,label})),correct});
const questions=[
 q("blocks","y1_musica_arcana_15","A = — ◇; B = ○ ○○. Qual arranjo conserva B → A → B?",[["a","○ ○○ — ◇ ○ ○○"],["b","— ◇ ○ ○○ — ◇"],["c","○ — ○○ ◇ ○ ○○"]],"a"),
 q("legibility","y1_musica_arcana_23","A régua ○ ◇ ○○ — precisa trocar as casas 1 e 4. Qual revisão preserva as outras?",[["a","— ○○ ◇ ○"],["b","— ◇ ○○ ○"],["c","○ — ○○ ◇"]],"b"),
 q("panel","y1_musica_arcana_24","A quarta casa está marcada como pausa dentro de uma pauta de seis. Qual ação mantém a sincronia visual?",[["a","Omitir a quarta casa"],["b","Avançar ao perceber o brilho"],["c","Registrar a pausa na quarta casa antes de avançar"]],"c"),
 q("frame","y1_musica_arcana_28","Núcleo ◇ ○ —; abra com ○○ e encerre com ◇. Qual composição é completa?",[["a","○○ ◇ ○ — ◇"],["b","◇ ○ — ○○ ◇"],["c","○○ ◇ ○ ◇"]],"a")
];
const cases=[
 {id:"combine",title:"Composição por blocos e molduras",mode:"complete",clue:"B → A; abra ◇, feche ○",source:["circle","pause","double","diamond"],labels:["A","A","B","B"],expected:["diamond","double","diamond","circle","pause","circle"]},
 {id:"revision",title:"Revisão de legibilidade",mode:"final-review",clue:"Troque ○ ↔ ◇ e leia ←",source:["diamond","pause","circle","double","diamond","pause"],expected:["pause","circle","double","diamond","pause","circle"]},
 {id:"register",title:"Apresentação de registro indexado",mode:"register",clue:"Ordene pelos números 1 → 6",source:["double","pause","diamond","circle","pause","diamond"],labels:[3,6,1,4,2,5],expected:["diamond","pause","double","circle","diamond","pause"]}
];
const second=createRhythmExam(RHYTHM_S2_SPEC,questions,cases,{week:31,extraReady:f=>rhythmExamGrade(f?.rhythmS1,f)!==null,feedback:"Revise a composição por blocos, o sentido da leitura e a posição de cada figura; a recuperação preserva a melhor nota."});
const facts=(f,s1)=>({...f,rhythmS1:s1});
export const validRhythmS2ExamShape=second.validRhythmExamShape;
export const validRhythmS2Exam=(r,f,s1)=>second.validRhythmExam(r,facts(f,s1));
export const cloneRhythmS2Exam=(r,f,s1)=>second.cloneRhythmExam(r,facts(f,s1));
export const rhythmS2ExamGrade=(r,f,s1)=>second.rhythmExamGrade(r,facts(f,s1));
export const rhythmS2ExamView=(r,f,s1)=>second.rhythmExamView(r,facts(f,s1));
export const rhythmS2ExamTeacherAction=(r,f,s1,a)=>second.rhythmExamTeacherAction(r,facts(f,s1),a);
export const rhythmS2ExamPracticeAction=(r,f,s1,a)=>second.rhythmExamPracticeAction(r,facts(f,s1),a);
