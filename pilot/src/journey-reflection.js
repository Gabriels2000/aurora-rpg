// Optional personal journal after the partial assessment. The player chooses
// what to revisit; no answer is a grade, no reward or year unlock is granted.
export const REFLECTION_ACTORS=Object.freeze(["competency-guide-magic","competency-guide-history","competency-guide-bind"]);
const pages=Object.freeze([
 {prompt:"Escolha qual aprendizado realmente demonstrado quer recordar em seu caderno.",choices:[["safe-light","Lumen e Clarus: observar com cuidado e respeitar os alvos autorizados."],["safe-practice","A prática ensinou a interromper uma ação quando o espaço deixa de ser seguro."]]},
 {prompt:"Escolha uma reflexão sobre a investigação do primeiro selo.",choices:[["sources","As fontes têm procedências distintas; comparar antes de concluir."],["limits","A investigação abriu um selo; os sete restantes permanecem protegidos."]]},
 {prompt:"Escolha sua próxima prioridade de estudo. Nenhuma opção avança o ano ou substitui uma aula.",choices:[["magic","Retomar os exercícios e técnicas de Magia."],["records","Revisitar a Biblioteca e os registros próprios."],["nature","Rever Herbologia e as observações das estufas."]]}
]);
export const validReflection=r=>r===undefined||Array.isArray(r)&&r.length>=1&&r.length<=pages.length&&r.every((id,i)=>pages[i].choices.some(c=>c[0]===id));
export const reflectionReady=a=>a?.reported===true&&validReflection(a.reflection);
export const reflectionDone=a=>reflectionReady(a)&&a.reflection?.length===pages.length;
export const reflectionNote=a=>reflectionDone(a)?{title:"O caderno da jornada · reflexão parcial",place:"Coordenação Acadêmica",detail:a.reflection.map((id,i)=>pages[i].choices.find(c=>c[0]===id)[1]).join(" ")+" As demais aulas e avaliações seguem pendentes."}:null;
export function reflectionAction(assessment,castle,f,action,layout,blocked){
 const no={handled:false,changed:false,record:assessment},stage=assessment?.reflection?.length??0,a=layout?.actors.find(a=>a.id===action?.actor),p=action?.position;
 if(!reflectionReady(assessment)||castle?.evidence?.length!==4||castle?.guide?.length!==5||f?.registered!==true||!f?.foundationAssessmentReady||!a||a.id!==REFLECTION_ACTORS[stage]||action.room!=="academic-floor-2"||typeof blocked!=="function"||![p?.x,p?.y,p?.z].every(Number.isFinite)||Math.abs(p.y)>.25||blocked(p.x,p.z)||Math.hypot(p.x-a.x,p.z-a.z)>a.radius)return no;
 const d=Math.hypot(p.x-a.x,p.z-a.z),n=Math.max(1,Math.ceil(d/.12));for(let i=1;i<=n;i++){const t=i/n;if(blocked(p.x+(a.x-p.x)*t,p.z+(a.z-p.z)*t))return no;}
 const page=pages[stage],choices=page.choices.map(([id,label])=>({id,label}));
 if(action.type==="interact")return {...no,handled:true,message:page.prompt,choices};
 if(action.type!=="record"||!choices.some(c=>c.id===action.choice))return no;
 const record={...assessment,reflection:[...(assessment.reflection??[]),action.choice]},completed=reflectionDone(record);
 return {...no,handled:true,changed:true,record,completed,message:completed?"Caderno registrado no grimório com suas próprias prioridades. O relatório permanece parcial; continue as aulas restantes.":"Reflexão anotada. Vá até a próxima ficha do caderno."};
}
