import {learnedQuickSpells,quickSpellByKey,normalizeActiveQuickSpell} from "../quick-spells.js";
import "./quick-spells.css";
export function mountQuickSpells({getState,cast,canOpen,clearInput,doc=document}){
 const magic=doc.getElementById("magic"),nav=doc.getElementById("actions"),label=magic.querySelector("span");
 label.classList.add("quick-active-label");
 const toggle=doc.createElement("button");toggle.id="quickSpellToggle";toggle.type="button";
 toggle.setAttribute("aria-label","Selecionar feitiço (Q)");toggle.title="Selecionar feitiço · Q";
 toggle.setAttribute("aria-haspopup","dialog");toggle.setAttribute("aria-controls","quickSpellDialog");toggle.setAttribute("aria-expanded","false");
 toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h14m-4-4 4 4-4 4M21 17H7m4-4-4 4 4 4"/></svg>';
 nav.insertBefore(toggle,magic.nextSibling);
 const dialog=doc.createElement("dialog");dialog.id="quickSpellDialog";dialog.setAttribute("aria-labelledby","quickSpellTitle");
 const header=doc.createElement("header"),title=doc.createElement("h2"),close=doc.createElement("button");
 title.id="quickSpellTitle";title.textContent="Feitiços aprendidos";close.type="button";close.textContent="×";close.setAttribute("aria-label","Fechar seletor");close.id="quickSpellClose";header.append(title,close);dialog.append(header);
 const status=doc.createElement("p");status.id="quickSpellStatus";status.setAttribute("aria-live","polite");dialog.append(status);
 const list=doc.createElement("div");list.id="quickSpellList";dialog.append(list);
 const note=doc.createElement("p");note.className="quick-spell-note";note.textContent="Escolha sem conjurar. 1–9 e 0 são atalhos; as aplicações supervisionadas precisam do alvo correto.";dialog.append(note);doc.body.append(dialog);
 const toast=doc.createElement("div");toast.id="quickSpellFeedback";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");toast.hidden=true;doc.body.append(toast);
 let learned=[],active=null,signature=null,feedbackUntil=null;
 function feedback(text,tone="notice"){
  if(feedbackUntil!==null)clearTimeout(feedbackUntil);
  toast.textContent=text;toast.dataset.tone=tone;toast.hidden=false;
  feedbackUntil=setTimeout(()=>{toast.hidden=true;feedbackUntil=null;},2400);
 }
 function clearFeedback(){if(feedbackUntil!==null)clearTimeout(feedbackUntil);feedbackUntil=null;toast.hidden=true;}
 function updateMagic(){
  const spell=learned.find(s=>s.id===active);
  magic.disabled=!spell;
  magic.dataset.activeSpell=spell?.id??"";
  magic.style.setProperty("--quick-spell-color",spell?.color??"#c0ad84");
  label.textContent=spell?.shortName??"Bloqueado";
  magic.setAttribute("aria-label",spell?"Conjurar "+spell.name+" (tecla "+spell.key+")":"Feitiço ainda bloqueado");
  magic.title=spell?spell.name+" · "+spell.key:"Aprenda Lumen primeiro";
 }
 function renderList(){
  list.replaceChildren();
  status.textContent=learned.length?learned.length+" feitiço"+(learned.length===1?" aprendido":"s aprendidos")+" · "+(learned.find(s=>s.id===active)?.name??"nenhum")+" ativo":
    "Nenhum feitiço aprendido. Converse com Mestra Elowen para aprender Lumen.";
  for(const spell of learned){
   const b=doc.createElement("button");b.type="button";b.dataset.quickSpell=spell.id;b.setAttribute("aria-pressed",String(spell.id===active));b.style.setProperty("--quick-spell-color",spell.color);
   const key=doc.createElement("kbd");key.textContent=spell.key;
   const body=doc.createElement("span"),name=doc.createElement("strong"),scope=doc.createElement("span");name.textContent=spell.name;scope.textContent=spell.scope;scope.className="quick-scope";body.append(name,scope);b.append(key,body);
   if(spell.id===active){const marker=doc.createElement("span");marker.className="quick-selected";marker.textContent="Ativo";b.append(marker);}
   b.addEventListener("click",()=>choose(spell.id));list.append(b);
  }
 }
 function refresh(force=false){
  const s=getState(),next=[s.spellUnlocked,s.registered,s.lessonProgress,s.spellPractice,s.accessEvents];
  if(!force&&signature&&next.every((v,i)=>v===signature[i]))return;
  signature=next;learned=learnedQuickSpells(s);active=normalizeActiveQuickSpell(active,learned);updateMagic();
  if(dialog.open)renderList();
 }
 function select(id){refresh();if(!learned.some(s=>s.id===id))return false;active=id;updateMagic();if(dialog.open)renderList();return true;}
 function choose(id){if(!select(id)){status.textContent="Feitiço ainda indisponível. Aprenda e demonstre primeiro.";return false;}dialog.close();return true;}
 function open(){
  if(dialog.open){dialog.close();return true;}
  if(!canOpen())return false;
  clearInput();clearFeedback();refresh(true);renderList();dialog.showModal();toggle.setAttribute("aria-expanded","true");return true;
 }
 function handleSelectorKey(event){
  if(!dialog.open)return false;
  const spell=quickSpellByKey(event.key);
  if(spell&&!event.repeat){event.preventDefault();choose(spell.id);return true;}
  if(event.key.toLowerCase()==="q"&&!event.repeat){event.preventDefault();dialog.close();return true;}
  return true; // native dialog handles Tab/Escape; never cast into the world.
 }
 function castActive(){refresh();if(active)cast(active);}
 toggle.addEventListener("click",open);magic.addEventListener("click",castActive);close.addEventListener("click",()=>dialog.close());
 dialog.addEventListener("close",()=>{toggle.setAttribute("aria-expanded","false");clearInput();});
 refresh(true);
 return {dialog,refresh,open,select,handleSelectorKey,feedback,clearFeedback,status:()=>({active,learned:learned.map(s=>s.id),open:dialog.open})};
}
