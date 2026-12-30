// Local, fictional celestial charts. No real-world time, device orientation,
// observation of bright light, access grants, or new magic is involved.
export const ASTRONOMY_SECTOR="academic-floor-8",ASTRONOMY_ROOM="observatorio_da_torre_norte";
export const ASTRONOMY_IDS=Object.freeze(["y1_astronomia_01","y1_astronomia_02","y1_astronomia_03","y1_astronomia_04","y1_astronomia_05","y1_astronomia_06","y1_astronomia_07","y1_astronomia_08"]);
const P="astronomy-";
export const ASTRONOMY_ACTORS=Object.freeze(Object.fromEntries(["point","reference","chart","return","dial","check","east","south","west"].map(k=>[k,P+k])));
const A=ASTRONOMY_ACTORS;
const routes=Object.freeze([[A.point,A.reference,A.chart,A.return],[A.dial,A.check,A.east,A.south,A.west],[A.chart,A.west,A.check,A.return],[A.chart,A.west,A.south,A.east,A.return],[A.chart,A.check,A.west,A.east,A.return],[A.chart,A.west,A.east,A.south,A.return],[A.chart,A.west,A.check,A.east,A.return],[A.chart,A.west,A.south,A.east,A.return]]);
const objectives=[
 ["Confirme o ponto seguro de observação marcado no piso do Observatório.","Identifique fisicamente a escadaria de referência junto à entrada.","Observe a carta didática na mesa: apenas as marcas visíveis podem ser registradas.","Retorne à entrada conhecida para registrar a rota autorizada."],
 ["A carta está girada. Use o aro de orientação para recolocar N no alto do modelo.","Confira a orientação pela marca fixa no lado superior da mesa.","Leia a marca à direita do centro (use o marcador correspondente).","Leia a marca abaixo do centro.","Leia a marca à esquerda do centro."],
 ["Observe a carta parcial sobre a mesa, com referência central.","Leia a marca visível a oeste.","Confira o marco fixo e o setor leste encoberto, sem inferir seu conteúdo.","Retorne ao registro de observação sem atravessar a área encoberta."],
 ["Observe as três formas de iluminação aparente na carta.","Compare o crescente estreito no lado oeste.","Compare a metade aparente na parte inferior.","Compare o disco quase inteiro no lado leste.","Retorne ao ponto seguro e registre a ordem de fração iluminada, não uma data."],
 ["Observe a carta simplificada de posições.","Confira a referência fixa norte.","Leia o ponto azul à esquerda.","Leia o ponto dourado à direita.","Retorne e registre as posições sem atribuir distância."],
 ["Observe o modelo didático do Cervo Prateado.","Confira a extensão esquerda da figura.","Confira a extensão direita.","Compare a referência inferior.","Registre somente o arranjo observado."],
 ["Observe o arco didático da Coroa Boreal.","Confira o extremo esquerdo do arco.","Confira o centro superior.","Confira o extremo direito.","Registre a continuidade observada."],
 ["Observe o triângulo didático de Três Lanternas.","Confira a lanterna esquerda.","Confira a lanterna inferior.","Confira a lanterna direita.","Registre o trio e suas posições."]
];
export function validAstronomyPractice(v,records={}){
 if(v===undefined)return true;
 if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length!==4||v.version!==1||!Array.isArray(v.steps)||![2,4,8].includes(v.steps.length)||!Number.isInteger(v.quarter)||v.quarter<0||v.quarter>3||!Number.isInteger(v.mistakes)||v.mistakes<0||v.mistakes>9999)return false;
 return v.steps.every((s,i)=>Number.isInteger(s)&&s>=0&&s<=routes[i].length&&(s===0||records[ASTRONOMY_IDS[i]]?.stage>=3))&&
  (v.steps[1]===0||v.quarter===0)&&(!v.steps[1]&&v.quarter!==1?records[ASTRONOMY_IDS[1]]?.stage>=3:true);
}
export const astronomyPracticeAuthorized=(p,events)=>validAstronomyPractice(p?.astronomyPractice,p?.records)&&(p?.astronomyPractice===undefined||events?.includes("runes-guidance")===true);
const copy=p=>({version:1,steps:[...p.steps,...Array(ASTRONOMY_IDS.length-p.steps.length).fill(0)],quarter:p.quarter,mistakes:p.mistakes});
export function astronomyPracticeView(p,id){
 const rec=validAstronomyPractice(p?.astronomyPractice,p?.records)&&p?.astronomyPractice?copy(p.astronomyPractice):{version:1,steps:Array(ASTRONOMY_IDS.length).fill(0),quarter:1,mistakes:0};
 let index=ASTRONOMY_IDS.indexOf(id);if(index<0)index=ASTRONOMY_IDS.findIndex((lesson,i)=>p?.records?.[lesson]?.stage>=3&&p.records[lesson].stage<8&&rec.steps[i]<routes[i].length);
 if(index<0)index=ASTRONOMY_IDS.findIndex((lesson,i)=>p?.records?.[lesson]?.stage>=3&&rec.steps[i]<routes[i].length);
 if(index<0)index=Math.max(0,rec.steps.findLastIndex(n=>n>0));
 const step=rec.steps[index],total=routes[index].length,done=step===total,ready=p?.records?.[ASTRONOMY_IDS[index]]?.stage>=3;
 return {...rec,index,id:ASTRONOMY_IDS[index],step,total,done,ready,next:done?null:routes[index][step],objective:done?"Prática da carta verificada. Conclua a avaliação acadêmica.":!ready?"Leia as três primeiras etapas da aula de Astronomia antes da observação.":objectives[index][step]};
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
export function astronomyActors(layout,p){
 if(!layout)return [];
 const v=astronomyPracticeView(p);
 if(v.index===2)return layout.actors.filter(a=>[A.chart,A.west,A.check,A.return].includes(a.id)).map(a=>({...a,label:a.id===A.west?"Marca visível · oeste":a.id===A.check?"Marco fixo · leste encoberto":a.label}));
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
 const record=copy(v),result=(ok,message,action)=>({handled:true,ok,changed:true,progress:{...progress,astronomyPractice:record},message,action});
 if(v.index===1&&v.step===0&&actorId===A.dial){
  record.quarter=(record.quarter+1)%4;
  if(record.quarter===0){record.steps[1]++;return result(true,"A carta está alinhada. Confira a marca fixa antes de ler.", "rotate");}
  return result(true,"A carta girou um quarto de volta. Observe onde está N em relação à marca fixa.","rotate");
 }
 if(actorId!==v.next){record.mistakes=Math.min(9999,record.mistakes+1);return result(false,v.index===1?"Compare o marcador com a carta orientada. Não registre uma direção por suposição.":"Respeite a ordem do percurso seguro. "+v.objective,"retry");}
 record.steps[v.index]++;
 return result(true,record.steps[v.index]===v.total?"Observação física verificada; a avaliação final está disponível.":objectives[v.index][record.steps[v.index]],"record");
}
