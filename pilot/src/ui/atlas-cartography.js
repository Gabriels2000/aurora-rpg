// Original, local cartography presentation. Reads existing plans/labels only;
// adds no travel action, permission, persistent state or geometry.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function paintAtlasPaper(ctx,w,h){
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,"#f1e2bf");g.addColorStop(.55,"#e5d4aa");g.addColorStop(1,"#d2b981");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle="#846a3e66";ctx.lineWidth=1.5;ctx.strokeRect(5,5,w-10,h-10);ctx.strokeStyle="#a18b5b66";ctx.lineWidth=.7;ctx.strokeRect(9,9,w-18,h-18);
 ctx.strokeStyle="#a88e5b27";ctx.lineWidth=.65;
 for(let x=24;x<w;x+=24){ctx.beginPath();ctx.moveTo(x,10);ctx.lineTo(x,h-10);ctx.stroke();}
 for(let y=24;y<h;y+=24){ctx.beginPath();ctx.moveTo(10,y);ctx.lineTo(w-10,y);ctx.stroke();}
 // Four restrained hand-ink corner ornaments, not map geometry.
 ctx.strokeStyle="#795e3188";ctx.lineWidth=1.2;
 for(const [x,y,sx,sy] of [[14,14,1,1],[w-14,14,-1,1],[14,h-14,1,-1],[w-14,h-14,-1,-1]]){
  ctx.beginPath();ctx.moveTo(x+sx*18,y);ctx.quadraticCurveTo(x,y,x,y+sy*18);ctx.stroke();
 }
}
export function paintAtlasCompass(ctx,w){
 const x=w-24,y=28;ctx.save();ctx.translate(x,y);
 ctx.strokeStyle="#806641";ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle="#334b48";ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(4,2);ctx.lineTo(0,-2);ctx.lineTo(-4,2);ctx.closePath();ctx.fill();
 ctx.fillStyle="#9b7845";ctx.beginPath();ctx.moveTo(0,12);ctx.lineTo(-4,-2);ctx.lineTo(0,2);ctx.lineTo(4,-2);ctx.closePath();ctx.fill();
 ctx.font="bold 10px Georgia";ctx.textAlign="center";ctx.fillStyle="#34463e";ctx.fillText("N",0,-15);ctx.restore();
}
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
// Keep full labels in the accessible directory. Crowded canvas labels become
// numbered callouts at real projected anchors, never microscopic compressed text.
export function paintAtlasLabels(ctx,labels,project,w,h,scale,zoom,playerPoint){
 const hits=[],used=[{x:w-44,y:6,w:38,h:45}];
 if(playerPoint)used.push({x:playerPoint.x-9,y:playerPoint.y-9,w:18,h:18});
 const font=zoom>1.4?12:11,lineHeight=font+3;
 ctx.save();ctx.font="600 "+font+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
 for(const [i,raw] of labels.entries()){
  const [title,x,z,roomWidth]=raw;if(typeof title!=="string"||!Number.isFinite(x)||!Number.isFinite(z))continue;
  const p=project(x,z),text=title.replace(/\n/g," "),locked=/selad[ao]|bloquead[ao]/i.test(text);
  const limit=Math.min(150,Math.max(32,roomWidth===undefined?Math.min(115,w*.33):roomWidth*scale-8));
  const lines=wrap(ctx,title,limit),hit={index:i+1,title:text,locked,x:p.x,y:p.y,box:null,numbered:false};
  if(p.x<7||p.x>w-7||p.y<7||p.y>h-7){hits.push(hit);continue;}
  if(lines){
   const bw=Math.max(...lines.map(line=>ctx.measureText(line).width))+8,bh=lines.length*lineHeight+4;
   const rect={x:p.x-bw/2,y:p.y-bh/2,w:bw,h:bh};
   if(rect.x>=10&&rect.y>=10&&rect.x+rect.w<=w-10&&rect.y+rect.h<=h-10&&!used.some(b=>overlap(rect,b))){
    used.push(rect);hit.box=rect;
    ctx.fillStyle=locked?"#d8c7a1dd":"#f4e8cddd";ctx.fillRect(rect.x,rect.y,rect.w,rect.h);
    ctx.strokeStyle=locked?"#85734e88":"#a8905933";ctx.lineWidth=.65;ctx.strokeRect(rect.x,rect.y,rect.w,rect.h);
    ctx.fillStyle=locked?"#765d42":"#263f3e";lines.forEach((line,j)=>ctx.fillText(line,p.x,p.y+(j-(lines.length-1)/2)*lineHeight));hits.push(hit);continue;
   }
  }
  const size=18,offsets=[[0,0],[14,0],[-14,0],[0,14],[0,-14],[22,12],[-22,12],[22,-12],[-22,-12]];
  for(const [dx,dy] of offsets){
   const mx=p.x+dx,my=p.y+dy,rect={x:mx-size/2,y:my-size/2,w:size,h:size};
   if(rect.x<10||rect.y<10||rect.x+size>w-10||rect.y+size>h-10||used.some(b=>overlap(rect,b)))continue;
   if(dx||dy){ctx.strokeStyle="#806641aa";ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mx,my);ctx.stroke();}
   ctx.beginPath();ctx.arc(mx,my,8.5,0,Math.PI*2);ctx.fillStyle=locked?"#a38b62":"#385e53";ctx.fill();ctx.strokeStyle="#f3e3ba";ctx.lineWidth=1;ctx.stroke();
   ctx.save();ctx.font="bold 9px system-ui";ctx.fillStyle="#fff5dc";ctx.fillText(String(i+1),mx,my);ctx.restore();
   hit.box=rect;hit.numbered=true;used.push(rect);break;
  }
  hits.push(hit);
 }
 ctx.restore();return hits;
}
export function mountAtlasCartography(dialog,{selectSector,canvas}){
 const doc=dialog.ownerDocument,make=(tag,id,text)=>{const e=doc.createElement(tag);if(id)e.id=id;if(text)e.textContent=text;return e;};
 const header=dialog.querySelector(".map-dialog-header");
 const pickerLabel=make("label","atlasSectorPickerLabel","Planta do setor");
 const picker=make("select","atlasSectorPicker");picker.setAttribute("aria-label","Selecionar setor do atlas");pickerLabel.append(picker);header.after(pickerLabel);
 picker.addEventListener("change",()=>selectSector(picker.value));
 const directory=make("details","atlasPlaces");const summary=make("summary",null,"Locais da planta");directory.append(summary);
 const list=make("ol","atlasPlacesList");directory.append(list);
 const info=make("p","atlasSelection","Toque num local da planta ou escolha-o na lista.");info.setAttribute("role","status");info.setAttribute("aria-live","polite");
 const map=dialog.querySelector(".atlas-map");map.append(info,directory);
 const legend=dialog.querySelector("#atlasLegend");if(legend){const d=make("details","atlasLegendDetails");d.open=true;legend.before(d);d.append(make("summary",null,"Legenda e acesso"),legend);}
 let inventory=null,hits=[],signature="",logical={w:1,h:1};
 function setInventory(master){
  inventory=master;const old=picker.value;picker.replaceChildren();
  const groupLabels={floor:"Níveis principais",annex:"Torres e anexos",residence:"Residências",exterior:"Pátios e jardins",ceremony:"Cerimônia"};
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
 function setPlaces(next,w,h){hits=next;logical={w,h};const sig=JSON.stringify(next.map(h=>[h.index,h.title,h.locked]));if(sig===signature)return;signature=sig;list.replaceChildren();summary.textContent="Locais da planta · "+next.length;
  for(const h of next){const li=make("li"),button=make("button",null,h.index+". "+h.title);button.type="button";button.dataset.atlasPlace=String(h.index);button.addEventListener("click",()=>selectPlace(h));li.append(button);list.append(li);}
 }
 function point(clientX,clientY){const r=canvas.getBoundingClientRect();return{x:(clientX-r.left)*logical.w/Math.max(1,r.width),y:(clientY-r.top)*logical.h/Math.max(1,r.height)};}
 function pick(clientX,clientY){const p=point(clientX,clientY);let found=hits.find(h=>contains(h.box,p.x,p.y));if(!found)found=hits.filter(h=>Math.hypot(h.x-p.x,h.y-p.y)<=24).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];selectPlace(found);}
 return {setInventory,setActive,setPlaces,point,pick};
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
 const z=clamp(currentZoom*factor,.72,3),r=z/currentZoom;
 return {zoom:z,pan:{x:center.x-w/2-(previous.x-w/2-currentPan.x)*r,y:center.y-h/2-(previous.y-h/2-currentPan.y)*r}};
}
