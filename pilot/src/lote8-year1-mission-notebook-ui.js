// Mounted inside the existing story dialog, disposed by its normal close/speak
// lifecycle. SVG uses the physical canonical stroke coordinates, no new assets.
export function notebookControls({result,onAction,doc=document}){
 const ns="http://www.w3.org/2000/svg";
 const el=(name,text)=>{const n=doc.createElement(name);if(text!==undefined)n.textContent=text;return n};
 const svg=(strokes,{completed=0,active=-1,label="",interactive=false}={})=>{
  const n=doc.createElementNS(ns,"svg");n.setAttribute("viewBox","-.36 -.36 .72 .72");n.setAttribute("role","img");n.setAttribute("aria-label",label);
  n.style.cssText="width:"+ (interactive?"min(170px,45vw)":"56px")+";height:"+(interactive?"min(170px,45vw)":"56px")+";display:block;border:1px solid #b9a575;border-radius:10px;background:#102535;flex:none;"+(interactive?"touch-action:none;user-select:none;":"");
  strokes.forEach(([x1,y1,x2,y2],i)=>{const line=doc.createElementNS(ns,"line");
   for(const [k,v] of Object.entries({x1,y1,x2,y2,stroke:i===active?"#fff0a6":i<completed?"#8eecca":"#b4c2c0","stroke-width":i===active?.052:.037,"stroke-linecap":"round"}))line.setAttribute(k,String(v));
   n.append(line);
  });
  return n;
 };
 const root=el("div");root.id="narrativeChoices";root.dataset.notebookExercise="true";
 root.style.cssText="display:grid;gap:8px;margin:0 0 10px;max-height:44vh;overflow:auto;overscroll-behavior:contain;";
 if(!result.exercise)return root;
 const exercise=result.exercise,progress=el("p","Caderno · "+result.progress+"/"+result.total+" etapas verificadas");
 progress.setAttribute("role","status");root.append(progress,el("p",exercise.prompt));
 if(exercise.glyph){
  const surface=svg(exercise.glyph,{completed:exercise.completedStrokes??0,active:exercise.kind==="trace"?exercise.completedStrokes:-1,label:exercise.rune+" · referência de traços",interactive:true});
  surface.style.margin="0 auto";root.append(surface);
  if(exercise.kind==="trace"){
   let points=[],pointer=null;
   const coord=e=>{const r=surface.getBoundingClientRect();if(!r.width||!r.height)return null;
    return{x:(e.clientX-r.left)/r.width*.72-.36,y:(e.clientY-r.top)/r.height*.72-.36};};
   const ink=doc.createElementNS(ns,"polyline");ink.setAttribute("fill","none");ink.setAttribute("stroke","#f5ca72");ink.setAttribute("stroke-width",".032");ink.setAttribute("stroke-linecap","round");surface.append(ink);
   const append=e=>{const p=coord(e);if(!p||points.length>=128)return;const last=points.at(-1);if(last&&Math.hypot(last.x-p.x,last.y-p.y)<.006)return;
    points.push(p);ink.setAttribute("points",points.map(p=>p.x+","+p.y).join(" "));};
   surface.addEventListener("pointerdown",e=>{if(pointer!==null)return;pointer=e.pointerId;points=[];surface.setPointerCapture?.(pointer);append(e);e.preventDefault();});
   surface.addEventListener("pointermove",e=>{if(e.pointerId===pointer){append(e);e.preventDefault();}});
   surface.addEventListener("pointerup",e=>{if(e.pointerId!==pointer)return;append(e);pointer=null;e.preventDefault();onAction({type:"trace",points});});
   surface.addEventListener("pointercancel",e=>{if(e.pointerId===pointer){pointer=null;points=[];ink.setAttribute("points","");}});
  }
 }
 for(const choice of exercise.choices??[]){
  const b=el("button");b.type="button";b.dataset.notebookChoice=choice.id;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left;display:flex;align-items:center;gap:10px;";
  if(choice.strokes)b.append(svg(choice.strokes,{label:choice.label}));b.append(el("span",choice.label));
  b.addEventListener("click",()=>onAction({type:"choose",choice:choice.id}));root.append(b);
 }
 return root;
}

export function notebookEvidenceFigure(entry,doc=document){
 if(!Array.isArray(entry?.glyphs)||entry.glyphs.length!==2)return null;
 const figure=doc.createElement("figure");figure.dataset.notebookEvidence="true";figure.style.cssText="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:8px 0;";
 for(const item of entry.glyphs){
  const box=doc.createElement("div"),svg=doc.createElementNS("http://www.w3.org/2000/svg","svg"),label=doc.createElement("span");
  svg.setAttribute("viewBox","-.36 -.36 .72 .72");svg.setAttribute("role","img");svg.setAttribute("aria-label","Cópia acadêmica de "+item.name);
  svg.style.cssText="width:64px;height:64px;display:block;border:1px solid #a58a53;border-radius:8px;background:#f4e9cc;";
  for(const [x1,y1,x2,y2] of item.strokes){
   const line=doc.createElementNS("http://www.w3.org/2000/svg","line");
   for(const [key,value] of Object.entries({x1,y1,x2,y2,stroke:"#365553","stroke-width":.042,"stroke-linecap":"round"}))line.setAttribute(key,String(value));
   svg.append(line);
  }
  label.textContent=item.name;box.append(svg,label);figure.append(box);
 }
 const caption=doc.createElement("figcaption");caption.textContent="Reprodução acadêmica · sem tradução definitiva";figure.append(caption);return figure;
}
