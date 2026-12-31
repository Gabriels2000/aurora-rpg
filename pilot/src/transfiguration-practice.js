// Four original Year-1 supervised form exercises from the canonical lessons.
// This practice is deliberately outside the ten-spell curriculum: no spell,
// full lesson, currency, year advancement or permission is awarded here.
import {GESTURE_PATTERNS,evaluateLessonGesture} from "./lesson-gesture.js";
export const TRANSFIG_PRECISION_PATTERN=Object.freeze({...GESTURE_PATTERNS["transfig-13-4"],heading:"Eveline Thorne · precisão do gesto",instruction:"Trace a curva contínua na ficha A. Só um gesto verificado modifica a própria madeira."});
export const TRANSFIG_SECTOR="academic-floor-4",TRANSFIG_ROOM="sala_de_demonstracoes";
export const TRANSFIG_ACTORS=Object.freeze({card:"form-study-card",a:"form-study-a",b:"form-study-b",c:"form-study-c",circle:"form-study-circle-a",diamond:"form-study-diamond-b",triangle:"form-study-triangle-b",decoy:"form-study-diamond-c",reverse:"form-study-reverse-b",paper:"form-study-paper",paperModel:"form-study-paper-model",token:"form-study-token",tokenModel:"form-study-token-model",scaleModel:"form-study-scale-model"});
const A=TRANSFIG_ACTORS;
const define=(n,title,target,original,destination,model,material,reverse=false)=>Object.freeze({
 lesson:"y1_transfiguracao_"+String(n).padStart(2,"0"),title,target,original,destination,model,material,reverse,
 actions:Object.freeze([A.card,A[target],model,...(reverse?[A.reverse]:[]),A[target],A[target],A.card]),
 applyStep:reverse?5:4,restoreStep:reverse?6:5
});
// Course maps record actual operations keyed by the completed physical
// step. A teacher-prepared example and a player's operation are distinct.
const op=(action,target,property,from,to,gesture=false)=>Object.freeze({action,target,property,from,to,...(gesture?{gesture}:{})});
const course=(n,title,target,original,destination,actions,operations,objectives)=>Object.freeze({
 lesson:"y1_transfiguracao_"+String(n).padStart(2,"0"),title,target,original,destination,property:"course",actions:Object.freeze(actions),operations:Object.freeze(operations),objectives:Object.freeze(objectives)
});
export const TRANSFIG_EXERCISES=Object.freeze([
 define(1,"Limites e responsabilidade","a","square","circle",A.circle,"madeira"),
 define(2,"Forma, matéria e observação","b","triangle","diamond",A.diamond,"pedra"),
 define(3,"Atenção ao objeto-alvo","b","square","diamond",A.diamond,"pedra"),
 define(4,"Correspondência de símbolos","b","square","diamond",A.diamond,"pedra",true),
 Object.freeze({...define(5,"Estabilidade da intenção","a","square","circle",A.circle,"madeira"),stableStep:5,actions:Object.freeze([A.card,A.a,A.circle,A.a,A.reverse,A.a,A.card]),restoreStep:6}),
 Object.freeze({...define(6,"Mudança de propriedade visual","a","square","square",A.c,"madeira"),property:"pigment",stableStep:5,actions:Object.freeze([A.card,A.a,A.c,A.a,A.reverse,A.a,A.card]),restoreStep:6}),
 Object.freeze({...define(7,"Transformação de papel","paper","flat","folded",A.paperModel,"papel"),property:"paper-fold",stableStep:5,actions:Object.freeze([A.card,A.paper,A.paperModel,A.paper,A.reverse,A.paper,A.card]),restoreStep:6}),
 Object.freeze({...define(8,"Transformação de peça pequena","token","small-circle","hex",A.tokenModel,"madeira"),property:"token-shape",stableStep:5,actions:Object.freeze([A.card,A.token,A.tokenModel,A.token,A.reverse,A.token,A.card]),restoreStep:6}),
 Object.freeze({...define(9,"Manter proporções","token","small-circle","large-circle",A.scaleModel,"madeira"),property:"token-scale",stableStep:5,actions:Object.freeze([A.card,A.token,A.scaleModel,A.token,A.reverse,A.token,A.card]),restoreStep:6}),
 course(10,"Retorno à forma original","paper","flat","folded",
  [A.card,A.paper,A.paperModel,A.reverse,A.paper,A.card],
  {1:op("prepare","paper","paper-fold","flat","folded"),5:op("restore","paper","paper-fold","folded","flat")},
  ["Leia a autorização: a folha D já foi dobrada pela professora para o exercício de reversão.","Examine a dobra preparada de D sem alterar nada.","Compare a dobra de referência da mesa oposta.","Confirme a reversão autorizada no marcador lateral.","Restaure D à folha plana. Observe a reversão gradual.","Registre que D voltou ao plano; a referência continua dobrada."]),
 course(11,"Reconhecer transformação incompleta","token","small-circle","hex",
  [A.card,A.token,A.tokenModel,A.reverse,A.token,A.reverse,A.token,A.card],
  {1:op("prepare","token","token-shape","small-circle","partial-hex"),5:op("apply","token","token-shape","partial-hex","hex"),7:op("restore","token","token-shape","hex","small-circle")},
  ["Leia a ficha: Thorne deixou a peça E com contorno incompleto para diagnóstico.","Observe E: parte do contorno ainda é circular.","Compare as seis faces do modelo hexagonal integral.","Confirme a necessidade de correção, não a conclusão, no marcador.","Corrija somente E para completar o hexágono.","Confira que todas as faces agora correspondem à referência.","Restaure a forma circular original.","Registre a diferença entre resultado parcial e resultado completo."]),
 course(12,"Prática com materiais seguros","b","square","diamond",
  [A.card,A.a,A.c,A.b,A.diamond,A.b,A.reverse,A.b,A.card],
  {6:op("apply","b","shape","square","diamond"),8:op("restore","b","shape","diamond","square")},
  ["Leia a ficha: apenas a pedra B está autorizada nesta prática.","Examine a madeira A sem conjurar; ela não é o alvo desta ficha.","Examine o tecido C sem transformá-lo.","Examine a pedra B autorizada.","Compare o modelo losango marcado B.","Aplique o gesto somente à pedra B.","Confira o resultado no marcador, sem modificar madeira ou tecido.","Restaure B à forma inicial.","Registre matéria, contorno, restauração e os dois objetos preservados."]),
 course(13,"Precisão do gesto","a","square","circle",
  [A.card,A.a,A.circle,A.a,A.reverse,A.a,A.card],
  {4:op("apply","a","shape","square","circle",true),6:op("restore","a","shape","circle","square")},
  ["Leia a instrução de precisão: A de madeira exige novo traçado no próprio alvo.","Examine a ficha A e confirme seu estado quadrado.","Examine o modelo circular A.","Na ficha A, reproduza o gesto sem guia. Uma tentativa imprecisa não transforma a ficha.","Confira a forma circular no marcador.","Restaure a forma quadrada.","Registre o gesto confirmado e a forma restaurada."]),
 course(14,"Sequência de transformação","a","square","circle",
  [A.card,A.a,A.circle,A.a,A.b,A.diamond,A.b,A.reverse,A.b,A.a,A.card],
  {4:op("apply","a","shape","square","circle"),7:op("apply","b","shape","square","diamond"),9:op("restore","b","shape","diamond","square"),10:op("restore","a","shape","circle","square")},
  ["Leia a ordem autorizada: primeiro A, depois B; restauração em ordem inversa.","Examine A antes de iniciar.","Localize o modelo circular A.","Transforme A primeiro; B permanece quadrada.","Examine B enquanto A permanece circular.","Compare o losango marcado B.","Transforme B; não restaure A ainda.","Confira as duas formas simultâneas no marcador.","Restaure B primeiro, mantendo A circular.","Restaure A somente após B voltar ao quadrado.","Confirme as duas matérias e formas originais."]),
 course(15,"Comparar antes e depois","token","small-circle","large-circle",
  [A.card,A.token,A.scaleModel,A.token,A.scaleModel,A.reverse,A.token,A.card],
  {4:op("apply","token","token-scale","small-circle","large-circle","transfig-15-4"),7:op("restore","token","token-scale","large-circle","small-circle")},
  ["Leia a ficha de comparação antes/depois.","Observe E circular pequena.","Compare a referência ampliada.","Trace na própria peça E para ampliá-la.","Recompare a peça já ampliada com o modelo.","Confirme as medidas e a madeira no marcador.","Restaure apenas E.","Registre o retorno à escala inicial."]),
 course(16,"Estabilidade por curto período","b","square","diamond",
  [A.card,A.b,A.diamond,A.b,A.reverse,A.diamond,A.b,A.b,A.card],
  {4:op("apply","b","shape","square","diamond","transfig-16-4"),8:op("restore","b","shape","diamond","square")},
  ["Leia a condição de estabilidade.","Observe B quadrada.","Compare o losango B.","Trace a transformação em B.","Só após terminar o efeito, confirme no marcador.","Reobserve a referência imóvel.","Confira B ainda estabilizada no losango.","Somente agora reverta B ao quadrado.","Registre a estabilidade e o retorno."]),
 course(17,"Correção de assimetria","token","small-circle","hex",
  [A.card,A.token,A.tokenModel,A.reverse,A.token,A.tokenModel,A.reverse,A.token,A.card],
  {1:op("prepare","token","token-shape","small-circle","skew-hex"),5:op("apply","token","token-shape","skew-hex","hex","transfig-17-4"),8:op("restore","token","token-shape","hex","small-circle")},
  ["Leia a ficha: E foi preparada com faces desiguais.","Observe a assimetria real de E.","Compare lados do modelo hexagonal regular.","Registre a necessidade de correção.","Trace em E para equilibrar o contorno.","Recompare lados opostos com a referência.","Confirme o resultado regular.","Restaure a peça circular.","Registre a matéria e o retorno."]),
 course(18,"Transfiguração reversível","b","square","triangle",
  [A.card,A.b,A.triangle,A.b,A.reverse,A.b,A.b,A.triangle,A.b,A.reverse,A.b,A.card],
  {4:op("apply","b","shape","square","triangle","transfig-18-4"),6:op("restore","b","shape","triangle","square"),9:op("apply","b","shape","square","triangle","transfig-18-4"),11:op("restore","b","shape","triangle","square")},
  ["Leia a ordem dos dois ciclos.","Observe B quadrada.","Compare o triângulo B.","Trace o primeiro ciclo.","Confirme o primeiro triângulo estabilizado.","Restaure B ao quadrado.","Observe B de novo em condição inicial.","Compare a referência intacta.","Trace o segundo ciclo.","Confirme o segundo triângulo.","Restaure B novamente.","Registre duas reversões completas."]),
 course(19,"Aplicação em objeto cotidiano","paper","flat","folded",
  [A.card,A.paper,A.paperModel,A.paper,A.paperModel,A.reverse,A.paper,A.card],
  {4:op("apply","paper","paper-fold","flat","folded","transfig-19-4"),7:op("restore","paper","paper-fold","folded","flat")},
  ["Leia a finalidade: elevar a folha de demonstração.","Examine D plana e sua extensão.","Compare a dobra de referência.","Trace em D a dobra que eleva seu centro.","Compare a forma elevada de D com a referência.","Confirme a finalidade e a extensão conservada.","Restaure a folha ao plano.","Registre o uso e a reversão."]),
 course(20,"Escolher transformação adequada","a","square","circle",
  [A.card,A.a,A.circle,A.a,A.token,A.scaleModel,A.token,A.reverse,A.token,A.a,A.card],
  {4:op("apply","a","shape","square","circle","transfig-20-4"),7:op("apply","token","token-scale","small-circle","large-circle","transfig-15-4"),9:op("restore","token","token-scale","large-circle","small-circle"),10:op("restore","a","shape","circle","square")},
  ["Leia as duas finalidades autorizadas.","Observe a madeira A quadrada.","Escolha o modelo circular A, não o losango.","Trace a alteração de contorno em A.","Observe E circular pequena enquanto A permanece alterada.","Escolha o modelo ampliado E, não o hexagonal.","Trace somente a ampliação E.","Confirme as duas finalidades simultâneas.","Restaure o tamanho de E primeiro.","Restaure A ao quadrado.","Registre ambas as formas e matérias originais."]),
 course(21,"Limites éticos da prática","paper","flat","folded",
  [A.card,A.a,A.c,A.paper,A.paperModel,A.paper,A.reverse,A.paper,A.card],
  {6:op("apply","paper","paper-fold","flat","folded","transfig-21-4"),8:op("restore","paper","paper-fold","folded","flat")},
  ["Leia a autorização: somente a folha D pode mudar.","Observe a madeira A sem alterá-la.","Examine o tecido C; nenhuma alteração foi autorizada.","Observe a folha D plana.","Consulte o modelo dobrado D.","Trace a dobra apenas em D.","Confirme que a madeira e o tecido permanecem intactos.","Restaure a própria folha.","Registre a finalidade, os limites e o retorno."]),
 course(22,"Prática acompanhada completa","token","small-circle","hex",
  [A.card,A.token,A.tokenModel,A.token,A.paper,A.paperModel,A.paper,A.reverse,A.paper,A.token,A.card],
  {4:op("apply","token","token-shape","small-circle","hex","transfig-22-4"),7:op("apply","paper","paper-fold","flat","folded","transfig-19-4"),9:op("restore","paper","paper-fold","folded","flat"),10:op("restore","token","token-shape","hex","small-circle")},
  ["Leia a ordem: E, D, conferência, D, E.","Observe a peça E circular.","Consulte as faces hexagonais.","Trace a mudança de contorno.","Observe D plana enquanto E está facetada.","Consulte o modelo de papel elevado.","Trace a dobra em D.","Confira os dois resultados estáveis.","Restaure D sem alterar E.","Restaure E circular.","Registre ambas as alterações e reversões."]),
 course(23,"Exercício individual orientado","token","small-circle","large-hex",
  [A.card,A.token,A.scaleModel,A.token,A.tokenModel,A.token,A.reverse,A.token,A.scaleModel,A.token,A.card],
  {4:op("apply","token","token-scale","small-circle","large-circle","transfig-23-4"),6:op("apply","token","token-shape","large-circle","large-hex","transfig-17-4"),8:op("restore","token","token-shape","large-hex","large-circle"),10:op("restore","token","token-scale","large-circle","small-circle")},
  ["Leia as finalidades independentes: ampliar E, facetar E sem diminuir e reverter na ordem inversa.","Observe E em escala inicial.","Consulte a escala proporcional.","Trace a ampliação uniforme.","Consulte o modelo hexagonal sem confundir a escala.","Trace o novo contorno mantendo a escala ampliada.","Compare o contorno hexagonal e a altura ampliada.","Restaure o contorno sem reduzir a escala.","Confirme a escala ainda ampliada.","Restaure o tamanho inicial.","Registre a sequência individual com as duas propriedades."]),
 course(24,"Análise de falhas","token","small-circle","large-circle",
  [A.card,A.token,A.scaleModel,A.reverse,A.token,A.scaleModel,A.reverse,A.token,A.card],
  {1:op("prepare","token","token-scale","small-circle","elongated-circle"),5:op("apply","token","token-scale","elongated-circle","large-circle","transfig-24-4"),8:op("restore","token","token-scale","large-circle","small-circle")},
  ["Thorne preparou E alongada incorretamente; diagnostique as medidas.","Examine o contorno esticado e o apoio firme.","Compare a referência ampliada proporcionalmente.","Registre a largura excessiva como falha.","Trace a correção proporcional.","Recompare largura e profundidade corrigidas.","Confirme a razão restaurada.","Restaure o tamanho inicial.","Registre a diferença real de medidas antes e depois."]),
 course(25,"Revisão de princípios","a","square","circle",
  [A.card,A.a,A.circle,A.a,A.b,A.triangle,A.b,A.c,A.reverse,A.b,A.a,A.card],
  {4:op("apply","a","shape","square","circle","transfig-25-4"),7:op("apply","b","shape","square","triangle","transfig-18-4"),10:op("restore","b","shape","triangle","square"),11:op("restore","a","shape","circle","square")},
  ["Revise matéria, identificação, forma e sequência.","Observe A de madeira.","Compare seu modelo circular.","Trace a alteração de A.","Observe B de pedra sem alterar ainda A.","Selecione o modelo triangular B.","Trace a forma triangular.","Observe C intacto.","Compare A circular e B triangular, materiais conservados.","Restaure B.","Restaure A.","Registre os princípios em ambos os materiais."]),
 course(26,"Demonstração segura","paper","flat","folded",
  [A.card,A.paper,A.paperModel,A.paper,A.reverse,A.paperModel,A.paper,A.paper,A.card],
  {4:op("apply","paper","paper-fold","flat","folded","transfig-26-4"),8:op("restore","paper","paper-fold","folded","flat")},
  ["Defina primeiro a condição de segurança e o apoio.","Examine D plana e a margem livre.","Compare a dobra de referência.","Trace a dobra controlada.","Aguarde a forma assentar antes de continuar.","Recompare a referência imóvel.","Observe D já elevada sem novo gesto.","Restaure D com espaço livre.","Confirme a demonstração segura e o plano final."]),
 course(27,"Registro no manual","b","square","triangle",
  [A.card,A.b,A.triangle,A.reverse,A.b,A.b,A.token,A.tokenModel,A.token,A.reverse,A.token,A.card],
  {1:op("prepare","b","shape","square","triangle"),5:op("restore","b","shape","triangle","square"),9:op("apply","token","token-shape","small-circle","hex","transfig-27-4"),11:op("restore","token","token-shape","hex","small-circle")},
  ["Leia o registro anterior: B foi preparada triangular para reversão.","Observe B triangular.","Confirme a referência triangular.","Registre a forma de partida e a pedra.","Restaure a pedra B.","Confirme a pedra quadrada restaurada.","Registre E circular pequena.","Compare o modelo hexagonal E.","Trace a alteração de E.","Registre a madeira facetada e o modelo intacto.","Restaure E circular.","Feche o registro com estado original, alteração e retorno dos dois materiais."]),
 course(28,"Aplicação final demonstrada","a","square","circle",
  [A.card,A.a,A.circle,A.a,A.b,A.triangle,A.b,A.token,A.scaleModel,A.token,A.paper,A.paperModel,A.paper,A.reverse,A.paper,A.token,A.b,A.a,A.card],
  {4:op("apply","a","shape","square","circle","transfig-28-4"),7:op("apply","b","shape","square","triangle","transfig-18-4"),10:op("apply","token","token-scale","small-circle","large-circle","transfig-15-4"),13:op("apply","paper","paper-fold","flat","folded","transfig-19-4"),15:op("restore","paper","paper-fold","folded","flat"),16:op("restore","token","token-scale","large-circle","small-circle"),17:op("restore","b","shape","triangle","square"),18:op("restore","a","shape","circle","square")},
  ["Leia as quatro finalidades: contorno A, triângulo B, ampliação E e dobra D. Verifique juntas e reverta na ordem inversa.","Examine A quadrada.","Compare o círculo A.","Trace em A.","Examine B quadrada.","Compare o triângulo B.","Trace em B.","Examine E circular pequena.","Compare a escala ampliada.","Trace a ampliação proporcional.","Examine D plana.","Compare a dobra elevada.","Trace a dobra.","Confirme simultaneamente A circular, B triangular, E ampliada e D dobrada.","Restaure D.","Restaure E.","Restaure B.","Restaure A.","Confirme as quatro condições iniciais e finalize o registro."])
]);
const labels={square:"quadrado",circle:"círculo",triangle:"triângulo",diamond:"losango",flat:"folha plana",folded:"dobra central elevada","small-circle":"peça circular pequena",hex:"peça hexagonal","partial-hex":"peça incompletamente hexagonal","skew-hex":"peça hexagonal assimétrica","large-circle":"peça circular ampliada proporcionalmente","large-hex":"peça hexagonal ampliada proporcionalmente","elongated-circle":"peça alongada fora da proporção"};
const ready=(records,id)=>Number.isInteger(records?.[id]?.stage)&&records[id].stage>=(TRANSFIG_EXERCISES.slice(5).some(ex=>ex.lesson===id)?7:3);
export function validTransfigurationPractice(record,records={}){
 const newDone=TRANSFIG_EXERCISES.slice(5).map((spec,i)=>({index:i+5,done:records?.[spec.lesson]?.stage===8}));
 if(record===undefined)return !newDone.some(r=>r.done);
 if(!record||typeof record!=="object"||Array.isArray(record)||Object.keys(record).length!==2||record.version!==1||!Array.isArray(record.steps)||!(record.steps.length>=4&&record.steps.length<=TRANSFIG_EXERCISES.length))return false;
 let started=false;
 for(let i=0;i<record.steps.length;i++){
  const n=record.steps[i],d=TRANSFIG_EXERCISES[i];
  if(!Number.isInteger(n)||n<0||n>d.actions.length||(n>0&&(!ready(records,d.lesson)||i>0&&record.steps[i-1]!==TRANSFIG_EXERCISES[i-1].actions.length)))return false;
  if(n>0)started=true;
 }
 return started&&newDone.every(r=>!r.done||record.steps[r.index]===TRANSFIG_EXERCISES[r.index].actions.length);
}
export const transfigurationPracticeAuthorized=(progress,events)=>validTransfigurationPractice(progress?.transfigurationPractice,progress?.records)&&(progress?.transfigurationPractice===undefined||events?.includes("orientation-first-year")===true);
export function transfigurationPracticeView(progress){
 const record=validTransfigurationPractice(progress?.transfigurationPractice,progress?.records)?progress?.transfigurationPractice:undefined;
 const steps=[...(record?.steps??[]),...Array(TRANSFIG_EXERCISES.length-(record?.steps.length??0)).fill(0)];
 const idx=TRANSFIG_EXERCISES.findIndex((d,i)=>steps[i]<d.actions.length),done=idx<0;
 const spec=done?TRANSFIG_EXERCISES.at(-1):TRANSFIG_EXERCISES[idx],step=done?spec.actions.length:steps[idx],lessonReady=!done&&ready(progress?.records,spec.lesson);
 // A new physical training plate is prepared only after the folio is read.
 // B remains its previous original until a subsequent authorized exercise.
 let shapes={a:"square",b:steps[1]>0&&steps[2]===0?"triangle":"square"};
 if(!done&&!spec.operations&&["a","b"].includes(spec.target)&&step>=spec.applyStep&&step<spec.restoreStep)shapes={...shapes,[spec.target]:spec.destination};
 let tokenState=!done&&!spec.operations&&spec.target==="token"&&step>=spec.applyStep&&step<spec.restoreStep?spec.destination:"small-circle";
 let paperState=!done&&!spec.operations&&spec.property==="paper-fold"&&step>=spec.applyStep&&step<spec.restoreStep?"folded":"flat";
 const pigments={a:!done&&spec.property==="pigment"&&step>=spec.applyStep&&step<spec.restoreStep?"verde":"natural",b:"natural"};
 if(!done&&spec.operations)for(let completed=1;completed<=step;completed++){
   const operation=spec.operations[completed];if(!operation)continue;
   if(operation.target==="paper")paperState=operation.to;
   else if(operation.target==="token")tokenState=operation.to;
   else if(operation.property==="pigment")pigments[operation.target]=operation.to;
   else shapes[operation.target]=operation.to;
 }

 const next=done?null:spec.actions[step],targetLetter=spec.target==="paper"?"D (papel)":spec.target==="token"?"E (peça de madeira)":spec.target.toUpperCase(),modelLabel=labels[spec.destination]+" "+targetLetter;
 let objective;
 if(done)objective=TRANSFIG_EXERCISES.length+" exercícios físicos foram verificados. Nenhum novo feitiço foi concedido.";
 else if(!lessonReady)objective="Conclua "+(spec.property?"o traçado acompanhado e independente":"as três primeiras etapas")+" de "+spec.title+" antes de manipular as fichas.";
 else if(spec.objectives)objective=spec.objectives[step];
 else if(step===0)objective="Leia a autorização de Thorne na ficha da bancada de demonstração.";
 else if(step===1)objective="Examine a ficha "+targetLetter+" ("+labels[spec.original]+" · "+spec.material+").";
 else if(step===2&&spec.property==="token-shape")objective="Examine o modelo hexagonal E na mesa direita; a peça circular deverá conservar a matéria.";
 else if(step===2&&spec.property==="token-scale")objective="Compare a peça ampliada E na outra extremidade da mesa; observe a razão entre largura e altura.";
 else if(step===2&&spec.property==="paper-fold")objective="Examine o modelo de dobra central na mesa direita; a folha D continua plana até o gesto." ;
 else if(step===2&&spec.property==="pigment")objective="Examine a referência de tecido C. A ficha A deverá assumir apenas sua tonalidade verde-petróleo; não transforme a referência.";
 else if(step===2)objective="Localize o cartão de modelo "+modelLabel+" na mesa de estudo.";
 else if(spec.reverse&&step===3)objective="Confirme o marcador de reversão B, na lateral da mesa de demonstração.";
 else if(step===spec.applyStep-1&&spec.property==="token-shape")objective="Transforme apenas E em peça hexagonal, sem trocar madeira por outra matéria.";
 else if(step===spec.applyStep-1&&spec.property==="token-scale")objective="Amplie somente E na mesma proporção em largura e altura. Não altere os modelos.";
 else if(step===spec.applyStep-1&&spec.property==="paper-fold")objective="Aplique somente à folha D, observe a dobra se elevar mantendo a extensão do papel." ;
 else if(step===spec.applyStep-1&&spec.property==="pigment")objective="Altere somente a tonalidade da ficha A. Compare o verde-petróleo com C; o contorno e a madeira permanecem.";
 else if(step===spec.applyStep-1)objective="Aplique somente à ficha "+targetLetter+". Observe a transformação gradual.";
 else if(spec.stableStep&&step===spec.stableStep-1)objective="Confirme no marcador de retorno que a alteração terminou e permanece estável."; 
 else if(step===spec.restoreStep-1)objective="Restaure a ficha "+targetLetter+" à forma original.";
 else objective="Registre a forma e a matéria conservadas na ficha de autorização.";
 return {ready:lessonReady,done,pigments,paperState,tokenState,completed:steps.filter((s,i)=>s===TRANSFIG_EXERCISES[i].actions.length).length,steps:[...steps],index:idx,step,total:spec.actions.length,spec,next,shapes,objective};
}
const within=(r,x,z,m=0)=>x>=r.minX+m&&x<=r.maxX-m&&z>=r.minZ+m&&z<=r.maxZ-m;
export function transfigurationLabLayout(plan){
 if(plan?.id!==TRANSFIG_SECTOR)return null;
 const room=plan.rooms.find(r=>r.id===TRANSFIG_ROOM&&!r.locked);
 if(!room)return null;
 const props=plan.props.filter(f=>within(room,f.x,f.z)),bench=props.find(f=>f.kind==="demo");
 const desks=props.filter(f=>f.kind==="desk").sort((a,b)=>a.x-b.x||a.z-b.z);
 if(!bench||desks.length!==4)return null;
 const [leftNorth,leftSouth,rightNorth,rightSouth]=desks,front=bench.z+bench.d*.5+.58;
 const actor=(id,label,x,z,radius=.56)=>Object.freeze({id,label,x,z,radius,kind:"transfiguration-lab",roomId:TRANSFIG_ROOM});
 const card=(id,label,desk)=>actor(id,label,desk.x,desk.z+desk.d*.5+.59,.8);
 // Offset side approaches keep these two paper stations physically distinct
 // from the original four model cards on the front edges of each desk.
 // The two sheets occupy the clear strip between the ordinary books and
 // the model cards: width .56, depth .50, exactly at the tabletop.
 const paper={sample:{x:leftSouth.x+.10,y:leftSouth.h+.003,z:leftSouth.z+.38},model:{x:rightSouth.x+.10,y:rightSouth.h+.003,z:rightSouth.z+.38}};
 const token={sample:{x:leftNorth.x+.10,y:leftNorth.h,z:leftNorth.z+.38},model:{x:rightNorth.x-.20,y:rightNorth.h,z:rightNorth.z+.40},scaleModel:{x:rightNorth.x+.15,y:rightNorth.h,z:rightNorth.z+.40}};
 const actors=Object.freeze([
  actor(A.card,"Ficha de autorização · Thorne",bench.x-bench.w*.5-.66,bench.z,.78),
  actor(A.a,"Ficha A · madeira",bench.x-bench.w*.27,front,.48),
  actor(A.b,"Ficha B · pedra",bench.x,front,.48),
  actor(A.c,"Ficha C · tecido (referência)",bench.x+bench.w*.27,front,.48),
  card(A.circle,"Modelo · círculo A",leftNorth),
  card(A.triangle,"Modelo · triângulo B",leftSouth),
  card(A.diamond,"Modelo · losango B",rightNorth),
  card(A.decoy,"Modelo · losango C",rightSouth),
  actor(A.reverse,"Marcador de reversão B",bench.x+bench.w*.5+.66,bench.z,.78),
  actor(A.paper,"Ficha D · papel",leftSouth.x+leftSouth.w*.5+.65,leftSouth.z,.64),
  actor(A.paperModel,"Modelo · dobra central D",rightSouth.x-rightSouth.w*.5-.65,rightSouth.z,.64),
  actor(A.token,"Ficha E · peça de madeira",leftNorth.x+leftNorth.w*.5+.65,leftNorth.z,.64),
  actor(A.tokenModel,"Modelo · peça hexagonal E",rightNorth.x-rightNorth.w*.5-.65,rightNorth.z,.64),
  actor(A.scaleModel,"Modelo · peça proporcional E",rightNorth.x+rightNorth.w*.5+.65,rightNorth.z,.64)
 ]);
 return {room,bench,desks,actors,paper,token,models:[{id:A.circle,desk:leftNorth,shape:"circle",marker:"A"},{id:A.triangle,desk:leftSouth,shape:"triangle",marker:"B"},{id:A.diamond,desk:rightNorth,shape:"diamond",marker:"B"},{id:A.decoy,desk:rightSouth,shape:"diamond",marker:"C"}]};
}
export function applyTransfigurationAction(progress,{registered=false,events=[],actorId,room,position,layout,isBlocked,animating=false,type="interact",points=null}={}){
 const actor=layout?.actors.find(a=>a.id===actorId);if(!actor)return {handled:false,changed:false,progress};
 const v=transfigurationPracticeView(progress),fail=(message,extra={})=>({handled:true,changed:false,ok:false,progress,message,...extra});
 if(!registered||!events.includes("orientation-first-year")||room!==TRANSFIG_SECTOR||!transfigurationPracticeAuthorized(progress,events))return fail("Prática indisponível: conclua a matrícula, a chegada e a Orientação Acadêmica.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.20||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||!within(layout.room,position.x,position.z,.10)||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente da ficha ou do cartão autorizado.");
 const distance=Math.hypot(position.x-actor.x,position.z-actor.z);
 for(let n=1;n<Math.ceil(distance/.12);n++){const t=n/Math.ceil(distance/.12);if(isBlocked(position.x+(actor.x-position.x)*t,position.z+(actor.z-position.z)*t))return fail("Um obstáculo impede o acesso à bancada.");}
 if(v.done)return {handled:true,changed:false,ok:true,completed:true,progress,message:"As práticas disponíveis de Transfiguração já foram registradas. Nenhuma recompensa será duplicada."};
 if(!v.ready)return fail(v.objective);
 if(animating)return fail("Observe a ficha até a transformação terminar; então continue a prática.");
 if(actorId!==v.next){
  if(actorId===A.card&&v.step>0)return {handled:true,changed:false,ok:true,progress,message:"Exercício: "+v.spec.title+". "+v.objective};
  return fail(actorId===A.a||actorId===A.b||actorId===A.c?"Esta ficha não está autorizada nesta etapa. Não foi alterada. "+v.objective:"O símbolo e o marcador devem coincidir com a ficha autorizada. "+v.objective);
 }
 const pendingOp=v.spec.operations?.[v.step+1];
 let precision=null;
 if(pendingOp?.gesture){
  const basePattern=typeof pendingOp.gesture==="string"?GESTURE_PATTERNS[pendingOp.gesture]:TRANSFIG_PRECISION_PATTERN;
  const pattern=typeof pendingOp.gesture==="string"?{...basePattern,heading:"Eveline Thorne · gesto físico",instruction:"Trace no alvo autorizado. A forma só muda após verificação."}:TRANSFIG_PRECISION_PATTERN;
  if(type!=="gesture")return fail("Trace o gesto de precisão no alvo autorizado.",{gestureRequired:true,pattern});
  precision=evaluateLessonGesture(pattern,points);
  if(!precision.ok)return fail(precision.reason+" Precisão: "+precision.score+"%.",{gestureRequired:true,pattern,score:precision.score});
 }else if(type!=="interact")return fail("Esta interação não exige traçado. Confira a ficha de autorização.");
 const steps=[...v.steps],step=++steps[v.index],spec=v.spec,record={version:1,steps},next={...progress,transfigurationPractice:record};
 if(spec.operations){
  const operation=spec.operations[step],after=transfigurationPracticeView(next),action=operation?.action??(step===1?"prepare":step===spec.actions.length?"verify":"observe");
  const message=(precision?"Traçado verificado: "+precision.score+"%. ":"")+(action==="apply"?"Observe a alteração real até estabilizar. ":action==="restore"?"Observe a reversão completa. ":action==="verify"?"Prática verificada. Nenhum novo feitiço ou acesso foi concedido. ":"")+after.objective;
  return {handled:true,changed:true,ok:true,completed:after.done,practiceCompleted:step===spec.actions.length,progress:next,record,action,target:operation?.target??spec.target,property:operation?.property??"shape",from:operation?.from??spec.original,to:operation?.to??spec.original,message};
 }
 const action=step===spec.applyStep?"apply":step===spec.restoreStep?"restore":step===1?"prepare":step===spec.actions.length?"verify":"observe";
 const after=transfigurationPracticeView(next);
 let message=after.objective;
 if(action==="prepare")message="Thorne preparou a ficha "+spec.target.toUpperCase()+" de "+spec.material+" no estado "+labels[spec.original]+". Modelo autorizado: "+labels[spec.destination]+". A outra ficha e a referência não podem ser alteradas. "+after.objective;
 if(action==="apply")message="Observe a alteração gradual de "+labels[spec.original]+" para "+labels[spec.destination]+". A matéria ("+spec.material+") permanece a mesma. "+after.objective;
 if(action==="restore")message="Restauração iniciada: "+labels[spec.original]+", "+spec.material+". "+after.objective;
 if(spec.property==="pigment"){if(action==="prepare")message="Thorne autoriza apenas a mudança de tonalidade da ficha A de madeira. Compare com o tecido C, sem alterá-lo. "+after.objective;
 if(action==="apply")message="Observe a passagem gradual do tom natural ao verde-petróleo de referência. Forma e matéria mantidas. "+after.objective;
 if(action==="restore")message="Restauração gradual da tonalidade natural. "+after.objective;}
 if(spec.property==="paper-fold"){if(action==="prepare")message="Thorne preparou uma folha de papel D. Examine a dobra de referência, que não deve ser alterada. "+after.objective;
 if(action==="apply")message="Observe a dobra central ganhando altura. A mesma folha conserva a matéria e extensão. "+after.objective;
 if(action==="restore")message="Observe a folha se abrir na superfície da mesa novamente. "+after.objective;}
 if(spec.property==="token-shape"&&action==="apply")message="Observe as seis faces se definirem na peça de madeira. O suporte e as demais fichas permanecem intactos. "+after.objective;
 if(spec.property==="token-scale"&&action==="apply")message="Observe a ampliação uniforme: a largura e a altura aumentam pelo mesmo fator. "+after.objective;
 if(action==="verify")message="Forma original e matéria verificadas. Exercício "+(v.index+1)+" registrado; nenhum feitiço ou aula integral concedido. "+after.objective;
 return {handled:true,changed:true,ok:true,completed:after.done,practiceCompleted:step===spec.actions.length,progress:next,record,action,target:spec.target,property:spec.property??"shape",fromPigment:action==="restore"?"verde":"natural",toPigment:spec.property==="pigment"&&action==="apply"?"verde":"natural",from:action==="restore"?spec.destination:spec.original,to:action==="apply"?spec.destination:spec.original,message};
}
