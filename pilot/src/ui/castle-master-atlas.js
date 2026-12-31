// Optional expanded master view; no teleport, no state mutation, no render loop.
import {buildCastleMasterplan} from "../castle-masterplan.js";
import {mountLote8VerticalAtlas} from "./lote8-atlas.js";
import "./lote8-atlas.css";
const elem=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
// Diagram: widths come from the plan bounds; heights/placement are symbolic.
function elevation(master){
  const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");
  svg.setAttribute("viewBox","0 0 320 142");svg.setAttribute("role","img");
  svg.setAttribute("aria-label","Ilustração original e esquemática dos oito níveis e torres, sem escala externa; estados derivados das plantas");
  svg.style.cssText="width:100%;max-height:170px;display:block;background:#e5d4aa;border-radius:8px;margin:8px 0";
  const shape=(tag,attrs,parent=svg)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));parent.appendChild(e);return e;};
  const text=(x,y,value,attrs={})=>{const e=shape("text",{x,y,fill:"#465648","font-family":"Georgia, serif","font-size":9,"text-anchor":"middle",...attrs});e.textContent=value;return e;};
  const paint=s=>s.status==="accessible"?"#9cb89d":"#b7a98a";
  const ink="#7d6740",accent="#4e6b5b";
  shape("rect",{x:5,y:5,width:310,height:132,rx:4,fill:"none",stroke:ink,"stroke-width":.7});
  shape("rect",{x:9,y:9,width:302,height:124,rx:2,fill:"none",stroke:ink,"stroke-width":.35});
  shape("path",{d:"M16 118 Q75 109 122 116 T304 118 L304 129 H16 Z",fill:"#b0b88f"});
  shape("path",{d:"M18 119 Q85 114 149 120 T303 119",fill:"none",stroke:accent,"stroke-width":.8});
  const floors=master.sectors.filter(s=>s.kind==="floor"&&s.bounds).sort((a,b)=>a.level-b.level);
  const width=s=>s.bounds.maxX-s.bounds.minX,max=Math.max(1,...floors.map(width));
  // The widths are normalized from actual sector bounds; floor heights and
  // external tower placement are deliberately symbolic and explicitly labelled.
  for(const [i,s] of floors.entries()){
    const w=58+92*width(s)/max,x=160-w/2,y=107-i*11;
    shape("rect",{x,y,width:w,height:10.6,rx:.5,fill:paint(s),stroke:ink,"stroke-width":.7});
    shape("path",{d:`M${x-1} ${y+1} H${x+w+1} M${x-1} ${y+9.6} H${x+w+1}`,stroke:ink,"stroke-width":.5,fill:"none"});
    for(const dx of [-w*.31,-w*.18,w*.18,w*.31]){
      shape("path",{d:`M${160+dx-1.4} ${y+8} V${y+4.4} Q${160+dx} ${y+1.6} ${160+dx+1.4} ${y+4.4} V${y+8} Z`,fill:"#536859",opacity:.8});
    }
    text(160,y+7.5,s.level,{"font-size":7,"font-weight":700});
  }
  const top=floors.at(-1);if(top){const w=58+92*width(top)/max,y=107-(floors.length-1)*11;shape("path",{d:`M${160-w/2-3} ${y} L160 ${y-13} L${160+w/2+3} ${y} Z`,fill:"#79816b",stroke:ink,"stroke-width":.8});}
  const towers=master.sectors.filter(s=>s.kind==="annex"&&s.id.includes("tower")&&s.bounds);
  const positions=towers.length<=3?[45,267,239]:[33,62,258,287];
  for(const [i,s] of towers.entries()){
    const x=positions[i%positions.length],w=Math.max(15,Math.min(23,26*width(s)/max)),h=48+(i%2)*13,y=117-h;
    shape("rect",{x:x-w/2,y,width:w,height:h,fill:paint(s),stroke:ink,"stroke-width":.8});
    shape("path",{d:`M${x-w/2-3} ${y} L${x} ${y-20} L${x+w/2+3} ${y} Z`,fill:"#78836d",stroke:ink,"stroke-width":.8});
    shape("path",{d:`M${x} ${y-20} v-7 m0 0 l-7 2 7 2`,fill:"none",stroke:ink,"stroke-width":.6});
    for(const yy of [y+8,y+23,y+36])shape("path",{d:`M${x-2} ${yy+6} V${yy+2} Q${x} ${yy-2} ${x+2} ${yy+2} V${yy+6} Z`,fill:"#526855"});
    shape("path",{d:`M${x-w/2} ${y+16} H${x+w/2}`,stroke:ink,"stroke-width":.5});
  }
  text(160,17,"ACADEMIA AURORA",{"font-size":10,"font-weight":700});
  text(160,128,"ELEVAÇÃO ESQUEMÁTICA · SEM ESCALA EXTERNA",{"font-size":7});
  return svg;
}
export function updateMasterAtlas(dialog,options){
  const master=buildCastleMasterplan(options);
  let details=dialog.querySelector("#castleMasterOverview");
  if(!details){
    details=elem("details");details.id="castleMasterOverview";
    const summary=elem("summary","Mapa vertical · visão geral do castelo");summary.style.cssText="padding:12px 0;cursor:pointer;color:#f0d6a1;font-weight:700";
    details.append(summary);dialog.querySelector(".atlas-layout").after(details);
  }
  while(details.children.length>1)details.lastChild.remove();
  const section=elem("section");section.style.cssText="padding:12px;border:1px solid #9c885c;border-radius:8px;background:#112639;margin-bottom:12px";
  const c=master.counts;
  section.append(elem("strong",c.levels+" níveis · "+c.academicRooms+" recintos acadêmicos nas plantas"));
  const count=elem("p",c.accessibleSectors+" de "+c.sectors+" setores autorizados nesta etapa da história");count.style.cssText="margin:4px 0;font-size:12px;color:#e5d8b8";section.append(count);
  const summary=elem("p",c.accessibleAcademic+" de "+c.academicRooms+" recintos acadêmicos acessíveis agora. Os demais abrem pela narrativa; não é uma contagem de ambientes explorados.");
  summary.style.cssText="font-size:12px;margin:6px 0;color:#c1d2ce";section.append(summary);
  const hint=elem("p","Diagrama esquemático; não representa distâncias externas. Toque em um setor para consultar sua planta; não há viagem rápida.");
  hint.style.cssText="font-size:11px;color:#d4c4a2";section.append(hint);
  const choose=id=>{if(typeof options.selectSector==="function")options.selectSector(id);else dialog.querySelector("[data-map-sector='"+id+"']")?.click();};
  const vertical=mountLote8VerticalAtlas(dialog,master,{records:options.atlasDiscoveryRecords??[],selectSector:choose});
  section.append(vertical.section);
  const classicElevation=elem("details");classicElevation.append(elem("summary","Elevação esquemática anterior"),elevation(master));section.append(classicElevation);
  const grid=elem("div");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:6px";
  const floors=master.sectors.filter(s=>s.kind==="floor").sort((a,b)=>b.level-a.level);
  const groups=[["Níveis principais",floors],["Torres, mezanino e subsolo",master.sectors.filter(s=>s.kind==="annex")],["Residências e exterior",master.sectors.filter(s=>s.kind==="residence"||s.kind==="exterior"||s.kind==="ceremony")],["Pontes aéreas",master.sectors.filter(s=>s.kind==="bridge")]];
  for(const [name,sectors] of groups){
    const heading=elem("h3",name);heading.style.cssText="grid-column:1/-1;color:#e2c28d;font:600 12px Georgia;margin:8px 0 0";grid.append(heading);
    for(const s of sectors){
      const b=elem("button");b.type="button";b.dataset.masterSector=s.id;b.style.cssText="text-align:left;min-height:44px;overflow-wrap:break-word;line-height:1.3;font-size:12px;padding:8px;"+(s.status==="accessible"?"border-color:#9ac8af":"border-color:#786e61;background:#293343");
      b.append(elem("span",s.label),elem("small",(s.status==="accessible"?"Aberto":s.id==="ceremony-selection"&&options.ceremonyCompleted?"Cerimônia concluída":"Selado")+(s.id===master.currentSector?" · Você está aqui":"")));
      b.lastChild.style.cssText="display:block;margin-top:3px;font-size:10px;color:#c1d2ce";
      b.addEventListener("click",()=>{choose(s.id);details.open=false;});
      grid.append(b);
    }
  }
  section.append(grid);
  const current=master.sectors.find(s=>s.id===master.currentSector);
  if(current){
    const destinations=[...new Set(master.edges.filter(e=>e.from===current.id&&e.allowed).map(e=>e.to))];
    const caption=elem("p",destinations.length?"Saídas autorizadas deste setor: "+destinations.map(id=>master.sectors.find(s=>s.id===id).label).join(" · "):"Nenhuma saída adicional autorizada agora.");
    caption.style.cssText="font-size:12px;line-height:1.5;color:#d4c4a2;margin:12px 0 0";section.append(caption);
  }
  details.append(section);return master;
}
