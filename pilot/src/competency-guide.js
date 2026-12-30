// Physical coordination record of competencies already taught. No mastery
// grant, grade, XP, or enrollment in another school year.
export const GUIDE_SECTOR="academic-floor-2",GUIDE_ROOM="coordenacao_academica";
export const COMPETENCY_STEPS=Object.freeze(["magic","history","herbology","runic","bind"]);
export const validCompetencyGuide=r=>r===undefined||Array.isArray(r)&&r.length>=1&&r.length<=COMPETENCY_STEPS.length&&r.every((id,i)=>id===COMPETENCY_STEPS[i]);
export const competencyGuideReady=(castle,f)=>castle?.evidence?.length===4&&f?.registered===true&&f.magicDone&&f.clarusDone&&f.historySourceDone&&f.herbObservationDone&&f.runicProtectionDone;
export const competencyGuideDone=castle=>validCompetencyGuide(castle?.guide)&&castle?.guide?.length===5;
export const competencyGuideNote=castle=>competencyGuideDone(castle)?{title:"O guia de competências",place:"Coordenação Acadêmica",detail:"Quatro registros de competências já demonstradas foram reunidos: Magia, História, Herbologia e Caligrafia Rúnica. Este guia não é aprovação de toda a disciplina nem do ano."}:null;
const EX=Object.freeze([
 {id:"magic",label:"Ficha de Magia",prompt:"Você iluminou e esclareceu inscrições com feitiços distintos. Qual registro respeita a aplicação?",correct:"observed",choices:[["observed","Lumen e Clarus permitem observar sinais; as condições de ativação são independentes."],["seal","Clarus ativa qualquer mecanismo que contenha uma inscrição."],["light","Lumen e Clarus são equivalentes e sempre substituíveis."]]},
 {id:"history",label:"Ficha de História",prompt:"As fontes arquitetônica e da guardiã têm procedências diferentes. O que registrar?",correct:"context",choices:[["chronology","As duas fontes comprovam uma única cronologia e autoria."],["context","Registrar a procedência de cada fonte e separar observação, testemunho e hipótese."],["single","A anotação mais antiga invalida a outra fonte."]]},
 {id:"herbology",label:"Ficha de Herbologia",prompt:"No estudo autorizado de plantas, a raiz não estava observável. Qual ficha corresponde ao domínio demonstrado?",correct:"visible",choices:[["root","A forma da raiz pode ser inferida e registrada como observação."],["harvest","A observação autoriza a retirada da planta para completar o desenho."],["visible","Registrar as partes visíveis e a raiz não observada; não interferir no espécime."]]},
 {id:"runic",label:"Ficha de Caligrafia Rúnica",prompt:"Você verificou o significado de Vor. Qual é o limite da competência?",correct:"meaning",choices:[["shield","A inscrição sempre cria proteção física ao ser lida."],["meaning","O traçado permite identificar proteção; a presença de um efeito ativo exige outra evidência."],["future","O domínio de Vor permite ler automaticamente símbolos ainda desconhecidos."]]}
]);
export function competencyGuideLayout(plan,blocked){
 if(plan?.id!==GUIDE_SECTOR||!plan.accessible)return null;const room=plan.rooms.find(r=>r.id===GUIDE_ROOM&&!r.locked);
 if(!room)return null;const desks=plan.props.filter(f=>f.kind==="desk"&&f.x>room.minX&&f.x<room.maxX&&f.z>room.minZ&&f.z<room.maxZ).sort((a,b)=>a.x-b.x||b.z-a.z);if(desks.length!==4)return null;
 const actors=desks.map((f,i)=>({id:"competency-guide-"+EX[i].id,key:EX[i].id,label:EX[i].label,x:f.x,z:f.z+f.d/2+.68,radius:.85,kind:"competency-guide",prop:f}));
 const last=desks[3];actors.push({id:"competency-guide-bind",key:"bind",label:"Volume do guia de competências",x:last.x,z:last.z-last.d/2-.68,radius:.85,kind:"competency-guide",prop:last});
 return actors.every(a=>!blocked(a.x,a.z))?{room,actors}:null;
}
export function competencyGuideAction(castle,f,action,layout,blocked){
 const no={handled:false,changed:false,record:castle},a=layout?.actors.find(a=>a.id===action?.actor),p=action?.position,stage=castle?.guide?.length??0;
 if(!a||action.room!==GUIDE_SECTOR||!competencyGuideReady(castle,f)||!validCompetencyGuide(castle.guide)||![p?.x,p?.y,p?.z].every(Number.isFinite)||Math.abs(p.y)>.25||typeof blocked!=="function"||blocked(p.x,p.z)||Math.hypot(p.x-a.x,p.z-a.z)>a.radius)return no;
 const d=Math.hypot(p.x-a.x,p.z-a.z),n=Math.max(1,Math.ceil(d/.12));for(let i=1;i<=n;i++){const t=i/n;if(blocked(p.x+(a.x-p.x)*t,p.z+(a.z-p.z)*t))return no;}
 const reply=(message,extra={})=>({...no,handled:true,message,...extra}),change=(message)=>reply(message,{changed:true,record:{...castle,guide:COMPETENCY_STEPS.slice(0,stage+1)},completed:stage===4});
 if(competencyGuideDone(castle))return reply("O guia está encadernado. Nenhuma competência adicional foi concedida.");
 if(a.key!==COMPETENCY_STEPS[stage])return reply("Siga a ordem das fichas: Magia, História, Herbologia, Caligrafia Rúnica e volume final.");
 if(stage===4){if(action.type==="interact")return reply("As quatro fichas foram verificadas. Encaderne somente os registros demonstrados.",{bind:true});if(action.type==="bind")return change("Guia reunido no caderno. O registro não equivale à aprovação final do ano.");return no;}
 const ex=EX[stage],choices=ex.choices.map(([id,label])=>({id,label}));
 if(action.type==="interact")return reply(ex.prompt,{choices});
 if(action.type!=="answer"||!choices.some(c=>c.id===action.choice))return no;
 if(action.choice!==ex.correct)return reply("Essa ficha extrapola o que foi demonstrado. "+ex.prompt,{choices});
 return change("Ficha conferida e recolhida. Vá à próxima mesa.");
}
