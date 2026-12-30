export function clubCoopControls(result,onAction){
 if(!result.controls&&!result.verify)return null;
 const root=document.createElement("div");root.id="narrativeChoices";root.style.cssText="display:grid;gap:7px;margin:0 0 10px";
 function add(id,label,type){const b=document.createElement("button");b.type="button";b.id=id;b.textContent=label;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf";b.addEventListener("click",()=>onAction({type}));root.append(b);}
 if(result.controls){add("clubCoopRotate","Girar placa 90°","rotate");add("clubCoopCheck","Comparar com a referência","check");}
 if(result.verify)add("clubCoopVerify","Conferir as duas placas","verify");
 return root;
}
