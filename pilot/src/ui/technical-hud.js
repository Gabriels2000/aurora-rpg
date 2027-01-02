import {mountSecondaryHudStack} from "./hud-stack.js";
// Unified real settings disclosure. The original control IDs and listeners
// remain authoritative, including the separately mounted audio settings.
export function mountTechnicalHud(root=document,{clearInput=()=>{}}={}){
 const panel=root.getElementById("technicalHud"),toggle=root.getElementById("technicalHudToggle"),controls=root.getElementById("technicalHudControls");
 if(!panel||!toggle||!controls)return;
 mountSecondaryHudStack(root);
 toggle.setAttribute("aria-label","Opções de jogo");
 const make=(tag,id,text)=>{const e=root.createElement(tag);if(id)e.id=id;if(text)e.textContent=text;return e;};
 const heading=make("h2","technicalHudHeading","Opções");controls.prepend(heading);
 const rotate=root.getElementById("cameraRotate"),zoom=root.getElementById("cameraZoom");
 if(rotate&&zoom){rotate.textContent="↻ Câmera";controls.insertBefore(rotate,zoom);}
 const build=root.getElementById("mobileBuildInfo"),source=root.getElementById("buildCommit"),asset=root.getElementById("assetCredit");
 if(build&&source)build.textContent=source.textContent;
 if(asset)controls.append(asset);
 const uiLabel=make("label","hudComfortLabel","Interface");
 const ui=make("select","hudComfort");ui.setAttribute("aria-label","Tamanho da interface");
 for(const [value,label] of [["compact","Compacta"],["comfort","Confortável"]]){const opt=make("option",null,label);opt.value=value;ui.append(opt)}
 uiLabel.append(ui);controls.append(uiLabel);
 ui.addEventListener("change",()=>root.body.classList.toggle("hud-comfort",ui.value==="comfort"));
 const diagnostics=make("section","technicalDiagnostics");diagnostics.setAttribute("aria-label","Diagnóstico de renderização");
 diagnostics.append(make("h3",null,"Diagnóstico"),make("p","technicalEffective","Qualidade efetiva: —"),make("p","technicalResolution","Resolução: —"));
 const fps=root.getElementById("fps");if(fps)diagnostics.append(fps);if(build)diagnostics.append(build);if(asset)diagnostics.append(asset);
 controls.append(diagnostics);
 const update=()=>{
  if(!panel.open)return;
  const quality=root.getElementById("qualityStatus")?.textContent||"—";
  const requested=root.getElementById("quality")?.selectedOptions?.[0]?.textContent||"—";
  const engine=globalThis.__auroraDebug?.camera?.getScene?.()?.getEngine?.();
  root.getElementById("technicalEffective").textContent="Selecionada: "+requested+" · Efetiva: "+quality+(globalThis.__auroraRenderPolicy?.()?.softwareFallback?" (WebGL software; compatibilidade)":"");
  root.getElementById("technicalResolution").textContent=engine?("Render: "+engine.getRenderWidth()+" × "+engine.getRenderHeight()+" · DPR "+(1/engine.getHardwareScalingLevel()).toFixed(2)):"Render: carregando";
 };
 panel.open=false;
 // Native toggle fires asynchronously. Reset while visible on close and
 // synchronously on summary activation, before a rotated/smaller viewport
 // can present stale scroll offsets. Keyboard activation of summary also
 // generates click; programmatic open keeps the toggle fallback below.
 toggle.addEventListener("click",event=>{
  event.preventDefault();
  if(panel.open){controls.scrollTop=0;panel.open=false;}
  else{panel.open=true;controls.scrollTop=0;clearInput();update();}
 });
 panel.addEventListener("toggle",()=>{if(panel.open){controls.scrollTop=0;clearInput();update();}});
 if(fps)new MutationObserver(update).observe(fps,{childList:true,characterData:true,subtree:true});
 const q=root.getElementById("qualityStatus");if(q)new MutationObserver(update).observe(q,{childList:true,characterData:true,subtree:true});
 root.addEventListener("pointerdown",event=>{if(panel.open&&!panel.contains(event.target))panel.open=false;},{capture:true});
 root.addEventListener("keydown",event=>{if(event.key==="Escape"&&panel.open){panel.open=false;toggle.focus();}});
}
