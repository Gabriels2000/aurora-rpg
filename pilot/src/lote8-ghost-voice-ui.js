// Simple accessible native controls, scoped to the existing dialogue box.
import {VOICE_FRAGMENTS,VOICE_TEXT,VOICE_CHOICES} from "./lote8-year1-mission-ghost-voice.js";
export function voiceControls(result,onAction){
 const root=document.createElement("div");root.id="narrativeChoices";root.style.cssText="display:grid;gap:7px;margin:0 0 10px";
 function button(text,type,choice){const b=document.createElement("button");b.type="button";b.dataset.ghostVoice=choice??type;b.textContent=text;b.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left";b.addEventListener("click",()=>onAction({type,choice}));root.append(b);}
 if(result.button)button(result.button[1],result.button[0]);
 if(result.review){
  const testimony=document.createElement("div");testimony.style.cssText="font-size:.85rem;line-height:1.35;max-height:10em;overflow:auto";testimony.textContent="Testemunhos: "+VOICE_FRAGMENTS.join(" • ")+" | Fonte escrita: “"+VOICE_TEXT+"”";root.append(testimony);
  for(const c of VOICE_CHOICES)button(c.label,"answer",c.id);
 }
 return root.childNodes.length?root:null;
}
