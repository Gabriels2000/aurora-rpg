// Stack the save/schedule row beneath the actual minimap, including wrapped
// objective labels and safe-area offsets. Measure only on layout changes.
export function secondaryHudTops(mapBottom, buttonHeight=44, gap=6){
 if(!Number.isFinite(mapBottom)||mapBottom<0)return null;
 const controls=Math.ceil(mapBottom+gap),panel=controls+Math.ceil(Math.max(44,Number.isFinite(buttonHeight)?buttonHeight:44))+gap;
 return {controls,panel};
}
// Keep the schedule scroller above the quickbar even on short rotated screens.
// If the available strip is very short, the open agenda may cover the minimap,
// but never the quickbar (which keeps the grimoire accessible).
export function agendaHudBounds(panel,actionTop,viewportHeight,gap=6,minPanelHeight=96){
 const viewport=Number.isFinite(viewportHeight)&&viewportHeight>0?viewportHeight:Infinity;
 const bottom=Math.floor(Math.min(viewport-12,Number.isFinite(actionTop)&&actionTop>0?actionTop-gap:Infinity));
 if(!Number.isFinite(bottom))return {panel,limit:null};
 const top=Math.max(8,Math.min(panel,bottom-minPanelHeight));
 return {panel:top,limit:Math.max(0,bottom-top)};
}
// The health card is in the opposite corner on landscape, but overlaps a
// right-aligned agenda on narrow portrait screens. Use the true occupied strip.
export function agendaObstacleTop(actionBox,cornerBox,viewportWidth){
 const valid=b=>b?.width>0&&b?.height>0&&Number.isFinite(b.top);
 const top=[valid(actionBox)?actionBox.top:Infinity,valid(cornerBox)&&Number.isFinite(viewportWidth)&&cornerBox.right>viewportWidth-260?cornerBox.top:Infinity];
 return Math.min(...top);
}
export function mountSecondaryHudStack(root=document,win=root.defaultView??window){
 const map=root.getElementById('miniMapPanel'),today=root.getElementById('todayToggle'),save=root.getElementById('journeyButton'),actions=root.getElementById('actions');
 if(!map||!today||!save)return {dispose(){}};
 let pending=null,last=null;
 const measure=()=>{
  pending=null;
  const bounds=map.getBoundingClientRect();
  if(bounds.width<=0||bounds.height<=0)return;
  const tops=secondaryHudTops(bounds.bottom,Math.max(today.getBoundingClientRect().height,save.getBoundingClientRect().height));
  if(!tops)return;
  const actionBox=actions?.getBoundingClientRect();
  const cornerBox=root.getElementById('aurora-corner-hud')?.getBoundingClientRect();
  const short=win.innerWidth>win.innerHeight&&win.innerHeight<=600;
  const story=root.getElementById('storyPanel')?.getBoundingClientRect();
  const agendaStart=Number.isFinite(story?.bottom)?Math.max(8,story.bottom+6):tops.panel;
  const agenda=agendaHudBounds(agendaStart,agendaObstacleTop(actionBox,cornerBox,win.innerWidth),win.innerHeight,6,short?220:96);
  const next={controls:tops.controls,...agenda};
  if(!last||last.controls!==next.controls)root.body.style.setProperty('--aurora-map-controls-top',`${next.controls}px`);
  if(!last||last.panel!==next.panel)root.body.style.setProperty('--aurora-today-panel-top',`${next.panel}px`);
  if(next.limit!==null&&(!last||last.limit!==next.limit))root.body.style.setProperty('--aurora-agenda-max-height',`${next.limit}px`);
  last=next;
 };
 const schedule=()=>{if(pending==null)pending=win.requestAnimationFrame(measure);};
 const observer=typeof win.ResizeObserver==='function'?new win.ResizeObserver(measure):null;
 observer?.observe(map);observer?.observe(today);observer?.observe(save);if(actions)observer?.observe(actions);
 // Older engines still react to text/visibility and window resize; no CSS
 // anchor positioning support is required, and no continuous RAF is used.
 const fallback=!observer&&typeof win.MutationObserver==='function'?new win.MutationObserver(schedule):null;
 fallback?.observe(map,{subtree:true,characterData:true,childList:true,attributes:true,attributeFilter:['class','hidden']});
 today.addEventListener?.("click",schedule);
 win.addEventListener('resize',measure,{passive:true});win.addEventListener('orientationchange',measure,{passive:true});win.visualViewport?.addEventListener('resize',measure,{passive:true});
 measure();
 return {dispose(){today.removeEventListener?.("click",schedule);observer?.disconnect();fallback?.disconnect();win.removeEventListener('resize',measure);win.removeEventListener('orientationchange',measure);win.visualViewport?.removeEventListener('resize',measure);if(pending!=null)win.cancelAnimationFrame(pending);}};
}
