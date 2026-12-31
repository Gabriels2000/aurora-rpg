// Lote 7 · apresentação didática da Cerimônia de Seleção.
// Canon houses.json defines values, colors and an influence of choices;
// it does not define a question text or an assignment algorithm. These
// original reflections suggest a compatible house without making the final
// selection. The player explicitly chooses; old answer IDs remain valid.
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
  question("curiosity","Você encontra uma passagem desconhecida e um livro que ninguém conseguiu decifrar. O que faz primeiro?",[
    choice("share","Reúno colegas com habilidades diferentes; buscamos uma maneira segura de investigar juntos.","Raizalta"),
    choice("explore","Examino os símbolos e proponho uma hipótese que ainda não foi tentada.","Aurora"),
    choice("practice","Registro o que já sabemos e preparo um método cuidadoso para testar cada pista.","Brumafria")
  ]),
  question("challenge","Durante uma aula prática, sua primeira tentativa falha. Você tem pouco tempo para encontrar uma solução. Qual atitude lhe vem naturalmente?",[
    choice("plan","Divido o problema em etapas e insisto, corrigindo cada erro até dominar a técnica.","Brumafria"),
    choice("cooperate","Escuto quem está ao meu lado e ajusto a solução às necessidades de todo o grupo.","Raizalta"),
    choice("experiment","Mudo a forma de pensar o desafio e testo uma abordagem nova, observando o resultado.","Aurora")
  ]),
  question("community","Quando terminar seus estudos, qual legado você mais gostaria de deixar na Academia?",[
    choice("knowledge","Uma descoberta que abra novos caminhos e inspire quem vier depois.","Aurora"),
    choice("care","Uma comunidade mais unida, capaz de cuidar de suas pessoas e do mundo natural.","Raizalta"),
    choice("commitment","Uma conquista difícil, alcançada com constância, que mostre aos outros o valor da perseverança.","Brumafria")
  ])
]);
const affinities=Object.freeze({
 Aurora:"curiosidade, conhecimento e criatividade",
 Brumafria:"disciplina, perseverança e estratégia",
 Raizalta:"cooperação, equilíbrio e cuidado"
});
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

// A correspondência narrativa é determinística, nunca uma atribuição
// automática. Quando cada resposta aponta para uma casa, a última pergunta
// expressa a prioridade de longo prazo e orienta a recomendação de empate.
export function ceremonyRecommendation(progress){
  if(!structurallyValid(progress)||progress.answers.length!==CEREMONY_QUESTIONS.length)return null;
  const choices=CEREMONY_QUESTIONS.map((q,i)=>q.choices.find(c=>c.id===progress.answers[i]));
  const counts=Object.fromEntries(CEREMONY_HOUSES.map(h=>[h.id,choices.filter(c=>c.house===h.id).length]));
  const max=Math.max(...Object.values(counts)),tie=max===1;
  const id=tie?choices.at(-1).house:CEREMONY_HOUSES.find(h=>counts[h.id]===max).id;
  const house=ceremonyHouse(id);
  return {id,house,counts,tie,reason:tie?
    "Suas reflexões se equilibram entre as três casas. Sua prioridade de legado aponta para "+affinities[id]+".":
    "Suas escolhas se aproximam sobretudo de "+affinities[id]+". A Bacia reconhece essa afinidade."};
}
