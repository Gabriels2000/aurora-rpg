// UI only: paginated, DOM-preserving views. Eligibility is supplied by the
// caller; a page never changes authoritative state or filters.
export function pageSlice(total,page,size){
 const n=Math.max(1,Math.floor(size)||1),pages=Math.max(1,Math.ceil(total/n));
 const index=Math.max(0,Math.min(pages-1,Math.floor(page)||0));
 return {index,pages,start:index*n,end:Math.min(total,(index+1)*n)};
}
export function mountBoundedPages(doc,{items,size,host,label,onChange=()=>{}}){
 let page=0;
 const nav=doc.createElement("nav");nav.className="bounded-pages";nav.setAttribute("aria-label",label);
 const left=doc.createElement("button"),right=doc.createElement("button"),count=doc.createElement("span");
 left.type=right.type="button";left.textContent="‹";right.textContent="›";
 left.setAttribute("aria-label","Página anterior");right.setAttribute("aria-label","Próxima página");
 count.setAttribute("aria-live","polite");nav.append(left,count,right);host.append(nav);
 function refresh(reset=false){if(reset)page=0;
  const all=items(),eligible=all.filter(n=>!n.hidden),range=pageSlice(eligible.length,page,size());
  page=range.index;const visible=new Set(eligible.slice(range.start,range.end));
  for(const n of all)n.toggleAttribute("data-paged-out",!visible.has(n));
  count.textContent=eligible.length?(`${page+1} / ${range.pages} · ${eligible.length} registros`):"0 registros";
  left.disabled=page===0;right.disabled=page>=range.pages-1;
  nav.hidden=range.pages<2;onChange(range,visible);return range;
 }
 left.addEventListener("click",()=>{page--;refresh();if(left.disabled)right.focus();});
 right.addEventListener("click",()=>{page++;refresh();if(right.disabled)left.focus();});
 return {refresh,nav};
}
export const shortScreen=doc=>(doc.defaultView?.innerHeight??800)<520;
