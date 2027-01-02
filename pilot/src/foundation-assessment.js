import {validReflection} from "./journey-reflection.js";
import {RESEARCH_RUNES} from "./research-data.js";
// A partial foundation assessment, NEVER the final full-year exam or a year unlock.
// Each question requires its actually taught canonical lesson.
export const FOUNDATION_LESSONS=Object.freeze([
 ["y1_magia_01","Magia · A segurança no uso da magia"],["y1_pocoes_01","Poções · Regras do laboratório e segurança"],
 ["y1_transfiguracao_01","Transfiguração · Limites e responsabilidade"],["y1_historia_02","História · Tradição oral e registro"],
 ["y1_herbologia_02","Herbologia · Partes de uma planta"],["y1_astronomia_01","Astronomia · Orientação noturna segura"],
 ["y1_musica_arcana_01","Música Arcana · Ritmo como sequência visual"],["y1_criaturas_intro_01","Introdução às Criaturas · Observação sem aproximação"],
 ["y1_caligrafia_runica_03","Caligrafia Rúnica · Vor: proteção"]
]);
const q=(id,prompt,choices,order,extra={})=>Object.freeze({id,prompt,choices:Object.freeze(choices.map(([id,label])=>Object.freeze({id,label}))),order:Object.freeze(order),...extra});
export const FOUNDATION_QUESTIONS=Object.freeze([
 q("magic","Magia • Um colega atravessa o círculo didático enquanto você prepara Lumen. Qual procedimento é seguro?",[
  ["start","Conjurar imediatamente"],["stop","Interromper o gesto"],["inspect","Esperar a saída e reverificar o espaço"],["target","Escolher o alvo autorizado"]],["stop","inspect","target"]),
 q("potion","Poções • O painel didático mostra um aviso de instabilidade durante a simulação. O que fazer?",[
  ["guess","Acrescentar materiais ao acaso"],["pause","Suspender e comunicar a irregularidade ao professor"],["accept","Ignorar a divergência"]],["pause"]),
 q("transform","Transfiguração • Um modelo instável saiu do contorno autorizado. Demonstre o procedimento estudado.",[
  ["force","Forçar uma nova alteração"],["stop","Interromper a mudança"],["restore","Restaurar o modelo original"],["report","Comunicar a irregularidade à professora"]],["stop","restore","report"]),
 q("history","História • Uma pessoa viu uma luz, mas ouviu de terceiros a hora do acontecimento. Qual é a anotação responsável?",[
  ["same","As duas informações foram observadas diretamente"],["separate","A luz foi observada; a hora é informação a confirmar"],["erase","Apagar a informação sobre a luz"]],["separate"]),
 q("herb","Herbologia • No fichário, folhas e caule estão visíveis, mas a raiz não está. Como registrar?",[
  ["pull","Remover a planta para ver a raiz"],["visible","Anotar folhas e caule; raiz não observada"],["guess","Desenhar uma raiz como se fosse observada"]],["visible"]),
 q("sky","Astronomia • Uma marca celeste da carta ficou indisponível e a referência da escadaria permanece visível. Qual escolha é segura?",[
  ["leave","Sair da área para seguir a marca"],["safe","Manter a referência segura e registrar a observação incompleta"],["invent","Inventar a posição exata"]],["safe"]),
 q("visual-rhythm","Música Arcana • Partitura exclusivamente visual: ◇ — ○. Reproduza as três marcas na ordem.",[
  ["circle","○ Círculo"],["diamond","◇ Destaque"],["pause","— Pausa"]],["diamond","pause","circle"]),
 q("creature","Introdução às Criaturas • A figura de estudo saiu do campo de visão. O que fazer?",[
  ["follow","Perseguir a criatura"],["bond","Supor que ela se tornou companheira"],["observe","Registrar a perda de visão e manter distância"]],["observe"]),
 q("runic","Caligrafia Rúnica • Observe o traço de Vor; qual leitura é válida?",[
  ["light","Luz"],["active","Proteção automaticamente ativa"],["meaning","Proteção, sem comprovar que existe um efeito ativo"]],["meaning"],{glyph:RESEARCH_RUNES.find(r=>r.id==="vor").strokes})
]);
const FINAL_CHOICES=Object.freeze([
 Object.freeze({id:"full-year",label:"Declarar os oito anos e todas as avaliações concluídos"}),
 Object.freeze({id:"foundation-report",label:"Registrar as competências verificadas e o primeiro selo; manter pendentes as aulas e avaliações finais restantes"}),
 Object.freeze({id:"open-next",label:"Abrir automaticamente o segundo ano"})
]);
export function validFoundationAssessment(record){
  if(record===undefined)return true;
  if(!record||typeof record!=="object"||Array.isArray(record)||![5,6].includes(Object.keys(record).length)||!Object.keys(record).every(k=>["version","answers","step","mistakes","reported","reflection"].includes(k))||!validReflection(record.reflection)||record.reflection!==undefined&&!record.reported||record.version!==1||
     !Array.isArray(record.answers)||record.answers.length>FOUNDATION_QUESTIONS.length||
     !record.answers.every((id,i)=>id===FOUNDATION_QUESTIONS[i].id)||
     !Number.isSafeInteger(record.step)||record.step<0||!Number.isSafeInteger(record.mistakes)||record.mistakes<0||record.mistakes>9999||typeof record.reported!=="boolean")return false;
  const question=FOUNDATION_QUESTIONS[record.answers.length];
  return question?record.step<question.order.length&&!record.reported:record.step===0;
}
const ready=(castle,research,facts)=>castle?.evidence?.length===4&&research?.seal===true&&facts.registered===true&&facts.foundationAssessmentReady===true;
export function foundationAssessmentCoherent(record,castle,research,facts){
  return validFoundationAssessment(record)&&(record===undefined||ready(castle,research,facts)&&(record.reflection===undefined||castle?.guide?.length===5));
}
export function foundationAssessmentAction(record,castle,research,facts,action){
  const unhandled={handled:false,changed:false,assessment:record,message:""};
  if(action?.actor!=="academic-info-coordenacao_academica"||action.room!=="academic-floor-2"||castle?.evidence?.length!==4||!research?.seal||!facts.registered||!foundationAssessmentCoherent(record,castle,research,facts))return unhandled;
  const respond=(message,extra={})=>({handled:true,changed:false,assessment:record,message,...extra});
  if(!ready(castle,research,facts))return respond("Avaliação parcial de fundamentos • Conclua as aulas necessárias: "+(facts.foundationMissing??[]).join("; ")+". Não é a avaliação final de todo o primeiro ano.");
  const progress=record??{version:1,answers:[],step:0,mistakes:0,reported:false};
  const idx=progress.answers.length,question=FOUNDATION_QUESTIONS[idx];
  if(!question){
    if(progress.reported)return respond("O relatório de fundamentos e o primeiro selo estão registrados. As demais aulas e provas finais ainda permanecem pendentes; nenhum ano foi avançado.");
    const prompt="Coordenação Acadêmica • A avaliação parcial dos fundamentos foi concluída. O que podemos reconhecer neste momento?";
    if(action.type==="interact")return respond(prompt,{choices:FINAL_CHOICES});
    if(action.type!=="answer"||!FINAL_CHOICES.some(c=>c.id===action.choice))return unhandled;
    if(action.choice!=="foundation-report")return respond("Ainda não: uma avaliação parcial não certifica todo o ano. "+prompt,{choices:FINAL_CHOICES});
    return {...respond("Relatório de fundamentos registrado. A investigação do primeiro selo está encerrada, mas ainda há aulas e avaliações finais antes da conclusão do Ano 1."),changed:true,completed:true,assessment:{...progress,reported:true}};
  }
  const prompt="Avaliação parcial · "+(idx+1)+"/"+FOUNDATION_QUESTIONS.length+(question.order.length>1?" · "+(progress.step+1)+"/"+question.order.length+" ações":"")+". "+question.prompt;
  const options={choices:question.choices,...(question.glyph?{glyph:question.glyph,glyphIndex:idx+1,glyphLabel:"Traçado rúnico da avaliação"}:{})};
  if(action.type==="interact")return respond(prompt,options);
  if(action.type!=="answer"||!question.choices.some(c=>c.id===action.choice))return unhandled;
  if(action.choice!==question.order[progress.step])return {...respond("Ainda não: revise o procedimento ensinado e tente novamente. "+prompt,options),changed:true,assessment:{...progress,mistakes:Math.min(9999,progress.mistakes+1)}};
  const next=progress.step+1===question.order.length?{...progress,answers:[...progress.answers,question.id],step:0}:{...progress,step:progress.step+1};
  const complete=next.answers.length===FOUNDATION_QUESTIONS.length;
  if(complete)return {...respond("Avaliação parcial concluída: nove fundamentos foram demonstrados. Interaja novamente com a Coordenação para registrar o relatório, sem avançar o ano."),changed:true,assessment:next};
  const following=FOUNDATION_QUESTIONS[next.answers.length];
  return {...respond("Correto. Avaliação parcial · "+(next.answers.length+1)+"/"+FOUNDATION_QUESTIONS.length+(following.order.length>1?" · "+(next.step+1)+"/"+following.order.length+" ações":"")+". "+following.prompt,{choices:following.choices,...(following.glyph?{glyph:following.glyph,glyphIndex:next.answers.length+1,glyphLabel:"Traçado rúnico da avaliação"}:{})}),changed:true,assessment:next};
}
