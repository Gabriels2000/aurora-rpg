const NS="http://www.w3.org/2000/svg",W=1000,H=600;
export const LESSON_GESTURE_CSS=`
#lessonDialog .gesture-card{margin:9px 0;padding:9px;border:1px solid #9db4b077;border-radius:14px;background:linear-gradient(150deg,#314b55,#132832);text-align:center}
#lessonDialog .gesture-card strong{font:700 15px Georgia,serif;color:#ffe5af}
#lessonDialog .gesture-reference{display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px;color:#d3e4dc;margin:5px 0}
#lessonDialog .gesture-reference svg{width:116px;height:70px;border:1px solid #bfa16a66;border-radius:8px;background:#10252b}
#lessonDialog .gesture-board{display:block;margin:5px auto;width:100%;height:auto;aspect-ratio:5/3;max-height:46vh;max-width:100%;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:11px;outline:none;background:#10252b;cursor:crosshair}
#lessonDialog .gesture-board:focus-visible{outline:3px solid #c6dc99;outline-offset:2px}
#lessonDialog .gesture-card .gesture-tip{font-size:11px;color:#c4d5d7;line-height:1.35;margin:6px 0}
#lessonDialog .gesture-controls{display:flex;gap:7px;justify-content:center}
#lessonDialog .gesture-controls button{flex:1;min-width:0;font-size:12px}
/* Landscape: keep the live plate and its actions in one fixed-size pane.
   Long lesson instructions stay available in a separate scrollable rail. */
@media(max-height:450px) and (min-width:560px) and (orientation:landscape){
 #lessonDialog.gesture-active{width:min(800px,calc(100vw - 12px));max-height:calc(100vh - 12px);max-height:calc(100dvh - 12px);padding:8px;overflow:hidden}
 #lessonDialog.gesture-active header{height:44px;min-height:44px;margin:0 0 6px}
 #lessonDialog.gesture-active header h2{font-size:17px}
 #lessonDialog.gesture-active header button{min-height:44px}
 #lessonDialog.gesture-active #lessonBody{height:calc(100vh - 82px);height:calc(100dvh - 82px);display:grid;grid-template-columns:minmax(150px,27%) minmax(0,1fr);gap:8px;overflow:hidden;min-height:0}
 #lessonDialog .gesture-context{min-width:0;min-height:0;padding-right:4px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin}
 #lessonDialog .gesture-context h3{font-size:15px;margin:5px 0}
 #lessonDialog .gesture-context p{font-size:12px;line-height:1.35;margin:5px 0}
 #lessonDialog .gesture-context button{min-height:44px;font-size:12px}
 #lessonDialog .gesture-context .lesson-simulation{padding:6px}
 #lessonDialog .gesture-card{box-sizing:border-box;margin:0;padding:7px;display:grid;grid-template-columns:minmax(88px,24%) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto auto;gap:5px;min-width:0;min-height:0}
 #lessonDialog .gesture-card strong,#lessonDialog .gesture-controls,#lessonDialog .gesture-tip{grid-column:1/-1}
 #lessonDialog .gesture-reference{display:grid;align-content:center;justify-items:center;gap:4px;margin:0;font-size:11px}
 #lessonDialog .gesture-reference svg{max-width:100%;height:auto;aspect-ratio:5/3}
 #lessonDialog .gesture-board{width:100%;height:100%;min-height:0;max-height:none;aspect-ratio:auto;margin:0;align-self:stretch}
 #lessonDialog .gesture-card .gesture-tip{font-size:10px;line-height:1.25;margin:0}
 #lessonDialog .gesture-controls button{min-height:46px;padding:5px 8px}
}
/* Very narrow portrait uses a single board card that fits after scrolling. */
@media(max-width:360px){#lessonDialog.gesture-active{width:calc(100vw - 12px);max-width:calc(100vw - 12px);padding:10px}#lessonDialog .gesture-card{padding:7px}#lessonDialog .gesture-reference{gap:5px;margin:3px 0}#lessonDialog .gesture-reference svg{width:96px;height:58px}#lessonDialog .gesture-card .gesture-tip{font-size:10px;margin:4px 0}#lessonDialog .gesture-controls button{min-height:46px;padding:6px}}

`;
export function lessonGestureBoard(doc,pattern,onEvaluate){
 const html=(tag,text,cls)=>{const n=doc.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const svgNode=(tag,attrs={})=>{const node=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));return node;};
 const makeSvg=()=>svgNode("svg",{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:"xMidYMid meet"});
 const point=p=>[p[0]*W,p[1]*H],poly=points=>points.map(p=>point(p).join(",")).join(" ");
 const path=(points,stroke,width,attrs={})=>svgNode("polyline",{points:poly(points),fill:"none",stroke,"stroke-width":width,"stroke-linecap":"round","stroke-linejoin":"round",...attrs});
 const card=html("section",null,"gesture-card");card.dataset.gesture=pattern.id;card.dataset.action=pattern.action;
 card.append(html("strong",pattern.guide?"Treino de precisão • siga o mestre":"Prova de precisão • reproduza o modelo"));
 const ref=html("div",null,"gesture-reference"),mini=makeSvg();
 mini.setAttribute("aria-label","Modelo de referência original");mini.append(path(pattern.points,"#e6bd6d",14));
 for(const [i,p] of pattern.waypoints.entries()){
  const [x,y]=point(p);const c=svgNode("circle",{cx:x,cy:y,r:15,fill:"#a9dec6"});mini.append(c);
  const t=svgNode("text",{x:x+18,y:y-20,fill:"#f4e3b1","font-size":58});t.textContent=pattern.labels[i];mini.append(t);
 }
 ref.append(html("span","Modelo de referência"),mini);card.append(ref);
 const svg=makeSvg();svg.classList.add("gesture-board");svg.tabIndex=0;svg.setAttribute("role","application");svg.setAttribute("aria-label","Placa de traçado. Desenhe com toque ou mouse. Teclado: setas movem o cursor; espaço inicia o traço; Enter encerra.");
 const outline=svgNode("rect",{x:12,y:12,width:976,height:576,rx:28,fill:"#132c35",stroke:"#847c55","stroke-width":4});svg.append(outline);
 for(let x=100;x<W;x+=100)svg.append(svgNode("line",{x1:x,y1:25,x2:x,y2:H-25,stroke:"#48636c","stroke-opacity":.28,"stroke-width":2}));
 for(let y=100;y<H;y+=100)svg.append(svgNode("line",{x1:25,y1:y,x2:W-25,y2:y,stroke:"#48636c","stroke-opacity":.28,"stroke-width":2}));
 if(pattern.guide){svg.append(path(pattern.points,"#a8bda147",36),path(pattern.points,"#d3ca83",5,{"stroke-dasharray":"13 11"}));}
 else {
  // No ghost trace in the individual challenge, only landmark labels.
 }
 for(const [i,p] of pattern.waypoints.entries()){
  const [x,y]=point(p);svg.append(svgNode("circle",{cx:x,cy:y,r:i===0?24:17,fill:"#183c41",stroke:i===0?"#e4ce7f":"#a3d0c5","stroke-width":4}));
  const t=svgNode("text",{x:x+29,y:y-25,fill:"#eddfb7","font-size":39});t.textContent=pattern.labels[i];svg.append(t);
 }
 const trace=path([],"#f8d888",11),halo=path([],"#efcc7955",26),cursor=svgNode("circle",{cx:0,cy:0,r:15,fill:"#fff2ba",stroke:"#d7ae66","stroke-width":4,visibility:"hidden"});
 svg.append(halo,trace,cursor);card.append(svg);
 const tip=html("p","Toque e arraste sem levantar o dedo, do início ao fim. Teclado: selecione a placa, mova com as setas, Espaço inicia, Enter encerra.","gesture-tip");card.append(tip);
 const controls=html("div",null,"gesture-controls"),reset=html("button","Limpar traço"),submit=html("button","Conferir meu traço");reset.type=submit.type="button";submit.disabled=true;submit.dataset.lessonAction=pattern.action;controls.append(reset,submit);card.append(controls);
 let points=[],pointer=null,drawing=false,keyboardMode=false,keyboardCursor=pattern.waypoints[0].slice();
 function update(){const pts=poly(points);halo.setAttribute("points",pts);trace.setAttribute("points",pts);submit.disabled=drawing||points.length<4;const current=keyboardMode?keyboardCursor:points.at(-1);cursor.setAttribute("visibility",current?"visible":"hidden");if(current){const [x,y]=point(current);cursor.setAttribute("cx",x);cursor.setAttribute("cy",y);}}
 function add(p){if(points.length>=768)return;if(!points.length||Math.hypot(p[0]-points.at(-1)[0],p[1]-points.at(-1)[1])>.001)points.push(p);}
 function conv(e){const m=svg.getScreenCTM();if(!m)return null;const q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const p=q.matrixTransform(m.inverse());return [p.x/W,p.y/H];}
 function inBoard(p){return p&&p.every(x=>x>=0&&x<=1);}
 function discard(){points=[];pointer=null;drawing=false;update();}
 svg.addEventListener("pointerdown",e=>{if(pointer!==null||e.button!==0)return;const p=conv(e);if(!inBoard(p))return;e.preventDefault();keyboardMode=false;points=[];pointer=e.pointerId;drawing=true;svg.setPointerCapture(e.pointerId);add(p);update();});
 svg.addEventListener("pointermove",e=>{if(e.pointerId!==pointer||!drawing)return;e.preventDefault();const samples=e.getCoalescedEvents?.();for(const s of samples?.length?samples:[e]){const p=conv(s);if(!inBoard(p)){discard();return;}add(p);}update();});
 svg.addEventListener("pointerup",e=>{if(e.pointerId!==pointer)return;e.preventDefault();const p=conv(e);if(!inBoard(p)){discard();return;}add(p);pointer=null;drawing=false;update();});
 svg.addEventListener("pointercancel",e=>{if(e.pointerId===pointer)discard();});
 svg.addEventListener("lostpointercapture",e=>{if(e.pointerId===pointer)discard();});
 svg.addEventListener("keydown",e=>{
  const delta={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]}[e.key];
  if(!delta&&![" ","Enter","Escape"].includes(e.key))return;e.preventDefault();e.stopPropagation();if(pointer!==null)return;
  keyboardMode=true;
  if(delta){keyboardCursor=keyboardCursor.map((v,i)=>Math.max(.01,Math.min(.99,v+delta[i])));if(drawing)add(keyboardCursor.slice());}
  else if(e.key===" "&&!e.repeat){points=[];drawing=true;add(keyboardCursor.slice());}
  else if(e.key==="Enter"&&drawing)drawing=false;
  else if(e.key==="Escape"){drawing=false;points=[];keyboardCursor=pattern.waypoints[0].slice();}
  update();
 });
 reset.addEventListener("click",()=>{if(pointer!==null&&svg.hasPointerCapture(pointer))svg.releasePointerCapture(pointer);keyboardCursor=pattern.waypoints[0].slice();discard();});
 let submitted=false,pendingTap=null;
 const evaluate=()=>{if(pendingTap!==null){clearTimeout(pendingTap);pendingTap=null;}if(!submit.isConnected||!submit.closest("dialog[open]")||submit.disabled||submitted)return;submitted=true;onEvaluate({type:"gesture",id:pattern.action,points:points.map(p=>p.slice())});};
 // Prefer native click (including keyboard activation). Some touch contexts
 // suppress the synthetic click immediately after a captured pen stroke.
 // A delayed fallback preserves the same explicit button press without
 // re-rendering while the browser is still dispatching pointer/click events.
 submit.addEventListener("pointerup",e=>{if(e.pointerType==="touch"&&!submit.disabled){if(pendingTap!==null)clearTimeout(pendingTap);pendingTap=setTimeout(evaluate,400);}});
 submit.addEventListener("click",evaluate);
 return card;
}
