import {ARRIVAL_LUMEN_GESTURE} from "../arrival-lumen.js";
import {evaluateLessonGesture} from "../lesson-gesture.js";
import {LESSON_GESTURE_CSS,lessonGestureBoard} from "./lesson-gesture-board.js";
// Compact bottom-sheet during the real demo; the trace opens only after
// the training object has responded. Reuses the actual touch/keyboard board.
export function mountArrivalLumenLesson({doc=document,onOpenDemo,onCancel,onComplete,clearInput}={}){
 const dialog=doc.createElement("dialog");dialog.id="arrivalLumenDialog";dialog.setAttribute("aria-labelledby","arrivalLumenTitle");
 const style=doc.createElement("style");style.textContent=LESSON_GESTURE_CSS.replaceAll("#lessonDialog","#arrivalLumenDialog").replaceAll("#lessonBody","#arrivalLumenBody")+
  '#arrivalLumenDialog{box-sizing:border-box;width:min(570px,calc(100vw - 24px));max-height:calc(100dvh - 18px);margin:auto;padding:12px;border:1px solid #ba9d62;border-radius:15px;background:#132d39;color:#f2e4c2;overflow:auto}'+
  '#arrivalLumenDialog::backdrop{background:rgba(4,16,21,.18)}'+
  '#arrivalLumenDialog[data-mode="demo"]{margin:auto auto max(12px,env(safe-area-inset-bottom));background:#112a36f2}'+
  '#arrivalLumenDialog[data-mode="demo"]::backdrop{background:transparent}'+
  '#arrivalLumenDialog h2{font:700 19px Georgia,serif;margin:0;color:#f4d89c}'+
  '#arrivalLumenDialog header{display:flex;align-items:center;justify-content:space-between;gap:6px}'+
  '#arrivalLumenDialog p{font:500 13px/1.4 system-ui,sans-serif;margin:8px 0}'+
  '#arrivalLumenDialog button{min-height:44px;border:1px solid #c6a66c;border-radius:10px;padding:7px 12px;background:#e6c78f;color:#172d37;font:700 13px system-ui,sans-serif}'+
  '#arrivalLumenDialog button:disabled{opacity:.5}#arrivalLumenDialog .arrival-lumen-progress{display:flex;gap:8px;align-items:center;justify-content:center}'+
  '#arrivalLumenDialog .arrival-lumen-progress button{flex:1}#arrivalLumenDialog .arrival-lumen-feedback{color:#ffce83}';
 doc.head.append(style);doc.body.append(dialog);
 let mode=null,observed=false,committing=false;
 const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!==null)n.textContent=text;if(cls)n.className=cls;return n;};
 function button(label,action,fn){const b=el("button",label);b.type="button";b.dataset.arrivalLumen=action;b.addEventListener("click",fn);return b;}
 function header(){const n=el("header",null),h=el("h2","Mestra Elowen · Lumen");h.id="arrivalLumenTitle";n.append(h,button("Agora não","cancel",cancel));return n;}
 function renderDemo(){
   dialog.classList.remove("gesture-active");dialog.dataset.mode="demo";dialog.replaceChildren(header());
   const p=el("p",observed?"A luz dourada respondeu à varinha da Mestra. Sua vez: reproduza o gesto.":"Observe o movimento da varinha e a lanterna de demonstração. Nenhuma das três lanternas do percurso foi alterada.");p.id="arrivalLumenMessage";p.setAttribute("role","status");
   const actions=el("div",null,"arrival-lumen-progress"),next=button("Praticar o gesto","practice",()=>{if(observed){mode="gesture";renderGesture();}});next.disabled=!observed;actions.append(next);dialog.append(p,actions);
 }
 function renderGesture(message=""){
   dialog.dataset.mode="gesture";dialog.classList.add("gesture-active");dialog.replaceChildren(header());const body=el("div",null);body.id="arrivalLumenBody";
   const details=el("section",null,"gesture-context");details.append(el("p","Repita a curva da varinha em um único gesto, de A a C. A primeira lanterna real será sua prática acompanhada; as duas restantes, seu exercício individual."));
   if(message){const note=el("p",message,"arrival-lumen-feedback");note.setAttribute("role","status");details.append(note);}
   body.append(details,lessonGestureBoard(doc,ARRIVAL_LUMEN_GESTURE,proof=>{
      if(mode!=="gesture"||committing||!observed)return;
      const result=evaluateLessonGesture(ARRIVAL_LUMEN_GESTURE,proof.points);
      if(!result.ok){renderGesture(result.reason+" Tente novamente; seu progresso ainda não mudou.");return;}
      committing=true;const saved=onComplete?.({responseObserved:observed,points:proof.points});
      committing=false;if(!saved?.ok){renderGesture(saved?.message||"Não foi possível guardar a prática. Tente novamente.");return;}
      mode=null;dialog.close();clearInput?.();
   }));dialog.append(body);
 }
 function cancel(){if(!mode)return false;mode=null;observed=false;onCancel?.();if(dialog.open)dialog.close();clearInput?.();return true;}
 dialog.addEventListener("cancel",e=>{e.preventDefault();cancel();});
 dialog.addEventListener("close",()=>{if(mode)cancel();});
 function open(){if(mode||dialog.open)return false;observed=false;mode="demo";if(!onOpenDemo?.()){mode=null;return false;}clearInput?.();renderDemo();dialog.showModal();return true;}
 function responseObserved(){if(mode!=="demo"||observed)return;observed=true;renderDemo();}
 return {open,cancel,responseObserved,get active(){return mode!==null;},get mode(){return mode;}};
}
