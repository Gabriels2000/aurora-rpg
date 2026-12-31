// Bellamy's original, silent visual examination. No audio, pitches, timings,
// imported music, inventory rewards, new permissions, or additional meshes.
import {createRhythmExam} from "./rhythm-exam-core.js";
import {VISUAL_RHYTHM_IDS,VISUAL_RHYTHM_ROOM,VISUAL_RHYTHM_SECTOR} from "./visual-rhythm-practice.js";
export const RHYTHM_S1_EXAM="y1_musica_arcana_s1_exam";
const q=(id,lesson,prompt,options,correct)=>({id,lesson,prompt,options:options.map(([id,label])=>({id,label})),correct});
const questions=[
 q("duration","y1_musica_arcana_04","Uma faixa tem quatro casas, mas a terceira ficha possui dois círculos. Como o escriba preserva o registro?",[["split","Dividir a ficha em duas casas"],["group","Conservar a ficha dupla em uma única casa"],["drop","Omitir a casa seguinte"]],"group"),
 q("motif","y1_musica_arcana_11","Uma semente ◇ ○○ deve ocupar quatro casas pela repetição do par. Qual é a composição?",[["a","◇ ○○ ○○ ◇"],["b","◇ ◇ ○○ ○○"],["c","◇ ○○ ◇ ○○"]],"c"),
 q("variation","y1_musica_arcana_12","A regra pede trocar apenas o círculo por losango, deixando todas as outras casas intactas. Em — ○ ○○ ◇, qual variação é válida?",[["a","— ◇ ○○ ◇"],["b","◇ — ○○ ◇"],["c","— ○○ ◇ ○"]],"a"),
 q("direction","y1_musica_arcana_14","A pauta ○○ ◇ — tem seta para a esquerda. Como deve ser lida?",[["a","○○ ◇ —"],["b","◇ — ○○"],["c","— ◇ ○○"]],"c")
];
const cases=[
 {id:"catalogue",title:"Conjunto de cartões numerados",mode:"sort",clue:"Ordene pelas marcas 1 → 5",source:["double","diamond","pause","circle","diamond"],labels:[4,2,3,1,5],expected:["circle","diamond","pause","double","diamond"]},
 {id:"variation",title:"Variação de quatro casas",mode:"variation",clue:"Troque ○ ↔ ◇",source:["diamond","double","pause","circle"],expected:["circle","double","pause","diamond"]},
 {id:"score",title:"Pauta gráfica colorida",mode:"color",clue:"Leia da direita ← esquerda",source:["circle","double","diamond","pause","circle"],expected:["circle","pause","diamond","double","circle"]}
];
export const RHYTHM_S1_SPEC=Object.freeze({id:RHYTHM_S1_EXAM,teacher:"Lucien Bellamy",room:VISUAL_RHYTHM_SECTOR,teacherRoom:VISUAL_RHYTHM_ROOM,scope:Object.freeze(VISUAL_RHYTHM_IDS.slice(0,14))});
const first=createRhythmExam(RHYTHM_S1_SPEC,questions,cases,{week:15,feedback:"A avaliação guarda a melhor nota. Revise numeração, variação, direção e comparação por posição antes de recuperar."});
export const {validRhythmExamShape,validRhythmExam,cloneRhythmExam,rhythmExamGrade,rhythmExamView,rhythmExamTeacherAction,rhythmExamPracticeAction}=first;

// Semester 2 begins after the canonical 16-week first semester (week 17).
// The canon defines a 0–100 scale, not an automatic pass threshold;
// require an actual submitted assessment without inventing a minimum grade.
export const RHYTHM_S2_IDS=Object.freeze(VISUAL_RHYTHM_IDS.slice(14));
export function rhythmS2Allowed(id,exam,facts){
 if(!/^y1_musica_arcana_(1[5-9]|2[0-8])$/.test(id??""))return true;
 return Math.floor(((facts?.actionDay??2)-2)/7)+1>=17&&rhythmExamGrade(exam,facts)!==null;
}
export function rhythmS2RecordsAuthorized(progress,exam,facts){
 return !RHYTHM_S2_IDS.some((id,i)=>(progress?.records?.[id]?.stage??0)>0||(progress?.visualRhythm?.steps?.[i+14]??0)>0)||rhythmS2Allowed(RHYTHM_S2_IDS[0],exam,facts);
}
export function recoverRhythmS2(progress,exam,facts){
 if(rhythmS2RecordsAuthorized(progress,exam,facts))return progress;
 const records={...progress.records};for(const id of RHYTHM_S2_IDS)delete records[id];
 return {...progress,records,...(progress.visualRhythm?{visualRhythm:{...progress.visualRhythm,steps:progress.visualRhythm.steps.slice(0,14)}}:{})};
}
