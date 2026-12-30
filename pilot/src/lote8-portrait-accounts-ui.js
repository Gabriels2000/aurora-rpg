import {CONTRADICTION_FRAMES,CONTRADICTION_FIELDS,ARCHITECT_ACCOUNT} from "./lote8-year1-mission-portraits.js";
export function portraitAccountControls(result,onAction){
 if(!result.form)return null;
 const root=document.createElement("div");root.id="narrativeChoices";root.style.cssText="display:grid;gap:7px;margin:0 0 10px";
 const note=document.createElement("div");note.style.cssText="max-height:9em;overflow:auto;font-size:.85rem;line-height:1.35";note.textContent="Memória A: "+CONTRADICTION_FRAMES[0].claim+" Memória B: "+CONTRADICTION_FRAMES[1].claim+" Fonte escrita: "+ARCHITECT_ACCOUNT;root.append(note);
 const fields={};
 for(const f of CONTRADICTION_FIELDS){const l=document.createElement("label"),s=document.createElement("select");l.textContent=f.label;s.dataset.portraitAccount=f.id;s.style.cssText="display:block;width:100%;max-width:100%;min-height:44px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";for(const [value,text] of [["","Selecionar…"],...f.choices]){const o=document.createElement("option");o.value=value;o.textContent=text;s.append(o);}s.value=result.values?.[f.id]??"";fields[f.id]=s;l.append(s);root.append(l);}
 const b=document.createElement("button");b.type="button";b.id="portraitAccountSubmit";b.textContent="Conferir divergência documentada";b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.addEventListener("click",()=>onAction({type:"answer",answer:Object.fromEntries(Object.entries(fields).map(([id,s])=>[id,s.value]))}));root.append(b);return root;
}
