// Local, fictional celestial charts. No real-world time, device orientation,
// observation of bright light, access grants, or new magic is involved.
export const ASTRONOMY_SECTOR="academic-floor-8",ASTRONOMY_ROOM="observatorio_da_torre_norte";
export const ASTRONOMY_IDS=Object.freeze(["y1_astronomia_01","y1_astronomia_02","y1_astronomia_03","y1_astronomia_04","y1_astronomia_05","y1_astronomia_06","y1_astronomia_07","y1_astronomia_08","y1_astronomia_09","y1_astronomia_10","y1_astronomia_11","y1_astronomia_12","y1_astronomia_13","y1_astronomia_14","y1_astronomia_15","y1_astronomia_16","y1_astronomia_17","y1_astronomia_18","y1_astronomia_19","y1_astronomia_20","y1_astronomia_21","y1_astronomia_22","y1_astronomia_23","y1_astronomia_24","y1_astronomia_25","y1_astronomia_26","y1_astronomia_27","y1_astronomia_28"]);
const P="astronomy-";
export const ASTRONOMY_ACTORS=Object.freeze(Object.fromEntries(["point","reference","chart","return","dial","check","east","south","west"].map(k=>[k,P+k])));
const A=ASTRONOMY_ACTORS;
const routes=Object.freeze([[A.point,A.reference,A.chart,A.return],[A.dial,A.check,A.east,A.south,A.west],[A.chart,A.west,A.check,A.return],[A.chart,A.west,A.south,A.east,A.return],[A.chart,A.check,A.west,A.east,A.return],[A.chart,A.west,A.east,A.south,A.return],[A.chart,A.west,A.check,A.east,A.return],[A.chart,A.west,A.south,A.east,A.return],
 [A.chart,A.check,A.west,A.east,A.return],
 [A.chart,A.west,A.check,A.east,A.return],
 [A.chart,A.west,A.check,A.east,A.return],
 [A.chart,A.check,A.dial,A.east,A.return],
 [A.chart,A.west,A.east,A.check,A.return],
 [A.chart,A.check,A.west,A.south,A.east,A.return],
 [A.chart,A.check,A.west,A.east,A.south,A.return],
 [A.chart,A.west,A.check,A.east,A.return],
 [A.chart,A.check,A.west,A.east,A.return],
 [A.chart,A.west,A.check,A.east,A.return],
 [A.chart,A.check,A.south,A.east,A.west,A.return],
 [A.chart,A.south,A.check,A.east,A.return],
 [A.chart,A.check,A.west,A.east,A.return],
 [A.chart,A.check,A.west,A.south,A.east,A.return],
 [A.chart,A.check,A.west,A.east,A.return],
 [A.chart,A.check,A.dial,A.east,A.return],
 [A.chart,A.check,A.west,A.east,A.return],
 [A.chart,A.check,A.west,A.south,A.east,A.return],
 [A.chart,A.check,A.west,A.south,A.east,A.return],
 [A.chart,A.check,A.west,A.south,A.east,A.return]]);
const objectives=[
 ["Confirme o ponto seguro de observação marcado no piso do Observatório.","Identifique fisicamente a escadaria de referência junto à entrada.","Observe a carta didática na mesa: apenas as marcas visíveis podem ser registradas.","Retorne à entrada conhecida para registrar a rota autorizada."],
 ["A carta está girada. Use o aro de orientação para recolocar N no alto do modelo.","Confira a orientação pela marca fixa no lado superior da mesa.","Leia a marca à direita do centro (use o marcador correspondente).","Leia a marca abaixo do centro.","Leia a marca à esquerda do centro."],
 ["Observe a carta parcial sobre a mesa, com referência central.","Leia a marca visível a oeste.","Confira o marco fixo e o setor leste encoberto, sem inferir seu conteúdo.","Retorne ao registro de observação sem atravessar a área encoberta."],
 ["Observe as três formas de iluminação aparente na carta.","Compare o crescente estreito no lado oeste.","Compare a metade aparente na parte inferior.","Compare o disco quase inteiro no lado leste.","Retorne ao ponto seguro e registre a ordem de fração iluminada, não uma data."],
 ["Observe a carta simplificada de posições.","Confira a referência fixa norte.","Leia o ponto azul à esquerda.","Leia o ponto dourado à direita.","Retorne e registre as posições sem atribuir distância."],
 ["Observe o modelo didático do Cervo Prateado.","Confira a extensão esquerda da figura.","Confira a extensão direita.","Compare a referência inferior.","Registre somente o arranjo observado."],
 ["Observe o arco didático da Coroa Boreal.","Confira o extremo esquerdo do arco.","Confira o centro superior.","Confira o extremo direito.","Registre a continuidade observada."],
 ["Observe o triângulo didático de Três Lanternas.","Confira a lanterna esquerda.","Confira a lanterna inferior.","Confira a lanterna direita.","Registre o trio e suas posições."],
 ["Observe a carta de registro: eixo fixo e losango azul, triângulo ouro, círculo cinza.","Confira a referência norte antes de registrar coordenadas relativas.","Identifique fisicamente o losango azul da carta.","Identifique o triângulo dourado, sem atribuir distância.","Retorne à ficha e registre os dois pontos relativamente ao eixo."],
 ["Observe duas cartas da noite simulada A/B sobre a mesma referência fixa.","Confira o ponto azul de A, sem alterar a referência.","Verifique o marco fixo para comparar B com a mesma orientação.","Confira a nova posição dourada de B na carta comparativa.","Registre a diferença observada, sem afirmar causa ou data real."],
 ["Observe o calendário de três janelas simbólicas da Academia (não datas reais).","Identifique a primeira janela marcada por um disco.","Confirme a referência central entre as janelas.","Identifique a terceira janela marcada por um losango.","Registre a ordem das janelas simuladas, sem avançar o relógio."],
 ["Observe o instrumento de alinhamento didático, sem lente funcional.","Confira o ponto fixo de referência.","Interaja no aro para comparar sua posição com o marco fixo.","Confirme a posição alinhada pelo marcador correspondente.","Registre a demonstração supervisionada sem apontar equipamento real."],
 ["Observe os dois discos aparentes sobre a mesma régua didática.","Confira o disco de menor extensão aparente.","Compare o disco de maior extensão aparente.","Confira a régua de referência; não deduza distância física.","Registre a comparação visual e a distância indeterminada."],
 ["Observe a carta completa com legenda: losango azul, círculo cinza, triângulo ouro.","Confira a orientação da carta pela marca fixa norte.","Localize o losango azul na direção indicada.","Localize o círculo cinza, abaixo da referência.","Localize o triângulo ouro, à direita da referência.","Registre os três símbolos, posições e limite da leitura da carta."],
 ["Observe o padrão de marcas na carta.","Confirme o marco norte.","Confira o losango oeste.","Compare o losango leste.","Confira o círculo inferior.","Registre a repetição sem atribuir uma causa."],
 ["Observe a carta A.","Confira a marca oeste legível.","Confirme o marco comum e observe B.","Inspecione o setor leste encoberto.","Registre condição de visibilidade, não clima real."],
 ["Observe a carta sem escala.","Confirme a referência norte.","Compare o par de marcas próximas.","Confira a ausência de escala à direita.","Registre apenas a proximidade representada."],
 ["Observe a rota desenhada.","Confira o nó oeste.","Prossiga ao nó superior.","Confirme o nó leste.","Registre a sequência sem inferir viagem real."],
 ["Observe símbolos e legenda.","Confirme norte fixo.","Localize círculo abaixo.","Localize triângulo à direita.","Localize losango à esquerda.","Registre a localização relativa."],
 ["Observe a carta A.","Confira a marca sul.","Confirme norte em B.","Leia a marca leste adicional.","Registre a diferença de legenda."],
 ["Observe a carta guiada.","Confirme o norte fixo.","Leia disco oeste.","Leia disco leste.","Registre a conferência."],
 ["Observe os símbolos da carta individual.","Confirme norte.","Localize triângulo oeste.","Localize círculo sul.","Localize losango leste.","Registre sem auxílio."],
 ["Observe a anotação provisória A.","Confira a referência norte.","Identifique o azul a oeste e confronte A.","Confira a ficha corrigida B à direita.","Registre a correção sem apagar a versão A."],
 ["Observe o instrumento inerte.","Confira o marco fixo.","Ajuste o aro autorizado.","Confirme o alinhamento.","Registre apenas a aplicação didática."],
 ["Observe a carta G-25.","Confira norte e referência.","Registre círculo oeste e código.","Registre losango leste.","Conclua ficha com limite de escala."],
 ["Observe o arco didático.","Confirme norte.","Verifique nó oeste.","Verifique nó inferior.","Verifique nó leste.","Registre a apresentação contextualizada."],
 ["Observe três marcas de extensões aparentes.","Confirme norte.","Inspecione marca oeste.","Inspecione marca sul.","Inspecione marca leste.","Registre revisão sem inferir distância."],
 ["Observe a carta de registro pessoal.","Confirme norte fixo.","Localize losango oeste.","Localize círculo sul.","Localize triângulo leste.","Conclua mapa pessoal de símbolos observados."]
];
export function validAstronomyPractice(v,records={}){
 if(v===undefined)return ASTRONOMY_IDS.slice(8).every(id=>records[id]?.stage!==8);
 if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length!==4||v.version!==1||!Array.isArray(v.steps)||![2,4,8,12,14,20,28].includes(v.steps.length)||!Number.isInteger(v.quarter)||v.quarter<0||v.quarter>3||!Number.isInteger(v.mistakes)||v.mistakes<0||v.mistakes>9999)return false;
 return ASTRONOMY_IDS.slice(8).every((id,j)=>records[id]?.stage!==8||v.steps[j+8]===routes[j+8].length)&&v.steps.every((s,i)=>Number.isInteger(s)&&s>=0&&s<=routes[i].length&&(s===0||records[ASTRONOMY_IDS[i]]?.stage>=3))&&
  (v.steps[1]===0||v.quarter===0)&&(!v.steps[1]&&v.quarter!==1?records[ASTRONOMY_IDS[1]]?.stage>=3:true);
}
// New 09–14 completions require their own physical receipts. Repair a
// malformed local save conservatively without erasing older or other lessons.
export function recoverAstronomyTheory(progress){
 const {astronomyPractice:old,...rest}=progress,records={...rest.records};
 const size=old?.steps?.length===28||ASTRONOMY_IDS.slice(20).some(id=>records[id])?28:old?.steps?.length===20||ASTRONOMY_IDS.slice(14,20).some(id=>records[id])?20:old?.steps?.length===14||ASTRONOMY_IDS.slice(12,14).some(id=>records[id])?14:old?.steps?.length===12||ASTRONOMY_IDS.slice(8,12).some(id=>records[id])?12:8;
 const r={version:1,steps:Array(size).fill(0),quarter:1,mistakes:Number.isInteger(old?.mistakes)&&old.mistakes>=0&&old.mistakes<=9999?old.mistakes:0};
 const count=i=>{const n=old?.steps?.[i];return Number.isInteger(n)&&n>=0&&n<=routes[i].length&&records[ASTRONOMY_IDS[i]]?.stage>=3?n:0;};
 for(let i=0;i<8;i++)r.steps[i]=count(i);
 if(r.steps[1])r.quarter=0;else if(records[ASTRONOMY_IDS[1]]?.stage>=3&&Number.isInteger(old?.quarter)&&old.quarter>=0&&old.quarter<=3)r.quarter=old.quarter;
 for(let i=8;i<ASTRONOMY_IDS.length;i++){
  const id=ASTRONOMY_IDS[i],prior=ASTRONOMY_IDS[i-1];
  if(!records[id]||records[prior]?.stage!==8){delete records[id];continue;}
  r.steps[i]=count(i);
  if(records[id].stage===8&&r.steps[i]!==routes[i].length){records[id]={stage:3,step:0,mistakes:Number.isInteger(records[id].mistakes)?Math.max(0,Math.min(9999,records[id].mistakes)):0};r.steps[i]=0;}
 }
 return {...rest,records,astronomyPractice:r};
}
export const astronomyPracticeAuthorized=(p,events)=>validAstronomyPractice(p?.astronomyPractice,p?.records)&&(p?.astronomyPractice===undefined||events?.includes("runes-guidance")===true);
const copy=(p,size=8)=>({version:1,steps:[...p.steps,...Array(Math.max(0,size-p.steps.length)).fill(0)],quarter:p.quarter,mistakes:p.mistakes});
export function astronomyPracticeView(p,id){
 const rec=validAstronomyPractice(p?.astronomyPractice,p?.records)&&p?.astronomyPractice?copy(p.astronomyPractice):{version:1,steps:Array(8).fill(0),quarter:1,mistakes:0};
 let index=ASTRONOMY_IDS.indexOf(id);if(index<0)index=ASTRONOMY_IDS.findIndex((lesson,i)=>p?.records?.[lesson]?.stage>=3&&p.records[lesson].stage<8&&(rec.steps[i]??0)<routes[i].length);
 if(index<0)index=ASTRONOMY_IDS.findIndex((lesson,i)=>p?.records?.[lesson]?.stage>=3&&(rec.steps[i]??0)<routes[i].length);
 if(index<0)index=Math.max(0,rec.steps.findLastIndex(n=>n>0));
 const step=rec.steps[index]??0,total=routes[index].length,done=step===total,ready=p?.records?.[ASTRONOMY_IDS[index]]?.stage>=3;
 return {...rec,index,id:ASTRONOMY_IDS[index],step,total,done,ready,variant:index===9&&step>=3||index===11&&step>=3||index===12&&step>=3||index===15&&step>=3||index===19&&step>=3||index===22&&step>=3||index===23&&step>=3||index===27&&step>=6?1:0,next:done?null:routes[index][step],objective:done?"Prática da carta verificada. Conclua a avaliação acadêmica.":!ready?"Leia as três primeiras etapas da aula de Astronomia antes da observação.":objectives[index][step]};
}
const inside=(r,x,z)=>x>=r.minX+.12&&x<=r.maxX-.12&&z>=r.minZ+.12&&z<=r.maxZ-.12;
export function astronomyLayout(plan){
 if(plan?.id!==ASTRONOMY_SECTOR)return null;
 const room=plan.rooms.find(r=>r.id===ASTRONOMY_ROOM&&!r.locked);if(!room)return null;
 const desk=plan.props.filter(f=>f.kind==="reading"&&inside(room,f.x,f.z)).sort((a,b)=>a.x-b.x)[0];if(!desk)return null;
 const actor=(id,label,x,z,radius=.58)=>({id,label,x,z,radius,kind:"astronomy-practice",roomId:room.id});
 const actors=[
 actor(A.point,"Marco de observação autorizado",room.x-3.2,room.z,.82),
 actor(A.reference,"Referência da escadaria",room.x-2.4,room.maxZ-1.4,.82),
 actor(A.chart,"Carta de observação",desk.x,desk.z+desk.d/2+.58,.6),
 actor(A.return,"Registro de retorno",room.x+2.4,room.maxZ-1.4,.82),
 actor(A.dial,"Aro de orientação da carta",desk.x,desk.z-desk.d/2-.58,.65),
 actor(A.check,"Marca fixa no alto da mesa",desk.x-1.1,desk.z-desk.d/2-.58,.55),
 actor(A.east,"Marcador triangular",desk.x+desk.w/2+.59,desk.z,.6),
 actor(A.south,"Marcador circular",desk.x,desk.z+desk.d/2+.58,.6),
 actor(A.west,"Marcador losangular",desk.x-desk.w/2-.59,desk.z,.6)
 ];
 // Chart and south are the same physical anchor, but never simultaneously
 // registered as actors, avoiding ambiguity in nearest-interaction selection.
 return {room,desk,actors};
}
export function astronomyActors(layout,p,examVisual){
 if(!layout)return [];
 const v=examVisual??astronomyPracticeView(p);
 if(v.index===2)return layout.actors.filter(a=>[A.chart,A.west,A.check,A.return].includes(a.id)).map(a=>({...a,label:a.id===A.west?"Marca visível · oeste":a.id===A.check?"Marco fixo · leste encoberto":a.label}));
 if(v.index>=8){
  const names=[
   {[A.check]:"Referência norte",[A.west]:"Losango azul",[A.east]:"Triângulo dourado",[A.south]:"Círculo cinza"},
   {[A.west]:"Posição azul · A",[A.check]:"Referência comum",[A.east]:"Posição dourada · B",[A.south]:"Ponto não demonstrado"},
   {[A.west]:"Janela 1 · disco",[A.check]:"Marco temporal simbólico",[A.east]:"Janela 3 · losango",[A.south]:"Janela não indicada"},
   {[A.check]:"Referência fixa",[A.dial]:"Aro de alinhamento",[A.east]:"Confirmação de alinhamento",[A.west]:"Aro não alinhado",[A.south]:"Registro sem conferência"},
   {[A.west]:"Disco menor aparente",[A.east]:"Disco maior aparente",[A.check]:"Régua de referência",[A.south]:"Distância desconhecida"},
   {[A.west]:"Losango azul",[A.south]:"Círculo cinza",[A.east]:"Triângulo dourado",[A.check]:"Norte · referência"},
   {[A.west]:"Losango oeste",[A.east]:"Losango leste",[A.south]:"Círculo sul",[A.check]:"Norte"},
   {[A.west]:"Marca legível",[A.check]:"Marco comum A/B",[A.east]:"Setor encoberto"},
   {[A.west]:"Par de marcas",[A.check]:"Referência norte",[A.east]:"Escala ausente"},
   {[A.west]:"Nó oeste",[A.check]:"Nó superior",[A.east]:"Nó leste"},
   {[A.west]:"Losango azul",[A.east]:"Triângulo dourado",[A.south]:"Círculo cinza",[A.check]:"Referência norte"},
   {[A.south]:"Marca sul · A",[A.check]:"Referência comum A/B",[A.east]:"Marca leste · B"},
   {[A.check]:"Norte fixo",[A.west]:"Disco oeste",[A.east]:"Disco leste"},
   {[A.check]:"Norte fixo",[A.west]:"Triângulo oeste",[A.south]:"Círculo sul",[A.east]:"Losango leste"},
   {[A.check]:"Referência norte",[A.west]:"Marca azul observada",[A.east]:"Ficha corrigida B"},
   {[A.check]:"Marco fixo",[A.dial]:"Aro didático",[A.east]:"Confirmação de alinhamento"},
   {[A.check]:"Norte fixo",[A.west]:"G-25 · círculo oeste",[A.east]:"Losango leste"},
   {[A.check]:"Norte fixo",[A.west]:"Nó oeste",[A.south]:"Nó inferior",[A.east]:"Nó leste"},
   {[A.check]:"Norte fixo",[A.west]:"Marca oeste",[A.south]:"Marca sul",[A.east]:"Marca leste"},
   {[A.check]:"Norte fixo",[A.west]:"Losango oeste",[A.south]:"Círculo sul",[A.east]:"Triângulo leste"}
  ][v.index-8];
  // Offer real alternative markers so the learner must read the object.
  // The chart and south share a point, never both active.
  return layout.actors.filter(a=>([A.chart,A.check,A.west,A.east,A.south,A.return].includes(a.id)||[11,23].includes(v.index)&&a.id===A.dial)&&!(v.step===0?a.id===A.south:a.id===A.chart)).map(a=>({...a,label:names[a.id]??a.label}));
 }
 if(v.index>=4){const names=[
   {[A.check]:"Referência norte",[A.west]:"Ponto azul",[A.east]:"Ponto dourado"},
   {[A.west]:"Extensão esquerda",[A.east]:"Extensão direita",[A.south]:"Referência inferior"},
   {[A.west]:"Extremo esquerdo",[A.check]:"Centro superior",[A.east]:"Extremo direito"},
   {[A.west]:"Lanterna esquerda",[A.south]:"Lanterna inferior",[A.east]:"Lanterna direita"}
 ][v.index-4];return layout.actors.filter(a=>routes[v.index].includes(a.id)&&!(v.step===0?a.id===A.south:a.id===A.chart&&routes[v.index].includes(A.south))).map(a=>({...a,label:names[a.id]??a.label}));}
 if(v.index===3)return layout.actors.filter(a=>[A.chart,A.west,A.south,A.east,A.return].includes(a.id)&&!(v.step===0?a.id===A.south:a.id===A.chart)).map(a=>({...a,label:a.id===A.west?"Modelo de crescente":a.id===A.south?"Modelo de metade":a.id===A.east?"Modelo quase cheio":a.label}));
 return layout.actors.filter(a=>v.index===1?![A.chart,A.point,A.reference,A.return].includes(a.id):![A.dial,A.check,A.east,A.south,A.west].includes(a.id));
}
export function applyAstronomyAction(progress,{registered,events,actorId,room,position,layout,isBlocked,animating=false}={}){
 const v=astronomyPracticeView(progress),actor=astronomyActors(layout,progress).find(a=>a.id===actorId),fail=message=>({handled:true,ok:false,changed:false,progress,message});
 if(!actor)return {handled:false,changed:false,progress};
 if(!registered||!events?.includes("runes-guidance")||room!==ASTRONOMY_SECTOR||!astronomyPracticeAuthorized(progress,events))return fail("Aguarde a autorização acadêmica para o Observatório.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.2||!inside(layout.room,position.x,position.z)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente do marcador.");
 const distance=Math.hypot(position.x-actor.x,position.z-actor.z);
 for(let i=1;i<Math.ceil(distance/.12);i++){const t=i/Math.ceil(distance/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return fail("Um obstáculo impede o acesso ao instrumento.");}
 if(!v.ready||v.done)return fail(v.objective);
 if(animating)return fail("Observe a carta até a rotação terminar; então confirme a direção.");
 const record=copy(v,v.index>=20?28:v.index>=14?20:v.index>=12?14:v.index>=8?12:8),result=(ok,message,action)=>({handled:true,ok,changed:true,progress:{...progress,astronomyPractice:record},message,action});
 if(v.index===1&&v.step===0&&actorId===A.dial){
  record.quarter=(record.quarter+1)%4;
  if(record.quarter===0){record.steps[1]++;return result(true,"A carta está alinhada. Confira a marca fixa antes de ler.", "rotate");}
  return result(true,"A carta girou um quarto de volta. Observe onde está N em relação à marca fixa.","rotate");
 }
 if(actorId!==v.next){record.mistakes=Math.min(9999,record.mistakes+1);return result(false,v.index===1?"Compare o marcador com a carta orientada. Não registre uma direção por suposição.":"Respeite a ordem do percurso seguro. "+v.objective,"retry");}
 record.steps[v.index]++;
 return result(true,record.steps[v.index]===v.total?"Observação física verificada; a avaliação final está disponível.":objectives[v.index][record.steps[v.index]],"record");
}
