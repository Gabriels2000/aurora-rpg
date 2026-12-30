// Local schematic depicts identified landmarks, not a second renderer.
export function patrolControls(result,onAction){
 const root=document.createElement("div");root.id="narrativeChoices";root.style.cssText="display:grid;gap:8px;margin:0 0 10px";
 const button=(label,fn,id)=>{const b=document.createElement("button");b.type="button";b.id=id;b.textContent=label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left";b.addEventListener("click",fn);root.append(b);};
 if(result.request)button("Apresentar pedido à professora",()=>onAction({type:"request"}),"patrolRequest");
 if(result.form){
  const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 320 132");svg.setAttribute("role","img");svg.setAttribute("aria-label","Croqui do térreo e pátio: portal ao norte, mural a leste, Elowen no centro; portas de Torre e Subsolo fechadas para este pedido.");svg.style.cssText="width:100%;max-height:150px;background:#122332;border:1px solid #997c48;border-radius:8px";
  const e=(tag,attrs,txt)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(txt)n.textContent=txt;svg.append(n);};
  e("rect",{x:18,y:8,width:284,height:36,rx:6,fill:"#2d3d45",stroke:"#a69260"});e("rect",{x:90,y:50,width:212,height:70,rx:6,fill:"#25443e",stroke:"#a69260"});e("text",{x:160,y:20,fill:"#ffe8bf","font-size":10,"text-anchor":"middle"},"TÉRREO");e("rect",{x:142,y:31,width:36,height:17,fill:"#48675c",stroke:"#ffe8bf"});e("text",{x:160,y:42,fill:"#fff","font-size":8,"text-anchor":"middle"},"PORTAL");
  e("rect",{x:25,y:26,width:56,height:14,fill:"#563743",stroke:"#ad7878"});e("rect",{x:239,y:26,width:56,height:14,fill:"#563743",stroke:"#ad7878"});for(const [x,t] of [[53,"TORRE ×"],[267,"SUBSOLO ×"]])e("text",{x,y:36,fill:"#ffd8cf","font-size":8,"text-anchor":"middle"},t);
  for(const [d,color] of [["M160 48 V74 H268 V102 H164","#d7be7b"],["M160 48 V62 H53 V40","#b98c8d"],["M160 48 V62 H267 V40","#b98c8d"]])e("path",{d,fill:"none",stroke:color,"stroke-width":2.5});
  e("circle",{cx:268,cy:102,r:4,fill:"#d7be7b"});e("circle",{cx:164,cy:102,r:4,fill:"#d7be7b"});e("text",{x:268,y:115,fill:"#ffe8bf","font-size":8,"text-anchor":"middle"},"MURAL");e("text",{x:164,y:115,fill:"#ffe8bf","font-size":8,"text-anchor":"middle"},"ELOWEN");e("text",{x:195,y:66,fill:"#bdcfc9","font-size":9,"text-anchor":"middle"},"PÁTIO");root.append(svg);
  function select(id,label,options){const l=document.createElement("label");l.textContent=label;const s=document.createElement("select");s.id=id;s.style.cssText="display:block;width:100%;min-height:44px;background:#18344a;color:#ffe8bf;border:1px solid #b69d67;border-radius:8px";for(const [value,text] of [["","Selecionar…"],...options]){const o=document.createElement("option");o.value=value;o.textContent=text;s.append(o);}s.value=result.values?.[id==="patrolHour"?"hour":"route"]??"";l.append(s);root.append(l);return s;}
  const h=select("patrolHour","Horário interno previsto",[["19","19h — estudo"],["20","20h — retorno"],["21","21h — observação"],["22","22h — repouso"]]),r=select("patrolRoute","Percurso a demonstrar",[["tower","Portal → torre"],["court-supervised","Portal → mural → Elowen"],["subsoil","Portal → subsolo"]]);
  button("Conferir plano de circulação",()=>onAction({type:"submit",plan:{hour:h.value,route:r.value}}),"patrolSubmit");
 }
 return root.childNodes.length?root:null;
}
