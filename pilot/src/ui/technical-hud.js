// Keep the desktop diagnostics and their original IDs; collapse technical
// controls to one accessible disclosure on narrow or short touch layouts.
export function mountTechnicalHud(root=document){
 const panel=root.getElementById("technicalHud"),toggle=root.getElementById("technicalHudToggle");
 if(!panel||!toggle)return;
 const build=root.getElementById("mobileBuildInfo"),source=root.getElementById("buildCommit");
 if(build&&source)build.textContent=source.textContent;
 const mobile=globalThis.matchMedia("(max-width:760px), (orientation:landscape) and (max-height:600px)");
 const sync=()=>{panel.open=!mobile.matches;};
 sync();mobile.addEventListener?.("change",sync);
 root.addEventListener("pointerdown",event=>{if(mobile.matches&&panel.open&&!panel.contains(event.target))panel.open=false;},{capture:true});
 root.addEventListener("keydown",event=>{if(event.key==="Escape"&&mobile.matches&&panel.open){panel.open=false;toggle.focus();}});
}
