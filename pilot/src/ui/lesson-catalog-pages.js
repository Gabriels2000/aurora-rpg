import {mountBoundedPages,shortScreen} from "./bounded-pages.js";
import {auroraUiArt,subjectArt} from "./aurora-ui-art.js";
// Presentation adapter for the authoritative existing caderno. It does not
// import lesson engines, modify prerequisites, progress, attendance or routes.
export function mountLessonCatalogPages({doc,dialog,body,list,subjects,search,states,subjectList,rows}){
 if(!doc.getElementById("lessonCatalogPagingCss")){const style=doc.createElement("style");style.id="lessonCatalogPagingCss";style.textContent="#lessonDialog [data-paged-out],#lessonDialog [hidden]{display:none!important}";doc.head.append(style);}
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const group=make("section","lesson-catalog-directory");group.setAttribute("aria-label","Disciplinas do caderno");
 const grid=make("div","lesson-catalog-disciplines");group.append(grid);list.before(group);
 const navigation=make("div","lesson-catalog-navigation"),back=make("button","lesson-catalog-back","‹ Disciplinas"),all=make("button","lesson-catalog-all","Ver todas as aulas");
 back.type=all.type="button";navigation.append(back,all);body.append(navigation);
 let showAll=false;
 const tiles=new Map();
 for(const [id,label] of subjectList){
  const tile=make("button","lesson-catalog-tile");tile.type="button";tile.dataset.lessonDiscipline=id;
  const count=make("small","lesson-catalog-count");tile.append(auroraUiArt(doc,subjectArt(id)),make("strong",null,label),count);
  tile.addEventListener("click",()=>{showAll=false;subjects.value=id;subjects.dispatchEvent(new doc.defaultView.Event("change",{bubbles:true}));});
  grid.append(tile);tiles.set(id,{tile,count});
 }
 const tilePager=mountBoundedPages(doc,{host:navigation,label:"Páginas das disciplinas do caderno",items:()=>Array.from(grid.children),size:()=>shortScreen(doc)?3:4});
 const cards=()=>Array.from(list.querySelectorAll(".lesson-catalog-entry"));
 const recordPager=mountBoundedPages(doc,{host:navigation,label:"Páginas de aulas do caderno",items:cards,size:()=>shortScreen(doc)?2:3,onChange:(_,visible)=>{
  for(const g of list.querySelectorAll(".lesson-group"))g.toggleAttribute("data-paged-out",!Array.from(g.querySelectorAll(".lesson-catalog-entry")).some(c=>visible.has(c)));
 }});
 function wrapCards(){
  for(const card of list.querySelectorAll(".lesson-card")){
   if(card.parentElement.classList.contains("lesson-catalog-entry"))continue;
   const route=card.nextElementSibling?.classList.contains("lesson-route")?card.nextElementSibling:null;
   const entry=make("article","lesson-catalog-entry");entry.dataset.lessonEntry=card.dataset.lessonId;
   card.before(entry);entry.append(card);if(route)entry.append(route);
  }
 }
 function refresh({reset=true}={}){
  wrapCards();
  const catalogue=!showAll&&subjects.value==="all"&&!search.value.trim()&&states.value==="all";
  dialog.dataset.lessonCatalogView=catalogue?"disciplines":"records";
  list.hidden=catalogue;group.hidden=!catalogue;back.hidden=catalogue;all.hidden=!catalogue;
  for(const {id,total,completed} of rows()){const tile=tiles.get(id);if(tile)tile.count.textContent=completed+" / "+total+" concluídas";}
  tilePager.refresh(reset);recordPager.refresh(reset);
  if(catalogue)recordPager.nav.hidden=true;else tilePager.nav.hidden=true;
  if(reset)dialog.scrollTop=0;
 }
 all.addEventListener("click",()=>{showAll=true;refresh();});
 back.addEventListener("click",()=>{
  showAll=false;subjects.value="all";search.value="";states.value="all";
  for(const [field,event] of [[subjects,"change"],[search,"input"],[states,"change"]])field.dispatchEvent(new doc.defaultView.Event(event,{bubbles:true}));
  refresh();
 });
 // Resize callback belongs to these nodes and is removed when the caderno
 // rebuilds on lesson entry/exit. ResizeObserver avoids persistent handlers.
 const observer=typeof doc.defaultView?.ResizeObserver==="function"?new doc.defaultView.ResizeObserver(()=>{if(navigation.isConnected&&dialog.open)refresh({reset:false});else observer.disconnect();}):null;
 observer?.observe(navigation);
 refresh();return {refresh,dispose(){observer?.disconnect();delete dialog.dataset.lessonCatalogView;}};
}
