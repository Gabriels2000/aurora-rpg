import {HERBARIUM_FIELDS} from "./lote8-year1-mission-herbarium.js";
export function herbariumControls({result,onAction,doc=document}){
 const wrap=doc.createElement("div");wrap.id="narrativeChoices";wrap.style.cssText="display:grid;gap:8px;margin:0 0 10px;padding:10px;max-height:42vh;overflow:auto;overscroll-behavior:contain;background:#E5D8B8;color:#101D2B;border:1px solid #B79A60;border-radius:9px";
 const button=(text,action)=>{const b=doc.createElement("button");b.type="button";b.textContent=text;b.style.cssText="min-height:44px;padding:6px 10px;background:#17454A;color:#F4EFE3;border:1px solid #B79A60;border-radius:6px";b.addEventListener("click",action);wrap.append(b);return b;};
 const title=doc.createElement("strong");title.textContent=result.review?"Ficha de herbário · conferência":"Ficha de herbário";title.style.fontFamily="Georgia,serif";wrap.append(title);
 if(result.form){
  const fields={};
  for(const f of HERBARIUM_FIELDS){
   const l=doc.createElement("label");l.textContent=f.label;l.style.cssText="display:grid;gap:3px";
   const s=doc.createElement("select");s.dataset.herbariumField=f.id;s.style.cssText="min-height:44px;width:100%;font:inherit;background:#F4EFE3;color:#101D2B;border:1px solid #B79A60;border-radius:6px";
   const empty=doc.createElement("option");empty.value="";empty.textContent="Selecione";s.append(empty);
   for(const [id,text] of f.options){const o=doc.createElement("option");o.value=id;o.textContent=text;s.append(o);}
   if(f.options.some(([id])=>id===result.values?.[f.id]))s.value=result.values[f.id];
   fields[f.id]=s;l.append(s);wrap.append(l);
  }
  const b=button("Conferir ficha",()=>onAction({type:"submit",fields:Object.fromEntries(Object.entries(fields).map(([k,s])=>[k,s.value]))}));b.id="herbariumSubmit";
 }else if(result.review){
  for(const f of HERBARIUM_FIELDS){const row=doc.createElement("p");row.style.cssText="margin:0";row.textContent=f.label+": "+f.options.find(([id])=>id===result.fields[f.id])?.[1];wrap.append(row);}
  button("Aceitar ficha",()=>onAction({type:"confirm"})).id="herbariumConfirm";button("Revisar campos",()=>onAction({type:"revise"})).id="herbariumRevise";
 }
 if(result.review&&doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches===false&&wrap.animate)wrap.animate([{opacity:.78,transform:"perspective(420px) rotateX(-9deg)"},{opacity:1,transform:"none"}],{duration:160,easing:"ease-out"});
 return wrap;
}
