import {HISTORY_MORE_DOSSIERS,HISTORY_MORE_LESSONS} from "./history-more-lessons.js";
// Year 1 academic exercise only. All records are fictional training examples
// explicitly named in the canon lessons, never new Aurora historical facts.
export const HISTORY_STUDY_IDS=Object.freeze(["y1_historia_01","y1_historia_02","y1_historia_03","y1_historia_05","y1_historia_06",...HISTORY_MORE_LESSONS.map(x=>x.id)]);
export const HISTORY_STUDY_SECTOR="academic-floor-6",HISTORY_STUDY_ROOM="sala_de_estudo_silencioso";
export const HISTORY_STUDY_ACTORS=Object.freeze(["a","b","c","record"].map(k=>"history-study-"+k));
const source=(title,lines)=>Object.freeze({title,lines:Object.freeze(lines)});
const choice=(id,label)=>Object.freeze({id,label});
export const HISTORY_STUDY=Object.freeze([
 Object.freeze({title:"Como estudar fontes mágicas",cards:Object.freeze([
  source("Registro de oficina",["Autoria: arquivista.","Data: dia da atividade.","Procedência: registro de treino.","Anotação contemporânea da cerimônia."]),
  source("Comentário posterior",["Autoria: comentarista.","Data: décadas depois.","Procedência: interpretação de treino.","Comenta a cerimônia registrada."]),
  source("Cópia avulsa",["Autoria: não informada.","Data: não informada.","Procedência: não verificada.","Sem referência ao documento original."])
 ]),question:"Qual fonte oferece o ponto de partida mais verificável para pesquisar quando ocorreu a cerimônia didática?",choices:Object.freeze([choice("c","Cópia avulsa: o suporte parece mais antigo."),choice("a","Registro de oficina: autoria, momento e procedência documentados."),choice("b","Comentário posterior: é necessariamente mais confiável.")]),correct:"a"}),
 Object.freeze({title:"Tradição oral e registro",cards:Object.freeze([
  source("Transcrição de testemunha",["Vi a lanterna acender.","Disseram que foi na terceira hora.","Em outro relato: ouvi o sino.","Recebi a notícia de um visitante."]),
  source("Ficha escrita da oficina",["O sino foi registrado.","A ficha não menciona visitante.","Não registra motivo da visita.","Exemplo didático."]),
  source("Ficha complementar",["O visitante foi confirmado.","Motivo da visita: não consta.","Não estabelece causalidade com o sino.","Exemplo didático."])
 ]),question:"Que conclusão distingue a observação direta, o relato recebido e a confirmação documental?",choices:Object.freeze([choice("cause","A terceira hora e a relação visitante–sino estão comprovadas."),choice("discard","Como as fontes são incompletas, apague o relato."),choice("verify","A luz foi relatada como vista; o sino e o visitante têm registros, mas causa, motivo e horário não estão confirmados.")]),correct:"verify"}),
 Object.freeze({title:"Vestígios da Antiguidade",cards:Object.freeze([
  source("Fragmento · réplica",["Marcas descontínuas e desgaste.","Procedência: ficha de treino A.","Data e autoria desconhecidas.","Não restaurar nem completar marcas."]),
  source("Cerâmica · réplica",["Peça cerâmica de estudo.","Procedência: ficha de achado B.","O contexto está documentado.","O formato isolado não prova origem."]),
  source("Atribuição posterior",["Um comentário sugere um fundador.","Não cita prova de autoria.","Não apresenta data verificável.","Atribuição permanece em estudo."])
 ]),question:"Como deve constar a atribuição do fragmento no registro de conservação?",choices:Object.freeze([choice("hypothesis","Hipótese de autoria a verificar; data desconhecida. A descrição e a procedência da cerâmica permanecem registradas."),choice("claim","Atribuição e data confirmadas pela opinião posterior."),choice("alter","Completar as marcas do fragmento para obter certeza.")]),correct:"hypothesis"}),
 Object.freeze({title:"Objetos históricos e contexto",cards:Object.freeze([
  source("Fivela F-2 · fac-símile",["Catálogo: caixa F-2.","Proveniência vinculada à ficha.","A data da peça não consta."]),
  source("Segunda fivela · fac-símile",["Forma semelhante à primeira.","Etiqueta não vinculada.","Procedência em conferência."]),
  source("Etiqueta avulsa",["Encontrada separadamente.","Refere-se à caixa F-2.","Não identifica a segunda peça."])
 ]),question:"Que registro deve entrar no catálogo didático após conferir as réplicas?",choices:Object.freeze([choice("both","As duas peças pertencem à caixa F-2; data incerta."),choice("linked","A primeira peça tem contexto F-2 documentado; a segunda permanece com procedência não verificada."),choice("label","A etiqueta avulsa confirma a procedência da segunda peça.")]),correct:"linked"}),
 Object.freeze({title:"Cronologia e evidência",cards:Object.freeze([
  source("Ficha da oficina · ciclo 2",["Registro datado: ciclo 2.","Menciona uma reparação.","Não indica quando ocorreu."]),
  source("Cópia · ciclo 5",["Registro datado: ciclo 5.","Cita a ficha da oficina.","Não data a reparação."]),
  source("Testemunho sem data",["Relata entrega antes da cópia.","Data de escrita desconhecida.","Sem documento independente."])
 ]),question:"Qual sequência pode ser sustentada sem converter uma alegação em data?",choices:Object.freeze([choice("events","Reparação e entrega: ciclo 2; cópia: ciclo 5."),choice("equal","Ficha: ciclo 2; cópia e testemunho: ciclo 5."),choice("bounded","Ficha ciclo 2 antes da cópia ciclo 5; entrega apenas relatada e data do testemunho desconhecida.")]),correct:"bounded"}),...HISTORY_MORE_DOSSIERS
]);
const empty=()=>({version:1,observed:HISTORY_STUDY_IDS.map(()=>0),verified:HISTORY_STUDY_IDS.map(()=>false),mistakes:0});
const safeCopy=r=>({version:1,observed:HISTORY_STUDY_IDS.map((_,i)=>r.observed[i]??0),verified:HISTORY_STUDY_IDS.map((_,i)=>r.verified[i]??false),mistakes:r.mistakes});
const count=m=>(m&1?1:0)+(m&2?1:0)+(m&4?1:0);
export function validHistoryStudy(r,records={}){
 const newMastery=HISTORY_STUDY_IDS.slice(3).every((id,i)=>(records[id]?.stage??0)<8||r?.verified?.[i+3]===true);
 return newMastery&&(r===undefined||!!r&&typeof r==="object"&&!Array.isArray(r)&&Object.keys(r).length===4&&r.version===1&&Array.isArray(r.observed)&&[3,5,9,13,19,HISTORY_STUDY_IDS.length].includes(r.observed.length)&&Array.isArray(r.verified)&&r.verified.length===r.observed.length&&r.observed.every((m,i)=>Number.isInteger(m)&&m>=0&&m<=7&&typeof r.verified[i]==="boolean"&&(!r.verified[i]||m===7)&&(!m||records[HISTORY_STUDY_IDS[i]]?.stage>=3))&&Number.isInteger(r.mistakes)&&r.mistakes>=0&&r.mistakes<=9999);
}
export const historyStudyAuthorized=(p,events)=>validHistoryStudy(p?.historyStudy,p?.records)&&(p?.historyStudy===undefined||events?.includes("orientation-first-year")===true);
export function historyStudyView(progress,id){
 const rec=validHistoryStudy(progress?.historyStudy,progress?.records)&&progress?.historyStudy?safeCopy(progress.historyStudy):empty();
 let index=HISTORY_STUDY_IDS.indexOf(id);if(index<0)index=HISTORY_STUDY_IDS.findIndex((l,i)=>progress?.records?.[l]?.stage>=3&&progress.records[l].stage<8&&!rec.verified[i]);
 if(index<0)index=HISTORY_STUDY_IDS.findIndex((l,i)=>progress?.records?.[l]?.stage>=3&&!rec.verified[i]);
 if(index<0)index=Math.max(0,rec.verified.lastIndexOf(true));
 const n=count(rec.observed[index]),done=rec.verified[index],ready=progress?.records?.[HISTORY_STUDY_IDS[index]]?.stage>=3;
 return {...rec,index,id:HISTORY_STUDY_IDS[index],step:n+Number(done),total:4,done,ready,sources:HISTORY_STUDY[index].cards,
  objective:done?"Comparação didática verificada. Conclua a avaliação acadêmica.":!ready?"Estude as três primeiras etapas da aula de História.":n<3?"Leia presencialmente os três documentos ou réplicas nas mesas A, B e C; a ordem é livre ("+n+"/3).":"Compare as três fontes na mesa D, sem extrapolar a evidência."};
}
export function historyStudyLayout(plan){
 if(plan?.id!==HISTORY_STUDY_SECTOR)return null;
 const room=plan.rooms.find(r=>r.id===HISTORY_STUDY_ROOM&&!r.locked);if(!room)return null;
 const desks=plan.props.filter(f=>f.kind==="reading"&&f.x>room.minX&&f.x<room.maxX&&f.z>room.minZ&&f.z<room.maxZ).sort((a,b)=>a.x-b.x||a.z-b.z);if(desks.length!==4)return null;
 const actors=desks.map((f,i)=>({id:HISTORY_STUDY_ACTORS[i],label:i===3?"Mesa D · comparação das fontes":"Mesa "+["A","B","C"][i]+" · documento didático",x:f.x,z:f.z+f.d/2+.64,radius:.72,kind:"history-study",roomId:room.id}));
 return {room,desks,actors};
}
const within=(r,p)=>p.x>=r.minX+.12&&p.x<=r.maxX-.12&&p.z>=r.minZ+.12&&p.z<=r.maxZ-.12;
export function applyHistoryStudyAction(progress,{registered,events,actorId,room,position,layout,isBlocked,type="interact",answer}={}){
 const v=historyStudyView(progress),idx=layout?.actors.findIndex(a=>a.id===actorId)??-1,actor=layout?.actors[idx],fail=message=>({handled:true,changed:false,ok:false,progress,message});
 if(!actor)return {handled:false,changed:false,progress};
 if(!registered||!events?.includes("orientation-first-year")||room!==HISTORY_STUDY_SECTOR||!historyStudyAuthorized(progress,events))return fail("Receba a Orientação Acadêmica antes de consultar as fontes.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||!within(layout.room,position)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente da mesa.");
 const d=Math.hypot(position.x-actor.x,position.z-actor.z);for(let n=1;n<Math.ceil(d/.12);n++){const t=n/Math.ceil(d/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return fail("O obstáculo impede a consulta.");}
 if(!v.ready)return fail(v.objective);
 const exercise=HISTORY_STUDY[v.index],record=safeCopy(v),respond=(message,extra={})=>({handled:true,changed:false,ok:true,progress,message,...extra}),change=(message,extra={})=>respond(message,{changed:true,progress:{...progress,historyStudy:record},...extra});
 if(idx<3){
  if(type!=="interact")return fail("Leia a fonte na mesa correspondente.");
  const card=exercise.cards[idx],text=card.title+" · "+card.lines.join(" ");
  if(v.observed[v.index]&(1<<idx))return respond(text+" Registro já consultado, sem recompensa duplicada.");
  record.observed[v.index]|=1<<idx;return change(text+" "+count(record.observed[v.index])+"/3 fontes observadas.");
 }
 if(v.done)return respond("A comparação está registrada; nenhuma recompensa será duplicada.");
 if(v.observed[v.index]!==7)return fail(v.objective);
 if(type==="interact")return respond(exercise.question,{choices:exercise.choices});
 if(type!=="submit"||!exercise.choices.some(c=>c.id===answer))return fail("Selecione uma interpretação disponível.");
 if(answer!==exercise.correct){record.mistakes=Math.min(9999,record.mistakes+1);return change("A interpretação não corresponde integralmente às fontes. Revise os documentos A, B e C.",{ok:false,choices:exercise.choices});}
 record.verified[v.index]=true;return change("Comparação didática registrada. Não foi acrescentada nenhuma revelação histórica ao cânone.",{completed:true});
}
