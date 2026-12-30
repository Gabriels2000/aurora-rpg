// Local, portable display name only; protagonist mesh and story stay fixed.
export const DEFAULT_PLAYER_NAME="Gabriel";
export const PLAYER_PORTRAIT="/assets/aurora_protagonist_portrait.webp";
export function sanitizePlayerName(input){
 if(typeof input!=="string")return null;
 const name=input.normalize("NFC").trim().replace(/\s+/gu," ");
 if([...name].length<1||[...name].length>32||!/^\p{L}[\p{L}\p{M} \-'’]*$/u.test(name))return null;
 return name;
}
export const validPlayerName=value=>value===undefined||typeof value==="string"&&sanitizePlayerName(value)===value;
export const restorePlayerName=value=>sanitizePlayerName(value)??DEFAULT_PLAYER_NAME;
export function mountPlayerNameDialog({getName,saveName,clearInput=()=>{},document:doc=document}){
 const dialog=doc.createElement("dialog");dialog.id="playerProfileDialog";dialog.style.cssText="width:min(380px,calc(100vw - 32px));max-height:85dvh;padding:16px;border:1px solid #d8bd80;border-radius:14px;background:#122938;color:#f4e7cf";
 const title=doc.createElement("h2");title.id="playerProfileTitle";title.textContent="Identificação do estudante";title.style.cssText="font-size:18px;margin:0 0 12px";
 dialog.setAttribute("aria-labelledby",title.id);
 const img=doc.createElement("img");img.src=PLAYER_PORTRAIT;img.alt="Retrato do protagonista da Academia Aurora";img.style.cssText="width:72px;height:96px;object-fit:cover;border-radius:8px;background:#1e424b;border:1px solid #d8bd80;display:block;margin:0 auto 12px";
 const form=doc.createElement("form");form.style.cssText="display:grid;gap:10px";
 const label=doc.createElement("label");label.textContent="Nome do estudante";label.htmlFor="playerProfileName";
 const input=doc.createElement("input");input.id="playerProfileName";input.type="text";input.maxLength=64;input.autocomplete="given-name";input.required=true;input.style.cssText="width:100%;box-sizing:border-box;min-height:44px;padding:9px;background:#0c1f2b;color:#fff;border:1px solid #d8bd80;border-radius:8px";
 const message=doc.createElement("p");message.id="playerProfileFeedback";message.setAttribute("role","status");message.style.cssText="margin:0;color:#f3d4a5;font-size:12px";
 const save=doc.createElement("button");save.type="submit";save.id="playerProfileSave";save.textContent="Salvar nome";
 const cancel=doc.createElement("button");cancel.type="button";cancel.id="playerProfileCancel";cancel.textContent="Cancelar";for(const b of [save,cancel])b.style.cssText="min-height:44px;padding:8px;background:#193d4d;color:#f4e7cf;border:1px solid #d8bd80;border-radius:8px";
 form.append(label,input,message,save,cancel);dialog.append(title,img,form);doc.body.append(dialog);
 form.addEventListener("submit",event=>{event.preventDefault();const name=sanitizePlayerName(input.value);if(!name){message.textContent="Use de 1 a 32 letras, espaços, apóstrofo ou hífen.";return;}if(!saveName(name)){message.textContent="Não foi possível salvar. Tente novamente.";return;}dialog.close();});
 cancel.addEventListener("click",()=>dialog.close());dialog.addEventListener("close",clearInput);dialog.addEventListener("cancel",clearInput);
 return {open(){if(dialog.open)return;clearInput();input.value=restorePlayerName(getName());message.textContent="A aparência 3D do protagonista permanece a mesma.";dialog.showModal();input.focus();},dialog};
}
