import {auroraUiArt} from "./aurora-ui-art.js";
import {mountBoundedPages,shortScreen} from "./bounded-pages.js";
// Sections keep their original controls, listeners and IDs. Only presentation
// changes, with no calendar or permission logic in this module.
export function mountTodayTabs(doc){
 const panel=doc.getElementById("todayPanel");if(!panel)return null;
 const byId=id=>doc.getElementById(id);
 const scopes=[
  ["current","Atual",[byId("todayMissionTitle")?.closest(".today-section"),byId("todaySideQuest"),byId("narrativeAgenda")]],
  ["lessons","Aulas",[byId("todayClasses")?.closest(".today-section"),byId("lessonAccess")]],
  ["routine","Rotina",[byId("todayAgenda")?.closest(".today-section")]],
  ["rest","Descanso",[byId("endDayButton")?.closest(".today-section")]]
 ];
 const nav=doc.createElement("nav");nav.id="todayTabs";nav.setAttribute("aria-label","Seções da agenda");byId("todayDay").after(nav);
 const buttons=new Map();
 const list=byId("todayAgenda"),classes=byId("todayClasses");
 const pagers=[
  mountBoundedPages(doc,{host:list.parentElement,label:"Páginas da rotina",items:()=>Array.from(list.children),size:()=>shortScreen(doc)?2:4}),
  mountBoundedPages(doc,{host:classes.parentElement,label:"Aulas de hoje",items:()=>Array.from(classes.children),size:()=>1})
 ];
 let active="current";
 function select(id){
  active=scopes.some(s=>s[0]===id)?id:"current";panel.dataset.todayScope=active;
  for(const [key,,nodes] of scopes){for(const node of nodes)if(node)node.hidden=key!==active;buttons.get(key)?.setAttribute("aria-pressed",String(key===active));}
  for(const pager of pagers)pager.refresh(true);panel.scrollTop=0;
 }
 for(const [id,label] of scopes){const b=doc.createElement("button");b.type="button";b.dataset.todayScope=id;const caption=doc.createElement("span");caption.textContent=label;b.append(auroraUiArt(doc,({current:"quest",lessons:"magia",routine:"astronomia",rest:"residence"})[id]),caption);b.addEventListener("click",()=>select(id));nav.append(b);buttons.set(id,b);}
 // The existing school clock refresh replaces list rows. Reapply pagination
 // to the newly rendered rows, without advancing time or rewriting the save.
 const observer=new doc.defaultView.MutationObserver(()=>{for(const pager of pagers)pager.refresh();});
 observer.observe(list,{childList:true});observer.observe(classes,{childList:true});
 new doc.defaultView.MutationObserver(()=>{if(!panel.hidden)select("current");}).observe(panel,{attributes:true,attributeFilter:["hidden"]});
 doc.defaultView.addEventListener("resize",()=>{for(const pager of pagers)pager.refresh();});
 select("current");return {select,get active(){return active;}};
}
export function relocateResetControl(doc){
 const original=doc.getElementById("resetProgress"),journey=doc.getElementById("journey");
 if(!original||!journey)return false;
 const details=doc.createElement("details");details.id="journeyDangerZone";const summary=doc.createElement("summary");summary.textContent="Gerenciar jornada";
 const help=doc.createElement("p");help.textContent="Exporte uma cópia antes de reiniciar. A ação exige confirmação e apaga o progresso indicado.";
 details.append(summary,help,original);journey.querySelector("form").before(details);return true;
}
