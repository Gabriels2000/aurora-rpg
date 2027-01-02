// Derive the selector from validated *existing* progress. The selected spell
// is a session UI preference, never a reward or an additional save record.
import {normalizeLessonProgress,lessonRecord} from "./lesson-engine.js";
import {PRACTICE_STATIONS,practiceCoherent} from "./practice-progress.js";
const define=(id,key,name,shortName,color,lesson,scope)=>Object.freeze({id,key,name,shortName,color,lesson,scope});
export const QUICK_SPELLS=Object.freeze([
 define("lumen","1","Lumen","Lumen","#ffcf76",null,"Luz na varinha; objetos e inscrições somente nos alvos autorizados."),
 define("clarus","2","Clarus","Clarus","#9be5ff","y1_magia_10","Nitidez na varinha; inscrições reveladas somente quando autorizadas."),
 ...PRACTICE_STATIONS.map((s,i)=>define(s.spell,String((i+3)%10),s.name,s.spell==="aqua"?"Aqua":s.spell==="flamma_minor"?"Flamma":s.spell==="aeris_levitas"?"Aeris":s.spell==="custodia_minor"?"Custodia":s.spell==="refectio_minor"?"Refectio":s.name,s.color,s.lesson,s.spell==="refectio_minor"?"Reconstrução de fragmentos autorizados: disco de treino e rosácea de leitura do salão. Não altera selos, portas ou pessoas.":s.spell==="custodia_minor"?"Película temporária nos objetos didáticos autorizados: treino, conservação no salão e simulacro da Enfermaria. Não protege o personagem nem pessoas.":s.spell==="sphaera"?"Estabilização somente em modelos didáticos autorizados: treino e aferidor da Galeria de Clubes.":s.spell==="aeris_levitas"?"Elevação e retorno de fichas autorizadas: aro de treino e aferidor da Galeria de Clubes.":s.spell==="flamma_minor"?"Indicador arcano fictício somente nas placas autorizadas: treino e mostrador da Galeria de Clubes.":"Primeiro demonstre no alvo supervisionado; depois procure objetos compatíveis na Academia."))
]);
export const quickSpellById=id=>QUICK_SPELLS.find(s=>s.id===id)??null;
export const quickSpellByKey=key=>QUICK_SPELLS.find(s=>s.key===key)??null;
export function quickSpellAvailability(state={}){
 const lessonProgress=normalizeLessonProgress(state.lessonProgress);
 const practiceLessons=PRACTICE_STATIONS.filter(s=>lessonRecord(lessonProgress,s.lesson)?.completed).map(s=>s.spell);
 const coherent=practiceCoherent(state.spellPractice,{registered:state.registered===true, accessEvents:Array.isArray(state.accessEvents)?state.accessEvents:[],practiceLessons});
 return QUICK_SPELLS.map(spell=>{
  if(!state.spellUnlocked)return {...spell,status:"locked"};
  if(spell.id==="lumen")return {...spell,status:"learned"};
  if(spell.id==="clarus")return {...spell,status:state.registered===true&&lessonRecord(lessonProgress,spell.lesson)?.completed?"learned":"locked"};
  const trained=state.registered===true&&practiceLessons.includes(spell.id);
  const demonstrated=trained&&coherent&&state.spellPractice?.completed.includes(spell.id);
  return {...spell,status:demonstrated?"learned":trained?"practice_pending":"locked"};
 });
}
export const learnedQuickSpells=state=>quickSpellAvailability(state).filter(s=>s.status==="learned");
export function normalizeActiveQuickSpell(id,learned){
 return learned.some(s=>s.id===id)?id:learned[0]?.id??null;
}
