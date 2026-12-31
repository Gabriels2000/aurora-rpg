import {ATLAS_MAX_ZOOM} from "./illustrated-atlas.js";
import {mountBoundedPages,shortScreen} from "./bounded-pages.js";
import {auroraUiArt,sectorArt} from "./aurora-ui-art.js";
// Original, local cartography presentation. Reads existing plans/labels only;
// adds no travel action, permission, persistent state or geometry.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function paintAtlasPaper(ctx,w,h){
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,"#f5e7c7");g.addColorStop(.37,"#e6d2a2");g.addColorStop(.75,"#edd9af");g.addColorStop(1,"#c8ad79");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle="#7c634a";ctx.lineWidth=1.35;ctx.strokeRect(4,4,w-8,h-8);ctx.strokeStyle="#a58b58";ctx.lineWidth=.7;ctx.strokeRect(8,8,w-16,h-16);
 // A quiet parchment grain instead of technical graph paper. Deterministic
 // brush specks cannot be confused with paths, walls or navigable landmarks.
 // Short, varied paper fibres in the same bounded number of existing strokes.
 // Deliberate negative space stays clear of cartographic paths and text.
 let seed=37;for(let i=0;i<Math.min(420,Math.floor(w*h/900));i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=10+(seed/4294967296)*(w-20);seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=10+(seed/4294967296)*(h-20);ctx.fillStyle=i%3===0?"#795e3820":i%3===1?"#fff3d93b":"#92724714";ctx.fillRect(x,y,i%3===0?2.1:1.3,i%3===1?1:.65);}
 // Four restrained hand-ink corner ornaments, not map geometry.
 ctx.strokeStyle="#795e3188";ctx.lineWidth=1.2;
 for(const [x,y,sx,sy] of [[14,14,1,1],[w-14,14,-1,1],[14,h-14,1,-1],[w-14,h-14,-1,-1]]){
  ctx.beginPath();ctx.moveTo(x+sx*18,y);ctx.quadraticCurveTo(x,y,x,y+sy*18);ctx.stroke();
 }
}
export function paintAtlasCompass(ctx,w,turn=0){
 const x=w-29,y=30;ctx.save();ctx.translate(x,y);
 ctx.fillStyle="#ecdbb1f0";ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle="#88734e";ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle="#b29a6b";ctx.beginPath();ctx.arc(0,0,12.5,0,Math.PI*2);ctx.stroke();
 for(let i=0;i<8;i++){const a=Math.PI*i/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*12,Math.sin(a)*12);ctx.lineTo(Math.cos(a)*16,Math.sin(a)*16);ctx.stroke();}
 for(let i=0;i<4;i++){ctx.save();ctx.rotate((i+turn)*Math.PI/2);ctx.fillStyle=i===0?"#315957":"#958058";ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(3.5,1);ctx.lineTo(0,4);ctx.lineTo(-3.5,1);ctx.lineTo(0,-12);ctx.fill();ctx.restore();}
 ctx.fillStyle="#f0d18c";ctx.beginPath();ctx.arc(0,0,2,0,Math.PI*2);ctx.fill();
 ctx.font="bold 9px Georgia";ctx.textAlign="center";ctx.fillStyle="#34483e";ctx.fillText("N",turn?20:0,turn?2:-20);ctx.restore();
}
// A heraldic ink cartouche is a page ornament, deliberately placed ONLY in
// available parchment outside the real projected map. It is not a landmark.
export function paintAtlasMarginSeal(ctx,w,h,terrain,reserved=[]){
 if(w<300||h<145)return null;
 const size=Math.min(75,Math.max(54,h*.29)),candidates=[{x:14,y:h-size-12,w:size,h:size},{x:w-size-13,y:h-size-12,w:size,h:size}];
 const box=candidates.find(r=>!overlap(r,terrain)&&!reserved.some(b=>overlap(r,b)));if(!box)return null;
 const x=box.x+size/2,y=box.y+size*.42,r=size*.31;
 ctx.save();ctx.strokeStyle="#9983589c";ctx.lineWidth=.8;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.stroke();ctx.beginPath();ctx.arc(x,y,r*.82,0,2*Math.PI);ctx.stroke();
 ctx.fillStyle="#5e786c88";ctx.beginPath();for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,rad=i%2?r*.34:r*.74;const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;if(!i)ctx.moveTo(px,py);else ctx.lineTo(px,py);}ctx.fill();
 ctx.strokeStyle="#b79963";ctx.lineWidth=.8;ctx.stroke();
 ctx.fillStyle="#816a46";ctx.font="bold 9px Georgia";ctx.textAlign="center";ctx.fillText("AURORA",x,box.y+size*.90);ctx.restore();return box;
}
const COMPACT_LABELS=Object.freeze({
 "Portal da Academia":"Portal da Academia","Pátio central":"Pátio central","Pavilhões de descanso":"Pavilhões","Terraço meridional":"Terraço Sul","Alameda da Chegada":"Alameda","Portão do Claustro dos Arcos":"Claustro dos Arcos","Biblioteca Proibida · subnível":"Biblioteca Proibida","Galeria de Retratos e Estátuas":"Galeria de Retratos"
});
export const compactAtlasLabel=title=>COMPACT_LABELS[title.replace(/\n/g," ")]??title;
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const contains=(r,x,y)=>r&&x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;
function wrap(ctx,text,limit){
 const lines=[];for(const paragraph of text.split("\n")){
  let line="";for(const word of paragraph.split(/\s+/).filter(Boolean)){
    if(ctx.measureText(word).width>limit)return null;
    const next=line?line+" "+word:word;
    if(line&&ctx.measureText(next).width>limit){lines.push(line);line=word;}else line=next;
  }if(line)lines.push(line);
 }return lines.length&&lines.length<=3?lines:null;
}
// Keep full names in the directory; crowded labels are revealed by zoom, never replaced by unexplained numbers.
export function paintAtlasLabels(ctx,labels,project,w,h,scale,zoom,playerPoint,reserved=[]){
 const hits=[],used=[{x:w-52,y:2,w:48,h:50},...reserved];
 if(playerPoint)used.push({x:playerPoint.x-10,y:playerPoint.y-10,w:20,h:20});
 const font=zoom>1.4?12:11,lineHeight=font+3;
 ctx.save();ctx.font="700 "+font+"px Georgia,serif";ctx.textAlign="center";ctx.textBaseline="middle";
 for(const [i,raw] of labels.entries()){
  const [title,x,z,roomWidth]=raw;if(typeof title!=="string"||!Number.isFinite(x)||!Number.isFinite(z))continue;
  const p=project(x,z),text=title.replace(/\n/g," "),locked=/selad[ao]|bloquead[ao]/i.test(text);
  const limit=Math.min(150,Math.max(65,roomWidth===undefined?Math.min(135,w*.4):roomWidth*scale+28));
  const lines=wrap(ctx,compactAtlasLabel(title),limit),hit={index:i+1,title:text,locked,x:p.x,y:p.y,box:null,marker:null,numbered:false};hits.push(hit);
  if(p.x<7||p.x>w-7||p.y<7||p.y>h-7)continue;
  const marker={x:p.x-7,y:p.y-7,w:14,h:14};if(used.some(b=>overlap(marker,b)))continue;
  // Known architectural/academic anchors get original, compact ink symbols.
  // Their centers remain the real data coordinates (never invented pins).
  const lower=text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),door=/porta|portal|portao|entrada|claustro/.test(lower),stairs=/escada|mezanino/.test(lower),green=/jardim|arvore|estufa|reserva/.test(lower),book=/biblioteca|mural|arquivo|grimorio|manuscrito/.test(lower),tower=/torre|observatorio|corujal/.test(lower);
  ctx.strokeStyle=locked?"#815837":"#36564a";ctx.fillStyle=locked?"#ceb183":door?"#e5c37d":green?"#acc790":"#d4dabe";ctx.lineWidth=1.2;
  ctx.beginPath();ctx.arc(p.x,p.y,6,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle=locked?"#8a563a":"#345b4d";ctx.lineWidth=1.25;ctx.beginPath();
  if(door){ctx.moveTo(p.x-3.6,p.y+3.2);ctx.lineTo(p.x-3.6,p.y-1.4);ctx.lineTo(p.x,p.y-4.7);ctx.lineTo(p.x+3.6,p.y-1.4);ctx.lineTo(p.x+3.6,p.y+3.2);ctx.moveTo(p.x-3.6,p.y+3.2);ctx.lineTo(p.x+3.6,p.y+3.2);}
  else if(stairs){for(let i=0;i<3;i++){ctx.moveTo(p.x-3.5+i*1.7,p.y+2.7-i*2.4);ctx.lineTo(p.x+3.5,p.y+2.7-i*2.4);}}
  else if(book){ctx.moveTo(p.x,p.y+3);ctx.lineTo(p.x-4,p.y+1.4);ctx.lineTo(p.x-4,p.y-3);ctx.lineTo(p.x,p.y-1.8);ctx.lineTo(p.x+4,p.y-3);ctx.lineTo(p.x+4,p.y+1.4);ctx.lineTo(p.x,p.y+3);ctx.lineTo(p.x,p.y-1.8);}
  else if(tower){ctx.moveTo(p.x-3,p.y+3.7);ctx.lineTo(p.x-3,p.y-.9);ctx.lineTo(p.x,p.y-4.5);ctx.lineTo(p.x+3,p.y-.9);ctx.lineTo(p.x+3,p.y+3.7);ctx.lineTo(p.x-3,p.y+3.7);}
  else if(green){ctx.moveTo(p.x,p.y+4);ctx.lineTo(p.x,p.y-4);ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-3.7,p.y-2.3);ctx.moveTo(p.x,p.y-.8);ctx.lineTo(p.x+3.7,p.y-2.8);}
  else{ctx.moveTo(p.x,p.y-4);ctx.lineTo(p.x+3.5,p.y);ctx.lineTo(p.x,p.y+4);ctx.lineTo(p.x-3.5,p.y);ctx.lineTo(p.x,p.y-4);}
  ctx.stroke();hit.marker=marker;used.push(marker);
  if(locked){ctx.beginPath();ctx.moveTo(p.x-4,p.y+4);ctx.lineTo(p.x+4,p.y-4);ctx.stroke();}
  if(!lines)continue;
  const bw=Math.max(...lines.map(line=>ctx.measureText(line).width))+10,bh=lines.length*lineHeight+4;
  const offsets=[[0,-bh/2-8],[0,bh/2+8],[bw/2+9,0],[-bw/2-9,0],[bw/2+8,-bh/2-8],[-bw/2-8,bh/2+8],[0,-bh/2-23],[0,bh/2+23]];
  const candidate=offsets.map(([dx,dy])=>({x:p.x+dx-bw/2,y:p.y+dy-bh/2,w:bw,h:bh})).find(r=>r.x>=7&&r.y>=7&&r.x+r.w<=w-7&&r.y+r.h<=h-7&&!used.some(b=>overlap(r,b)));
  if(!candidate)continue;
  const rect=candidate,centerX=rect.x+bw/2,centerY=rect.y+bh/2;used.push(rect);hit.box=rect;
  ctx.strokeStyle="#766e5277";ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(clamp(p.x,rect.x,rect.x+rect.w),clamp(p.y,rect.y,rect.y+rect.h));ctx.stroke();
  ctx.fillStyle="#ecdbb2ee";ctx.fillRect(rect.x,rect.y,rect.w,rect.h);ctx.strokeStyle="#9a875e83";ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(rect.x+3,rect.y+.5);ctx.lineTo(rect.x+rect.w-3,rect.y+.5);ctx.moveTo(rect.x+3,rect.y+rect.h-.5);ctx.lineTo(rect.x+rect.w-3,rect.y+rect.h-.5);ctx.stroke();
  ctx.fillStyle=locked?"#815434":"#2d4941";ctx.strokeStyle="#f3e5c4";ctx.lineWidth=2;ctx.lineJoin="round";
  lines.forEach((line,j)=>{const y=centerY+(j-(lines.length-1)/2)*lineHeight;ctx.strokeText(line,centerX,y);ctx.fillText(line,centerX,y);});
 }
 ctx.restore();return hits;
}
export function mountAtlasCartography(dialog,{selectSector,canvas,onPlantShow=()=>{}}){
 const doc=dialog.ownerDocument,make=(tag,id,text)=>{const e=doc.createElement(tag);if(id)e.id=id;if(text)e.textContent=text;return e;};
 const header=dialog.querySelector(".map-dialog-header");
 const nav=make("nav","atlasPageTabs");nav.setAttribute("aria-label","Seções do atlas");header.after(nav);const tabs=new Map();
 const pickerLabel=make("label","atlasSectorPickerLabel","Setor");
 const picker=make("select","atlasSectorPicker");picker.setAttribute("aria-label","Selecionar setor do atlas");pickerLabel.append(picker);nav.after(pickerLabel);
 picker.addEventListener("change",()=>selectSector(picker.value));
 const directory=make("details","atlasPlaces");const summary=make("summary",null,"Locais da planta");directory.append(summary);
 const list=make("ul","atlasPlacesList");directory.append(list);
 const info=make("p","atlasSelection","Toque num local da planta ou escolha-o na lista.");info.setAttribute("role","status");info.setAttribute("aria-live","polite");
 const map=dialog.querySelector(".atlas-map");map.append(info);dialog.querySelector(".atlas-layout").after(directory);
 const quick=make("details","atlasQuickNavigation");quick.append(make("summary",null,"Explorar setores e andares · cartões"),make("p",null,"Escolha uma ilustração para consultar a planta."));dialog.querySelector(".atlas-layout").after(quick);for(const node of [dialog.querySelector(".atlas-tabs"),dialog.querySelector(".atlas-floors"),dialog.querySelector(".atlas-annexes")]){if(node)quick.append(node);}
 for(const button of quick.querySelectorAll("[data-map-sector]")){button.classList.add("atlas-sector-tile");button.prepend(auroraUiArt(doc,sectorArt(button.dataset.mapSector)));if(!button.querySelector("[data-academic-state]")){const badge=make("small");badge.dataset.atlasTileState="true";button.append(badge);}}
 // The existing buttons retain their exact IDs and selection handlers. Move
 // them into a single paginated directory instead of stacking three lists.
 const controls=make("div","atlasMapActions");for(const child of Array.from(map.children).filter(n=>n.matches(".atlas-controls,#castleVistaButton")))controls.append(child);map.insertBefore(controls,info);
 const grid=make("div","atlasPagedSectors");const tiles=Array.from(quick.querySelectorAll("[data-map-sector]"));
 const unique=new Set();for(const tile of tiles){const id=tile.dataset.mapSector;if(unique.has(id)){tile.hidden=true;continue;}unique.add(id);grid.append(tile);}
 for(const child of Array.from(quick.children))if(child.matches("nav,section,.atlas-annexes"))child.hidden=true;
 quick.append(grid);
 const sectorPager=mountBoundedPages(doc,{host:quick,label:"Páginas dos setores",items:()=>Array.from(grid.children),size:()=>shortScreen(doc)?4:6});sectorPager.refresh();
 const placesPager=mountBoundedPages(doc,{host:directory,label:"Páginas dos locais",items:()=>Array.from(list.children),size:()=>shortScreen(doc)?4:6});
 function switchView(opened){const master=dialog.querySelector("#castleMasterOverview"),legendDetail=dialog.querySelector("#atlasLegendDetails");const sections=[quick,directory,master,legendDetail].filter(Boolean);
  if(opened?.open)for(const other of sections)if(other!==opened)other.open=false;
  const active=sections.find(d=>d.open);dialog.dataset.atlasView=active?.id??"plant";for(const [id,b] of tabs)b.setAttribute("aria-pressed",String(id===dialog.dataset.atlasView));if(!active&&dialog.open)onPlantShow();
  if(active===quick)sectorPager.refresh(true);
  if(active===directory)placesPager.refresh(true);
  dialog.scrollTop=0;
 }
 for(const d of [quick,directory])d.addEventListener("toggle",()=>switchView(d));
 dialog.addEventListener("toggle",event=>{if(["castleMasterOverview","atlasLegendDetails"].includes(event.target.id))switchView(event.target);},true);
 for(const tile of grid.children)tile.addEventListener("click",()=>{quick.open=false;switchView(quick);});
 doc.defaultView?.addEventListener("resize",()=>{if(dialog.open){sectorPager.refresh();placesPager.refresh();}});
 const legend=dialog.querySelector("#atlasLegend");if(legend){const d=make("details","atlasLegendDetails");d.open=false;legend.before(d);d.append(make("summary",null,"Legenda e acesso"),legend);}
 for(const [id,label] of [["plant","Mapa"],["atlasQuickNavigation","Setores"],["atlasPlaces","Locais"],["castleMasterOverview","Vertical"],["atlasLegendDetails","Acesso"]]){const b=make("button");b.append(auroraUiArt(doc,({plant:"exterior",atlasQuickNavigation:"floor",atlasPlaces:"library",castleMasterOverview:"tower",atlasLegendDetails:"caligrafia_runica"})[id]),make("span",null,label));b.type="button";b.dataset.atlasPage=id;b.setAttribute("aria-pressed",String(id==="plant"));b.addEventListener("click",()=>{const target=dialog.querySelector("#"+id);if(target){target.open=true;switchView(target);}else {for(const d of [quick,directory,dialog.querySelector("#castleMasterOverview"),dialog.querySelector("#atlasLegendDetails")])if(d)d.open=false;switchView(null);}});nav.append(b);tabs.set(id,b);}
 dialog.dataset.atlasView="plant";
 let inventory=null,hits=[],signature="",logical={w:1,h:1};
 function setInventory(master){
  inventory=master;const old=picker.value;picker.replaceChildren();
  // The source of truth is the actual map inventory, including bridges and
  // protected districts. Preserve legacy buttons and their hidden hall
  // duplicate, but append exactly one illustrated shortcut for each new ID.
  const present=new Set(Array.from(quick.querySelectorAll("[data-map-sector]"),b=>b.dataset.mapSector));
  for(const s of master.sectors)if(!present.has(s.id)){
   const tile=make("button",null,s.label);tile.type="button";tile.dataset.mapSector=s.id;tile.classList.add("atlas-sector-tile");
   tile.prepend(auroraUiArt(doc,sectorArt(s.id)));const badge=make("small");badge.dataset.atlasTileState="true";tile.append(badge);
   tile.addEventListener("click",()=>{selectSector(s.id);quick.open=false;switchView(null);});grid.append(tile);present.add(s.id);
  }
  sectorPager.refresh();
  for(const button of quick.querySelectorAll("[data-map-sector]")){
    const sector=master.sectors.find(s=>s.id===button.dataset.mapSector);if(!sector)continue;
    const badge=button.querySelector("[data-atlas-tile-state]");
    if(badge)badge.textContent=sector.id===master.currentSector?"Você está aqui":sector.status==="accessible"?"Aberto":"Selado";
    button.dataset.atlasTileAccess=sector.status;
  }
  const groupLabels={floor:"Níveis principais",annex:"Torres e anexos",residence:"Residências",exterior:"Pátios e jardins",ceremony:"Cerimônia",bridge:"Pontes aéreas"};
  const groups=new Map();
  for(const s of master.sectors){if(!groups.has(s.kind))groups.set(s.kind,[]);groups.get(s.kind).push(s);}
  for(const [kind,sectors] of groups){
   const group=make("optgroup");group.label=groupLabels[kind]||"Outros setores";
   for(const s of sectors){const option=make("option",null,s.label+" · "+(s.status==="accessible"?"Aberto":"Selado"));option.value=s.id;group.append(option);}
   picker.append(group);
  }if([...picker.options].some(o=>o.value===old))picker.value=old;
 }
 function selectPlace(hit){
  if(!hit)return;const sectorLocked=inventory?.sectors.find(s=>s.id===picker.value)?.status==="locked";info.textContent=(hit.locked||sectorLocked?"Local selado":"Local identificado")+" · "+hit.title+(hit.locked||sectorLocked?" · autorização necessária.":" · consulta da planta, sem viagem rápida.");
 }
 function setActive(id){picker.value=id;const s=inventory?.sectors.find(s=>s.id===id);info.textContent=s?(s.label+" · "+(s.status==="accessible"?"Abra a lista ou toque num local da planta.":"Setor selado; consulte a legenda.")):"Toque num local da planta ou escolha-o na lista.";signature="";}
 function setPlaces(next,w,h){hits=next;logical={w,h};const sig=JSON.stringify(next.map(h=>[h.index,h.title,h.locked]));if(sig===signature)return;signature=sig;list.replaceChildren();summary.textContent="Todos os locais ("+next.length+")";
  for(const h of next){const li=make("li"),button=make("button",null,h.title);button.type="button";button.dataset.atlasPlace=String(h.index);button.classList.add("atlas-location-tile");button.prepend(auroraUiArt(doc,sectorArt(h.title.toLowerCase())));button.addEventListener("click",()=>{selectPlace(h);directory.open=false;switchView(directory);});li.append(button);list.append(li);}
  placesPager.refresh(true);
 }
 function point(clientX,clientY){const r=canvas.getBoundingClientRect();return{x:(clientX-r.left)*logical.w/Math.max(1,r.width),y:(clientY-r.top)*logical.h/Math.max(1,r.height)};}
 function pick(clientX,clientY){const p=point(clientX,clientY);selectPlace(hits.find(h=>contains(h.box,p.x,p.y))??hits.find(h=>contains(h.marker,p.x,p.y)));}
 return {setInventory,setActive,setPlaces,point,pick,showPlant(){for(const d of [quick,directory,dialog.querySelector("#castleMasterOverview"),dialog.querySelector("#atlasLegendDetails")])if(d)d.open=false;switchView(null);}};
}
// Gesture state is only the atlas pan/scale. No world coordinate mutation.
export function mountAtlasGestures(canvas,{point,pan,zoom,pick}){
 const pointers=new Map();let moved=false,pinched=false;
 canvas.addEventListener("pointerdown",event=>{if(event.pointerType==="mouse"&&event.button!==0)return;if(!pointers.size){moved=false;pinched=false;}const p=point(event.clientX,event.clientY);pointers.set(event.pointerId,p);if(pointers.size>1)pinched=true;try{canvas.setPointerCapture(event.pointerId);}catch{}});
 const pair=()=>[...pointers.values()].slice(0,2);
 canvas.addEventListener("pointermove",event=>{
  const old=pointers.get(event.pointerId);if(!old)return;const next=point(event.clientX,event.clientY);
  if(pointers.size>=2){const before=pair();pointers.set(event.pointerId,next);const after=pair();const d0=Math.hypot(before[0].x-before[1].x,before[0].y-before[1].y),d1=Math.hypot(after[0].x-after[1].x,after[0].y-after[1].y);
   if(d0>4&&d1>4)zoom(d1/d0,{x:(after[0].x+after[1].x)/2,y:(after[0].y+after[1].y)/2},{x:(before[0].x+before[1].x)/2,y:(before[0].y+before[1].y)/2});moved=true;
  }else{const dx=next.x-old.x,dy=next.y-old.y;if(Math.abs(dx)+Math.abs(dy)>1)moved=true;pointers.set(event.pointerId,next);pan(dx,dy);}
 });
 const release=(event,allowPick)=>{if(!pointers.has(event.pointerId))return;const wasSingle=pointers.size===1;pointers.delete(event.pointerId);if(allowPick&&wasSingle&&!moved&&!pinched)pick(event.clientX,event.clientY);};
 canvas.addEventListener("pointerup",e=>release(e,true));for(const name of ["pointercancel","lostpointercapture"])canvas.addEventListener(name,e=>release(e,false));
 canvas.addEventListener("wheel",e=>{e.preventDefault();const p=point(e.clientX,e.clientY);zoom(e.deltaY<0?1.12:.89,p,p);},{passive:false});
 return {reset(){for(const id of pointers.keys())try{if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);}catch{}pointers.clear();moved=false;pinched=false;}};
}
export function atlasZoomAround(currentZoom,currentPan,factor,center,previous,w,h){
 const z=clamp(currentZoom*factor,.72,ATLAS_MAX_ZOOM),r=z/currentZoom;
 return {zoom:z,pan:{x:center.x-w/2-(previous.x-w/2-currentPan.x)*r,y:center.y-h/2-(previous.y-h/2-currentPan.y)*r}};
}
