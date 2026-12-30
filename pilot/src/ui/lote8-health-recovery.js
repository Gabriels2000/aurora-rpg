import "./lote8-health-recovery.css";
export function mountHealthRecoveryOverlay(doc=document){
 const overlay=doc.createElement("div");overlay.id="auroraHealthRecovery";overlay.hidden=true;overlay.tabIndex=-1;overlay.dataset.active="false";overlay.setAttribute("role","alertdialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-labelledby","auroraHealthRecoveryTitle");
 const panel=doc.createElement("div");panel.className="recovery-panel";
 const title=doc.createElement("h2");title.id="auroraHealthRecoveryTitle";title.textContent="Você precisa descansar";
 const text=doc.createElement("p");text.id="auroraHealthRecoveryText";text.setAttribute("aria-live","polite");
 const retry=doc.createElement("button");retry.id="auroraHealthRecoveryRetry";retry.type="button";retry.textContent="Tentar novamente";retry.hidden=true;
 panel.append(title,text,retry);overlay.append(panel);doc.body.append(overlay);
 let fn=null;retry.addEventListener("click",()=>fn?.());
 const keydown=e=>{if(overlay.hidden)return;if(e.key==="Tab"||e.key==="Escape"){e.preventDefault();e.stopPropagation();(retry.hidden?overlay:retry).focus({preventScroll:true});}};
 doc.addEventListener("keydown",keydown,true);
 function show(message,action=null,{complete=false}={}){const first=overlay.hidden;overlay.hidden=false;if(first){overlay.dataset.active="false";void overlay.offsetWidth;}overlay.dataset.active="true";overlay.dataset.complete=String(complete);title.textContent=complete?"Recuperação concluída":"Você precisa descansar";retry.textContent=complete?"Continuar":"Tentar novamente";text.textContent=message;fn=action;retry.hidden=!action;(action?retry:overlay).focus({preventScroll:true});}
 function hide(){overlay.dataset.active="false";overlay.hidden=true;fn=null;retry.hidden=true;}
 return {show,hide,status:()=>({visible:!overlay.hidden,active:overlay.dataset.active==="true",message:text.textContent,retry:!retry.hidden}),dispose(){doc.removeEventListener("keydown",keydown,true);overlay.remove();fn=null;}};
}
