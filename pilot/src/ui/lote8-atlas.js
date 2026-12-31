import {altarMapDone} from "../castle-review.js";
import {castleMagicAtlasRecords} from "../castle-magic-progress.js";
// Lightweight, read-only architectural atlas. No extra render camera,
// world mutation, travel, permissions, persistent save schema or asset.
import {discoveries} from "../exploration.js";
import {greenhouses,greenhousePlanters,gardenBlocked} from "../greenhouse-garden.js";
import {herbariumActors,herbariumDone} from "../lote8-year1-mission-herbarium.js";
import {PORTRAIT_PASSAGE} from "../portrait-passage-state.js";
const access=s=>s?.status==="accessible";
const byId=(master,id)=>master?.sectors?.find(s=>s.id===id);
const MODE_LABEL=Object.freeze({"house-portal":"Entrada da comunal","house-portal-return":"Retorno pela comunal","physical-stair":"Escada física","physical-bridge":"Ponte física","atrium-physical-route":"Escadaria física do Átrio","atrium-physical-return":"Retorno físico do Átrio","physical-stair-return":"Escada física de retorno","stairs-menu":"Menu de escadaria","orientation-door":"Porta de orientação","room-link":"Passagem da sala","ceremony-portal":"Portal da cerimônia",portal:"Portal",gate:"Portão","exterior-threshold":"Porta física exterior",return:"Retorno"});
const compactLabel=s=>String(s.label).replace(/^\d+º nível\s*·\s*/,"");
const knownModes=Object.keys(MODE_LABEL);
export function recordedAtlasDiscoveries({items=[],portraitPassage,fieldNotes,castleMagic,herbarium,castleReview,altarAnchor}={}){
 const found=[...castleMagicAtlasRecords(castleMagic)];
 if(altarMapDone(castleReview)&&altarAnchor?.id==="academic-info-altar_dos_oito_selos"&&Number.isFinite(altarAnchor.x)&&Number.isFinite(altarAnchor.z))found.push({id:"altar-reference",sector:"academic-basement",label:"Altar dos Oito Selos · 1º selo",x:altarAnchor.x,z:altarAnchor.z,type:"Ponto confirmado"});
 if(herbariumDone(herbarium)){const a=herbariumActors(greenhousePlanters,gardenBlocked).find(a=>a.id==="herbarium-desk");if(a)found.push({id:a.id,sector:"garden",label:"Herbário · espécime 01 catalogado",x:a.x,z:a.z,type:"Observação registrada"});}
 const ids=new Set((Array.isArray(items)?items:[]).map(x=>x?.id));
 for(const d of discoveries)if(ids.has(d.id))found.push({id:d.id,sector:"hall",label:d.item.name,x:d.x,z:d.z,type:"Registro encontrado"});
 if(portraitPassage?.version===1&&portraitPassage.discovered===true&&typeof portraitPassage.open==="boolean")found.push({id:PORTRAIT_PASSAGE.id,sector:"hall",label:PORTRAIT_PASSAGE.label,x:PORTRAIT_PASSAGE.x,z:(PORTRAIT_PASSAGE.portraitZ+PORTRAIT_PASSAGE.trophyZ)/2,type:portraitPassage.open?"Passagem descoberta · aberta":"Passagem descoberta · fechada"});
 if(fieldNotes?.version===1&&Array.isArray(fieldNotes.greenhouses))for(const g of greenhouses)if(fieldNotes.greenhouses.includes(g.id))found.push({id:g.id,sector:"garden",label:g.label,x:g.x,z:g.z,type:"Observação registrada"});
 // Catalogue is knowledge, not a new physical anchor; no invented point.
 if(fieldNotes?.version===1&&fieldNotes.catalog===true)found.push({id:"catalog-provenance",sector:"hall",label:"Notas de procedência",type:"Caderno registrado"});
 return found;
}
export function buildVerticalAtlasModel(master,selected=master?.currentSector,records=[]){
 const source=Array.isArray(master?.sectors)?master.sectors:[],current=byId(master,master?.currentSector),selection=byId(master,selected)??current;
 const recordSet=new Map();
 for(const d of records){if(!d?.id||!access(byId(master,d.sector)))continue;const prev=recordSet.get(d.sector)??[];if(!prev.some(x=>x.id===d.id))recordSet.set(d.sector,[...prev,{id:d.id,label:d.label,type:d.type}]);}
 const floorWidth=s=>Number.isFinite(s?.bounds?.minX)&&Number.isFinite(s?.bounds?.maxX)?Math.max(0,s.bounds.maxX-s.bounds.minX):0;
 const maximum=Math.max(1,...source.filter(s=>s.kind==="floor").map(floorWidth));
 const format=s=>({id:s.id,kind:s.kind,level:s.level??null,label:s.label,compactLabel:compactLabel(s),allowed:access(s),current:s.id===current?.id,selected:s.id===selection?.id,width:Math.round(78+22*floorWidth(s)/maximum),discoveries:recordSet.get(s.id)??[],
   // Only count authorized rooms in this visible sector. No sealed names.
   accessibleRooms:access(s)?s.rooms?.filter(r=>r.status==="accessible").length??0:null});
 const floors=source.filter(s=>s.kind==="floor").sort((a,b)=>b.level-a.level).map(format);
 const basement=source.filter(s=>s.kind==="annex"&&s.id==="academic-basement").map(format);
 const annexes=source.filter(s=>(s.kind==="annex"||s.kind==="bridge")&&s.id!=="academic-basement").map(format);
 const grounds=source.filter(s=>["exterior","residence","ceremony"].includes(s.kind)).map(format);
 const routes=[];
 if(access(selection))for(const e of master.edges??[]){
  if(e.from!==selection.id||e.allowed!==true||!access(byId(master,e.to))||!knownModes.includes(e.mode))continue;
  const old=routes.find(r=>r.to===e.to&&r.mode===e.mode);
  if(old){old.count++;continue;}
  routes.push({to:e.to,label:byId(master,e.to).label,mode:e.mode,kind:MODE_LABEL[e.mode],count:1,height:Number.isFinite(e.fromHeight)?e.fromHeight:Number.isFinite(e.toHeight)?e.toHeight:null,condition:e.condition??null});
 }
 return {current:current?format(current):null,currentPatamar:master?.currentPatamar??null,selection:selection?format(selection):null,floors,basement,annexes,grounds,routes,counts:{levels:floors.length,annexes:basement.length+annexes.length,authorized:source.filter(access).length,total:source.length,discoveries:[...recordSet.values()].flat().length}};
}
export function lockedAtlasRects(rooms=[]){
 return (Array.isArray(rooms)?rooms:[]).filter(r=>(r.locked===true||r.status==="locked")&&[r.minX,r.maxX,r.minZ,r.maxZ].every(Number.isFinite)&&r.maxX>r.minX&&r.maxZ>r.minZ).map(r=>({minX:r.minX,maxX:r.maxX,minZ:r.minZ,maxZ:r.maxZ}));
}
export function paintLockedAtlasVeil(ctx,rooms,area,{mini=false}={}){
 const rects=lockedAtlasRects(rooms);
 ctx.save();
 for(const r of rects){const [x,y,w,h]=area(r);if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0)continue;
  ctx.fillStyle=mini?"#263642":"#d3c5a5";ctx.fillRect(x,y,w,h);ctx.strokeStyle=mini?"#53656d":"#9b8965";ctx.lineWidth=mini?.55:.85;ctx.strokeRect(x,y,w,h);
  // Bound line density, no temporary textures or per-frame patterns.
  if(!mini){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.strokeStyle="#a3926d55";ctx.lineWidth=.8;const step=Math.max(9,(w+h)/42);ctx.beginPath();for(let p=-h;p<w;p+=step){ctx.moveTo(x+p,y+h);ctx.lineTo(x+p+h,y);}ctx.stroke();ctx.restore();}
 }
 ctx.restore();return rects.length;
}
export function paintAtlasDiscoveryPins(ctx,records,sector,project,w,h,playerPoint=null){
 const local=records.filter(r=>r.sector===sector&&Number.isFinite(r.x)&&Number.isFinite(r.z));
 ctx.save();for(const r of local){const p=project(r.x,r.z);if(p.x<10||p.x>w-10||p.y<10||p.y>h-10||playerPoint&&Math.hypot(p.x-playerPoint.x,p.y-playerPoint.y)<15)continue;
  ctx.fillStyle="#a86c24";ctx.strokeStyle="#fff1bd";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(p.x,p.y-6);ctx.lineTo(p.x+6,p.y);ctx.lineTo(p.x,p.y+6);ctx.lineTo(p.x-6,p.y);ctx.closePath();ctx.fill();ctx.stroke();
 }ctx.restore();
}
const mounted=new WeakMap();
export function mountLote8VerticalAtlas(dialog,master,{records=[],selectSector}={}){
 const doc=dialog.ownerDocument,make=(tag,cls,txt)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n;};
 let selection=master.currentSector,model=buildVerticalAtlasModel(master,selection,records),activeButtons=[];
 const section=make("section","l8-vertical-atlas");section.id="l8VerticalAtlas";
 section.setAttribute("aria-label","Atlas vertical da Academia");
 const heading=make("div","l8-atlas-title");
 const title=make("h3",null,"Castelo em níveis"),summary=make("p",null,"Elevação ilustrativa · sem escala de altura ou posição geográfica");
 heading.append(title,summary);section.append(heading);
 const status=make("p","l8-atlas-current");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 const figure=make("div","l8-atlas-figure");
 const stack=make("div","l8-atlas-stack");
 const crest=make("div","l8-atlas-roof");crest.setAttribute("aria-hidden","true");crest.append(make("span",null,"✦"));stack.append(crest);
 const annex=make("div","l8-atlas-annex");annex.append(make("h4",null,"Torres e anexos"));
 const grounds=make("details","l8-atlas-grounds");const groundsTitle=make("summary",null,"Pátios, jardins e residências");grounds.append(groundsTitle);
 const groundsGrid=make("div","l8-atlas-ground-grid");grounds.append(groundsGrid);
 function makeButton(s,where){
  const b=make("button","l8-atlas-sector");b.type="button";b.dataset.l8AtlasSector=s.id;b.dataset.state=s.allowed?"open":"locked";
  if(where==="floor"){b.style.setProperty("--l8-level-width",s.width+"%");const number=make("span","l8-atlas-level-number",String(s.level));number.setAttribute("aria-hidden","true");b.append(number);}
  const content=make("span","l8-atlas-sector-body");
  content.append(make("strong",null,where==="floor"?s.compactLabel:s.label),make("small","l8-atlas-state"));
  b.append(content);
  const glyph=make("span","l8-atlas-state-glyph");glyph.setAttribute("aria-hidden","true");b.append(glyph);
  b.addEventListener("click",()=>{selection=s.id;sync();selectSector?.(s.id);});
  activeButtons.push({id:s.id,button:b});return b;
 }
 for(const s of model.floors)stack.append(makeButton(s,"floor"));
 for(const s of model.basement)stack.append(makeButton(s,"basement"));
 for(const s of model.annexes)annex.append(makeButton(s,"annex"));
 for(const s of model.grounds)groundsGrid.append(makeButton(s,"grounds"));
 figure.append(stack,annex);
 const selectedPane=make("section","l8-atlas-selection"),selectionTitle=make("h4"),selectedState=make("p","l8-atlas-selection-state");
 const routeList=make("ul","l8-atlas-routes"),routeTitle=make("h4",null,"Conexões autorizadas"),foundList=make("ul","l8-atlas-discoveries"),foundTitle=make("h4",null,"Registros descobertos");
 selectedPane.append(selectionTitle,selectedState,routeTitle,routeList,foundTitle,foundList);
 const legend=make("p","l8-atlas-legend","✦ Você está aqui · ◇ Autorizado · ▧ Selado · ◆ Registro descoberto. Selecionar consulta a planta, não teletransporta.");
 section.append(status,figure,grounds,selectedPane,legend);
 function sync(){
  model=buildVerticalAtlasModel(master,selection,records);
  status.textContent=(model.current?"Você está em "+model.current.label+" · ":"")+model.counts.levels+" níveis · "+model.counts.authorized+"/"+model.counts.total+" setores autorizados"+(model.currentPatamar?" · "+model.currentPatamar.label+" · "+model.currentPatamar.height.toFixed(2).replace(".",",")+" m":"");
  const all=[...model.floors,...model.basement,...model.annexes,...model.grounds];
  for(const {id,button} of activeButtons){
   const s=all.find(x=>x.id===id);if(!s)continue;
   button.setAttribute("aria-pressed",String(s.selected));if(s.current)button.setAttribute("aria-current","location");else button.removeAttribute("aria-current");
   button.querySelector(".l8-atlas-state").textContent=(s.current?"Aqui · ":"")+(s.allowed?"Autorizado":"Selado")+(s.discoveries.length?" · "+s.discoveries.length+" registro(s)":"");
   button.querySelector(".l8-atlas-state-glyph").textContent=s.current?"✦":s.allowed?"◇":"▧";
  }
  const s=model.selection;
  if(!s)return;
  selectionTitle.textContent=s.label;
  selectedState.textContent=s.allowed?"Planta disponível para consulta; a viagem é feita no jogo.":"Setor selado. A geometria interna e seus registros não são revelados.";
  routeList.replaceChildren();foundList.replaceChildren();
  const row=(list,value)=>list.append(make("li",null,value));
  if(model.routes.length)for(const r of model.routes)row(routeList,r.kind+" → "+r.label+(r.count>1?" ("+r.count+" acessos)":"")+(r.height!==null?" · "+r.height.toFixed(2).replace(".",",")+" m":"")+(r.condition?" · "+r.condition:""));
  else row(routeList,s.allowed?"Nenhuma conexão autorizada registrada a partir daqui.":"Conexões ocultas enquanto selado.");
  if(s.discoveries.length)for(const d of s.discoveries)row(foundList,"◆ "+d.label+" · "+d.type);
  else row(foundList,s.allowed?"Nenhum registro de descoberta nesta planta.":"Registros ocultos enquanto selado.");
 }
 const api={section,setSelection(id){if(byId(master,id)){selection=id;sync();}},snapshot:()=>model};
 mounted.set(dialog,api);sync();return api;
}
export function syncLote8VerticalAtlas(dialog,id){mounted.get(dialog)?.setSelection(id);}
