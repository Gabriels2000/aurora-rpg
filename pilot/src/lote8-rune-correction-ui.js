// Freehand touch/mouse board: no answer button or automatic line completion.
// The small reference never highlights the next stroke.
export function correctionControls(exercise,onTrace,doc=document){
 const root=doc.createElement("div");root.id="narrativeChoices";root.style.cssText="display:grid;gap:6px;margin:0 0 10px;max-height:48vh;overflow:auto;overscroll-behavior:contain";
 const ns="http://www.w3.org/2000/svg",make=(strokes,label,size,interactive=false)=>{
  const svg=doc.createElementNS(ns,"svg");svg.setAttribute("viewBox","-.36 -.36 .72 .72");svg.setAttribute("aria-label",label);svg.setAttribute("role","img");svg.style.cssText="width:"+size+";height:"+size+";display:block;background:#183939;border:1px solid #d5bc77;border-radius:7px;margin:auto;"+(interactive?"touch-action:none;user-select:none;":"");
  for(const [x1,y1,x2,y2] of strokes){const line=doc.createElementNS(ns,"line");for(const [key,v] of Object.entries({x1,y1,x2,y2,stroke:"#eddfa1","stroke-width":.028,"stroke-linecap":"round"}))line.setAttribute(key,String(v));svg.append(line);}
  return svg;
 };
 const label=doc.createElement("p");label.textContent="Vor · "+exercise.completed+"/3 traços conferidos";label.setAttribute("role","status");label.style.cssText="margin:0";
 const reference=make(exercise.reference,"Modelo de Vor", "52px"),surface=make(exercise.reference.slice(0,exercise.completed),"Lousa de traçado livre de Vor","min(180px,42vw,29vh)",true);
 surface.id="runeCorrectionSurface";surface.dataset.traceIndex=String(exercise.index);
 const row=doc.createElement("div");row.style.cssText="display:flex;align-items:center;justify-content:center;gap:10px";row.append(reference,surface);root.append(label,row);
 let pointer=null,points=[];
 const ink=doc.createElementNS(ns,"polyline");ink.setAttribute("fill","none");ink.setAttribute("stroke","#f6b96d");ink.setAttribute("stroke-width",".032");ink.setAttribute("stroke-linecap","round");surface.append(ink);
 function append(e){const r=surface.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*.72-.36,y=(e.clientY-r.top)/r.height*.72-.36;if(![x,y].every(Number.isFinite)||points.length>=128)return;if(points.length&&Math.hypot(x-points.at(-1).x,y-points.at(-1).y)<.006)return;points.push({x,y});ink.setAttribute("points",points.map(q=>q.x+","+q.y).join(" "));}
 surface.addEventListener("pointerdown",e=>{if(pointer!==null)return;pointer=e.pointerId;points=[];surface.setPointerCapture?.(pointer);append(e);e.preventDefault();});
 surface.addEventListener("pointermove",e=>{if(e.pointerId===pointer){append(e);e.preventDefault();}});
 surface.addEventListener("pointerup",e=>{if(e.pointerId!==pointer)return;append(e);pointer=null;e.preventDefault();onTrace(points);});
 surface.addEventListener("pointercancel",e=>{if(e.pointerId===pointer){pointer=null;points=[];ink.setAttribute("points","");}});
 return root;
}
