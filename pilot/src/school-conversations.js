// Contextual authored dialogue for actual rendered citizens. No paid API,
// invented relationship level, rewards, chronology, permissions, or quests.
export function citizenActors(active){
 return (active||[]).filter(a=>a?.person?.name&&Number.isFinite(a.x)&&Number.isFinite(a.z)).map(a=>({
  id:"school-citizen-"+a.person.id,personId:a.person.id,label:a.person.name,kind:a.person.kind,role:a.person.role??null,
  house:a.person.house??null,year:a.person.year??null,x:a.x,z:a.z,radius:a.route?.detentionSupervisor===true?2.10:1.55,
  routine:a.routine,subject:a.duty?.subject??null,routeId:a.route?.id??null,roomId:a.route?.roomId??null,teaching:a.duty?.activity==="teaching"&&a.route?.teachingSubject===a.duty?.subject
 }));
}
export function socialActorNearby(actors,player,blocked){
 let selected=null;
 for(const actor of actors||[]){
   const dx=actor.x-player.x,dz=actor.z-player.z,distance=Math.hypot(dx,dz);
   if(distance>actor.radius||selected&&distance>=selected.distance)continue;
   // Do not offer a conversation through a wall or closed door.
   let clear=true;const checks=Math.max(1,Math.ceil(distance/.15));
   for(let i=1;i<=checks;i++)if(blocked(player.x+dx*i/checks,player.z+dz*i/checks)){clear=false;break;}
   if(clear)selected={...actor,distance};
 }
 return selected;
}
const studyMessages={
 read:"Estou consultando o caderno. Uma fonte isolada nem sempre é suficiente para interpretar uma inscrição.",
 converse:"Estamos comentando as aulas. É bom encontrar alguém que também esteja explorando a academia.",
 eat:"É bom aproveitar uma pausa e descansar antes de voltar aos estudos.",
 "walk-to-lesson":"Estou a caminho das aulas; o horário escolar continua seguindo o relógio interno da academia.",
 walk:"Estou conhecendo as passagens autorizadas. As portas seladas precisam de permissão.",
 patrol:"A circulação neste período deve respeitar as alas autorizadas.",
 orient:"Confira a agenda e a orientação acadêmica antes de entrar em uma área de estudo.",
 demonstrate:"Uma demonstração é segura apenas no alvo e nos limites autorizados."
};
export function citizenGreeting(actor){
 if(!actor)return "";
 if(actor.kind==="teacher")return actor.label+" • "+(actor.subject?"Disciplina: "+actor.subject+". ":"")+(studyMessages[actor.routine]||"A prática exige atenção, orientação e respeito pelas permissões da academia.");
 const prefix=actor.label+" • "+(actor.house?actor.house+" · ":"")+(actor.year?actor.year+"º ano. ":"");
 if(actor.personId==="student-lyra")return prefix+"Gosto de observar os jardins e registrar o que realmente encontro. "+(studyMessages[actor.routine]||"Cada ala tem seus próprios detalhes.");
 if(actor.personId==="student-cassian")return prefix+"Prefiro conferir os sinais antes de chegar a uma conclusão. "+(studyMessages[actor.routine]||"Podemos conversar novamente quando nos encontrarmos.");
 return prefix+(studyMessages[actor.routine]||"Estou explorando as alas de estudo que já foram autorizadas.");
}

// Dialogue remembers the last genuine decision. Keep the original greeting
// and routine indication, and never promise a course/quest or gated access.
export function citizenMemoryGreeting(actor,offer){
 const base=citizenGreeting(actor);
 if(!offer)return base;
 const status="Vínculo: "+offer.summary.tier+(offer.summary.rivalry?" · desacordo pendente":"")+".";
 return [base,status,offer.recall?"Lembrança da última conversa: "+offer.recall:"",offer.prompt||""].filter(Boolean).join("\n\n");
}
