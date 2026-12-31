// Browser chrome is controlled only by the browser. No CSS substitute,
// orientation lock, navigation, storage write or claim of native fullscreen.
export function fullscreenCapability(doc,win=doc.defaultView){
 const root=doc.documentElement,nav=win?.navigator;
 const standalone=nav?.standalone===true||win?.matchMedia?.("(display-mode: standalone)")?.matches===true||win?.matchMedia?.("(display-mode: fullscreen)")?.matches===true;
 const active=!!(doc.fullscreenElement||doc.webkitFullscreenElement||doc.webkitCurrentFullScreenElement);
 const request=(doc.fullscreenEnabled!==false&&typeof root?.requestFullscreen==="function")?root.requestFullscreen:
  ((doc.webkitFullscreenEnabled!==false&&typeof root?.webkitRequestFullscreen==="function")?root.webkitRequestFullscreen:
   ((doc.webkitFullscreenEnabled!==false&&typeof root?.webkitRequestFullScreen==="function")?root.webkitRequestFullScreen:null));
 const exit=doc.exitFullscreen||doc.webkitExitFullscreen||doc.webkitCancelFullScreen;
 const ios=/iPhone|iPod|iPad/i.test(nav?.userAgent??"")||(nav?.platform==="MacIntel"&&(nav?.maxTouchPoints??0)>1);
 return {standalone,active,request,exit:typeof exit==="function"?exit:null,ios};
}
export function mountFullscreenSettings(doc,container){
 const win=doc.defaultView,make=(tag,text)=>{const e=doc.createElement(tag);if(text)e.textContent=text;return e;};
 const row=make("section");row.id="fullscreenSettings";
 const button=make("button");button.id="fullscreenToggle";button.type="button";button.className="chip";
 const status=make("p");status.id="fullscreenStatus";status.setAttribute("role","status");status.setAttribute("aria-live","polite");button.setAttribute("aria-describedby",status.id);
 const backup=make("small","Antes de instalar ou trocar de navegador, exporte seu save em Salvar.");
 row.append(button,status,backup);container.append(row);
 let working=false,failed=false;
 const help=c=>c.ios?"Safari: Compartilhar → Adicionar à Tela de Início → Abrir como App da Web.":"Menu do navegador → Instalar aplicativo / Adicionar à Tela de Início.";
 function refresh(){
  const c=fullscreenCapability(doc,win);
  button.disabled=working||(c.standalone&&!c.active)||(!c.active&&!c.request&&!c.ios);
  button.textContent=c.active?"Sair da tela cheia":c.standalone?"App da Web aberto":c.request?"Tela cheia":c.ios?"Como jogar em tela cheia":"Tela cheia indisponível";
  button.setAttribute("aria-pressed",String(c.active));
  status.textContent=failed?"O navegador não autorizou a tela cheia. "+help(c):c.active?"Tela cheia nativa ativa.":c.standalone?"Executando como aplicativo instalado.":c.request?"Ative a tela cheia sem alterar a câmera ou o save.":help(c);
 }
 button.addEventListener("click",async()=>{
  const c=fullscreenCapability(doc,win);failed=false;
  if((!c.active&&!c.request)||(c.active&&!c.exit)){refresh();return;}
  working=true;
  try{const action=c.active?c.exit:c.request;await action.call(c.active?doc:doc.documentElement);}catch{failed=true;}finally{working=false;refresh();}
 });
 for(const name of ["fullscreenchange","webkitfullscreenchange"])doc.addEventListener(name,()=>{failed=false;refresh();});
 for(const name of ["fullscreenerror","webkitfullscreenerror"])doc.addEventListener(name,()=>{working=false;failed=true;refresh();});
 for(const mode of ["standalone","fullscreen"])win?.matchMedia?.("(display-mode: "+mode+")")?.addEventListener?.("change",refresh);
 refresh();return {refresh};
}
