// Optional expanded master view; no teleport, no state mutation, no render loop.
import {buildCastleMasterplan} from "../castle-masterplan.js";
const elem=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
// Diagram: widths come from the plan bounds; heights/placement are symbolic.
function elevation(master){
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  svg.setAttribute("viewBox","0 0 300 116");svg.setAttribute("role","img");
  svg.setAttribute("aria-label","Silhueta esquemática dos oito níveis e torres; não representa distâncias reais");
  svg.style.cssText="width:100%;max-height:130px;display:block;background:#0d2030;border-radius:6px;margin:8px 0";
  const shape=(tag,attributes)=>{const e=document.createElementNS(ns,tag);for(const [key,v] of Object.entries(attributes))e.setAttribute(key,String(v));svg.append(e);return e;};
  const floors=master.sectors.filter(s=>s.kind==="floor").sort((a,b)=>a.level-b.level);
  const width=s=>s.bounds.maxX-s.bounds.minX;
  const max=Math.max(...floors.map(width));
  shape("path",{d:"M8 104 Q150 89 292 104 L292 116 H8 Z",fill:"#29464b"});
  for(const [i,s] of floors.entries()){
    const w=42+100*width(s)/max,y=93-i*10;
    shape("rect",{x:150-w/2,y,width:w,height:9.5,rx:1.3,fill:s.status==="accessible"?"#8eac97":"#536372",stroke:"#c1a87a","stroke-width":.65});
    const n=shape("text",{x:150,y:y+7.2,fill:"#0a202c","font-size":7,"font-weight":700,"text-anchor":"middle"});n.textContent=s.level;
  }
  const towers=master.sectors.filter(s=>s.kind==="annex"&&s.id.includes("tower"));
  for(const [i,s] of towers.entries()){
    const x=i===0?51:i===1?249:221,w=Math.max(12,Math.min(25,25*width(s)/max)),h=52+i%2*12,y=103-h;
    shape("rect",{x:x-w/2,y,width:w,height:h,fill:s.status==="accessible"?"#8eac97":"#536372",stroke:"#c1a87a","stroke-width":.65});
    shape("path",{d:`M${x-w/2-3} ${y} L${x} ${y-19} L${x+w/2+3} ${y} Z`,fill:"#b39a69"});
    for(const yy of [y+8,y+24])shape("rect",{x:x-2,y:yy,width:4,height:7,rx:2,fill:"#142b38"});
  }
  return svg;
}
export function updateMasterAtlas(dialog,options){
  const master=buildCastleMasterplan(options);
  let details=dialog.querySelector("#castleMasterOverview");
  if(!details){
    details=elem("details");details.id="castleMasterOverview";
    const summary=elem("summary","Visão geral do castelo");summary.style.cssText="padding:12px 0;cursor:pointer;color:#f0d6a1;font-weight:700";
    details.append(summary);dialog.querySelector(".atlas-tabs").after(details);
  }
  while(details.children.length>1)details.lastChild.remove();
  const section=elem("section");section.style.cssText="padding:12px;border:1px solid #9c885c;border-radius:8px;background:#112639;margin-bottom:12px";
  const c=master.counts;
  section.append(elem("strong",c.levels+" níveis · "+c.academicRooms+" recintos acadêmicos nas plantas"));
  const summary=elem("p",c.accessibleAcademic+" acessíveis agora · "+c.lockedAcademic+" selados. Térreo, casas e estufas são contabilizados separadamente.");
  summary.style.cssText="font-size:12px;margin:6px 0;color:#c1d2ce";section.append(summary);
  const hint=elem("p","Diagrama esquemático; não representa distâncias externas. Toque em um setor para consultar sua planta; não há viagem rápida.");
  hint.style.cssText="font-size:11px;color:#d4c4a2";section.append(hint,elevation(master));
  const grid=elem("div");grid.style.cssText="display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:6px";
  const floors=master.sectors.filter(s=>s.kind==="floor").sort((a,b)=>b.level-a.level);
  const groups=[["Níveis principais",floors],["Torres, mezanino e subsolo",master.sectors.filter(s=>s.kind==="annex")],["Residências e exterior",master.sectors.filter(s=>s.kind==="residence"||s.kind==="exterior"||s.kind==="ceremony")]];
  for(const [name,sectors] of groups){
    const heading=elem("h3",name);heading.style.cssText="grid-column:1/-1;color:#e2c28d;font:600 12px Georgia;margin:8px 0 0";grid.append(heading);
    for(const s of sectors){
      const b=elem("button");b.type="button";b.dataset.masterSector=s.id;b.style.cssText="text-align:left;min-height:44px;overflow-wrap:break-word;line-height:1.3;font-size:12px;padding:8px;"+(s.status==="accessible"?"border-color:#9ac8af":"border-color:#786e61;background:#293343");
      b.append(elem("span",s.label),elem("small",(s.status==="accessible"?"Aberto":"Selado")+(s.id===master.currentSector?" · Você está aqui":"")));
      b.lastChild.style.cssText="display:block;margin-top:3px;font-size:10px;color:#c1d2ce";
      b.addEventListener("click",()=>{const target=[...dialog.querySelectorAll("[data-map-sector]")].find(node=>node.dataset.mapSector===s.id);target?.click();details.open=false;});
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
