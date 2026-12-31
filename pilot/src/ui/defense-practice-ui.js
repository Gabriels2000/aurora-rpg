// World-space interaction opens the same original geometry interaction used in
// Magia, with no "correct" button bypass and no access from the generic HUD.
import {lessonGestureBoard,LESSON_GESTURE_CSS} from "./lesson-gesture-board.js";
export function mountDefensePracticeUI({doc=document,clearInput=()=>{}}={}){
 const el=(tag,text)=>{const n=doc.createElement(tag);if(text)n.textContent=text;return n;};
 const style=el("style");style.textContent=`
 #defensePracticeDialog{box-sizing:border-box;width:min(610px,calc(100vw - 12px));max-width:calc(100vw - 12px);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);padding:12px;border:1px solid #d6b878;border-radius:14px;background:linear-gradient(140deg,#263a4b,#101b29);color:#f3ebd8;overflow:auto;overscroll-behavior:contain}
 #defensePracticeDialog::backdrop{background:#07121b99}
 #defensePracticeDialog header{display:flex;justify-content:space-between;align-items:center;gap:8px}
 #defensePracticeDialog h2{margin:0;font:700 17px Georgia,serif;color:#f4d9a0}
 #defensePracticeDialog button{min-height:46px;border:1px solid #d6b878;border-radius:9px;color:#162639;background:#bfa16a;padding:7px 10px;font-weight:700}
 #defensePracticeDialog button:disabled{opacity:.6}
 #defensePracticeDialog p{margin:7px 0;font-size:12px;line-height:1.4}
 #defensePracticeDialog .defense-feedback{color:#ffcda2;font-size:12px;min-height:1.35em}
 @media(max-height:450px) and (min-width:560px) and (orientation:landscape){
  #defensePracticeDialog.gesture-active{width:min(720px,calc(100vw - 12px));padding:8px}
  #defensePracticeDialog #defenseTraceBody{height:calc(100vh - 98px);height:calc(100dvh - 98px);min-height:0}
  #defensePracticeDialog #defenseTraceBody .gesture-card{height:100%}
  #defensePracticeDialog .defense-feedback{margin:3px 0;line-height:1.2}
 }
 `+LESSON_GESTURE_CSS.replaceAll("#lessonDialog","#defensePracticeDialog").replaceAll("#lessonBody","#unusedDefenseLessonBody");
 doc.head.append(style);
 const dialog=el("dialog");dialog.id="defensePracticeDialog";dialog.classList.add("gesture-active");dialog.setAttribute("aria-labelledby","defenseTraceHeading");
 const header=el("header"),heading=el("h2","Defesa · prática supervisionada");heading.id="defenseTraceHeading";const close=el("button","Fechar");close.type="button";close.addEventListener("click",()=>dialog.close());header.append(heading,close);
 const feedback=el("p");feedback.className="defense-feedback";feedback.setAttribute("aria-live","polite");feedback.setAttribute("role","status");
 const body=el("div");body.id="defenseTraceBody";dialog.append(header,feedback,body);doc.body.append(dialog);
 let pattern=null,onAttempt=null;
 function render(){body.replaceChildren(lessonGestureBoard(doc,pattern,action=>{
  const outcome=onAttempt?.(action.points);if(outcome?.ok){if(dialog.open)dialog.close();return;}
  feedback.textContent=outcome?.message||"Não foi possível registrar. Refaça o gesto.";
  render();
 }));}
 function open(model,attempt){
  if(dialog.open||!model||typeof attempt!=="function")return false;
  clearInput();pattern=model;onAttempt=attempt;heading.textContent=model.heading??(model.guide?"Voss · guarda didática":"Voss · dissipação de treino");
  feedback.textContent=model.instruction??(model.heading?"Execute o mesmo traçado de proteção na placa autorizada.":model.guide?"Siga o traçado de treino no alvo autorizado.":"Observe o modelo e reproduza o contragesto.");
  render();dialog.showModal();return true;
 }
 dialog.addEventListener("close",()=>{clearInput();onAttempt=null;pattern=null;body.replaceChildren();});
 return {dialog,open};
}
