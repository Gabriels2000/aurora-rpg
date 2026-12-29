// Lote 7 · apresentação didática da Cerimônia de Seleção.
// Canon houses.json defines values, colors and an influence of choices;
// it does not define a question text or an assignment algorithm. These
// original reflections never score or select a house. The player chooses.
export const CEREMONY_ID="ceremony-selection";
export const CEREMONY_LABEL="Câmara da Cerimônia de Seleção";
export const CEREMONY_HOUSES=Object.freeze([
  Object.freeze({id:"Aurora",name:"Casa Aurora",values:"Descoberta, conhecimento, criatividade e curiosidade",head:"Celestine Arvand",ring:"#FFB84D",accent:"#EAB308",banner:"#315F6B"}),
  Object.freeze({id:"Brumafria",name:"Casa Brumafria",values:"Disciplina, perseverança, estratégia e determinação",head:"Theron Voss",ring:"#81D4FA",accent:"#CFD8DC",banner:"#344F78"}),
  Object.freeze({id:"Raizalta",name:"Casa Raizalta",values:"Natureza, cooperação, equilíbrio e criatividade prática",head:"Lysandra Florent",ring:"#81C784",accent:"#4E7A5B",banner:"#39765E"})
]);
const choice=(id,label,house)=>Object.freeze({id,label,house});
const question=(id,prompt,choices)=>Object.freeze({id,prompt,choices:Object.freeze(choices)});
export const CEREMONY_QUESTIONS=Object.freeze([
  question("curiosity","Ao encontrar algo desconhecido na Academia, o que você deseja cultivar?",[
    choice("explore","Explorar, fazer perguntas e descobrir como funciona.","Aurora"),
    choice("practice","Estudar com disciplina e testar cada etapa com cuidado.","Brumafria"),
    choice("share","Observar o ambiente e aprender junto de outras pessoas.","Raizalta")
  ]),
  question("challenge","Diante de um desafio difícil, qual atitude você quer lembrar?",[
    choice("experiment","Experimentar uma ideia criativa e aprender com o resultado.","Aurora"),
    choice("plan","Organizar um plano, perseverar e melhorar a estratégia.","Brumafria"),
    choice("cooperate","Buscar equilíbrio e cooperar para superar a dificuldade.","Raizalta")
  ]),
  question("community","Que contribuição você gostaria de levar à comunidade escolar?",[
    choice("knowledge","Compartilhar descobertas e despertar a curiosidade.","Aurora"),
    choice("commitment","Cumprir compromissos com determinação e constância.","Brumafria"),
    choice("care","Cuidar da natureza, das pessoas e das soluções práticas.","Raizalta")
  ])
]);
const ids=new Set(CEREMONY_HOUSES.map(h=>h.id));
export const ceremonyHouse=id=>CEREMONY_HOUSES.find(h=>h.id===id)??null;
export const emptyCeremonyProgress=()=>({version:1,answers:[]});
function allLanterns(story){
  return story?.spellUnlocked===true&&Array.isArray(story.litLanterns)&&story.litLanterns.length===3&&["lantern1","lantern2","lantern3"].every(id=>story.litLanterns.includes(id));
}
export function canEnterCeremony(story){
  return story?.questStep===5&&story.selectedHouse==null&&story.registration===0&&allLanterns(story);
}
function structurallyValid(value){
  return !!value&&value.version===1&&Array.isArray(value.answers)&&value.answers.length<=CEREMONY_QUESTIONS.length&&
    value.answers.every((id,i)=>typeof id==="string"&&CEREMONY_QUESTIONS[i].choices.some(c=>c.id===id));
}
export function isCeremonyProgressValid(value,story){
  if(value===undefined)return true; // Older Aurora.1 records have no reflection.
  if(!structurallyValid(value))return false;
  if(value.answers.length===0)return true;
  if(canEnterCeremony(story))return true;
  return story?.questStep===6&&ids.has(story.selectedHouse)&&allLanterns(story)&&value.answers.length===3;
}
export function normalizeCeremonyProgress(value,story){
  return isCeremonyProgressValid(value,story)&&structurallyValid(value)
    ?{version:1,answers:[...value.answers]}:emptyCeremonyProgress();
}
export function nextCeremonyQuestion(progress){
  return structurallyValid(progress)?CEREMONY_QUESTIONS[progress.answers.length]??null:null;
}
export function answerCeremony(progress,story,id){
  const question=nextCeremonyQuestion(progress);
  if(!canEnterCeremony(story)||!question||!question.choices.some(c=>c.id===id))return {changed:false,progress};
  return {changed:true,progress:{version:1,answers:[...progress.answers,id]}};
}
export function canChooseCeremonyHouse(progress,story,id){
  return canEnterCeremony(story)&&structurallyValid(progress)&&progress.answers.length===3&&ids.has(id);
}
export function ceremonyRings(progress){
  return CEREMONY_QUESTIONS.map((q,i)=>{
    const answer=structurallyValid(progress)?q.choices.find(c=>c.id===progress.answers[i]):null;
    return answer?{active:true,color:ceremonyHouse(answer.house).ring,house:answer.house}:{active:false,color:"#75929B",house:null};
  });
}
