// Optional narrow DOM mount for the existing Chronicle/Agenda. No independent
// game state, geometry, permissions, input loop or save keys.
export function mountCampaignChecklist({session,container,onChange,doc=document}){
 if(!session||!container)throw new TypeError("Campanha exige uma superfície existente.");
 const node=(tag,text)=>{const el=doc.createElement(tag);if(text!==undefined)el.textContent=text;return el;};
 const host=node("section");host.dataset.campaignChecklist="true";host.setAttribute("aria-label","Etapas da missão atual");
 const title=node("h3","Etapas verificadas"),status=node("p");status.setAttribute("aria-live","polite");
 const list=node("ol");list.setAttribute("aria-label","Objetivos da missão");
 const detail=node("details");detail.className="campaign-step-detail";const summary=node("summary","Etapas do objetivo");detail.append(summary,list);
 const controls=node("div"),ack=node("button","Registrar capítulo concluído");ack.type="button";ack.style.minHeight="44px";
 const clear=node("button","Voltar à missão principal");clear.type="button";clear.style.minHeight="44px";
 controls.append(ack,clear);host.append(title,status,detail,controls);container.append(host);
 let focused=null,chapterToAcknowledge=null;
 function refresh(message=""){
  const v=session.view(),data=v.campaign;focused=data.focus;
  const steps=focused?.checklist??[],done=steps.filter(s=>s.done).length;
  title.textContent=(focused?.title??"Etapas da campanha")+(steps.length?" · "+done+"/"+steps.length:"");
  status.textContent=message||(!focused?"Continue por uma atividade realmente autorizada.":focused.next?.label??focused.detail);
  list.replaceChildren();
  for(const step of focused?.checklist??[]){
   const li=node("li",(step.done?"✓ ":"○ ")+step.label);li.dataset.done=String(step.done===true);list.append(li);
  }
  detail.hidden=!focused?.checklist?.length;
  summary.textContent="Etapas do objetivo · "+(focused?.checklist??[]).filter(s=>s.done).length+"/"+(focused?.checklist??[]).length;
  chapterToAcknowledge=data.unacknowledged[0]??null;
  ack.hidden=!chapterToAcknowledge;clear.hidden=data.record.focus===null;
  return v;
 }
 ack.addEventListener("click",()=>{if(chapterToAcknowledge){const r=session.dispatch({type:"acknowledge-chapter",chapterId:chapterToAcknowledge});refresh(r.message);}});
 clear.addEventListener("click",()=>{const r=session.dispatch({type:"clear-focus"});refresh(r.message);if(r.ok)onChange?.();});
 refresh();return Object.freeze({refresh,focus(missionId){const r=session.dispatch({type:"focus",missionId});refresh(r.message);return r;},dispose(){host.remove();}});
}
