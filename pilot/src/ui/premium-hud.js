// Presentation only: no new progression, permissions, save records, or assets.
const make=(doc,tag,id,text)=>{const e=doc.createElement(tag);if(id)e.id=id;if(text)e.textContent=text;return e;};
export function mountPremiumDiary(panel,doc=document){
  const extra=make(doc,"section","premiumDiaryExtra");extra.className="diary-extra";
  const heading=make(doc,"h3",null,"Exploração e descobertas"),optional=make(doc,"p","diaryOptional"),discovery=make(doc,"ul","diaryDiscoveries");
  discovery.setAttribute("aria-label","Descobertas registradas");
  extra.append(heading,optional,discovery);
  const hint=doc.getElementById("interactHint");panel.insertBefore(extra,hint);
  return ({optionalText,discoveries=[],view}={})=>{
    const kicker=panel.querySelector(".story-kicker");if(kicker)kicker.textContent=view?.current?.title?"1º ANO · "+view.current.title:"1º ANO · Jornada";
    optional.textContent=optionalText||"Nenhuma tarefa opcional liberada nesta etapa.";
    const names=[...new Set([...discoveries.map(item=>item.item?.name??item.name??item.title),...(view?.fieldNotes??[]).map(item=>item.title),...(view?.runes??[]).map(item=>item.name)].filter(x=>typeof x==="string"&&x.length))];
    discovery.replaceChildren(...(names.length?names.map(name=>make(doc,"li",null,name)):[make(doc,"li",null,"Nenhuma descoberta registrada. O grimório será preenchido pela exploração real.")]));
  };
}
export function mountPremiumSpeaker(dialog,doc=document){
 const text=doc.getElementById("dialogText");if(!text)return;
 const speaker=make(doc,"p","dialogSpeaker");speaker.hidden=true;
 dialog.insertBefore(speaker,text);
 // Only use a label explicitly present in the actual dialogue text. No invented
 // portrait, NPC identity, or inference from whichever actor is nearby.
 const sync=()=>{const raw=text.textContent||"",prefix=raw.split(" • ")[0];const valid=!dialog.dataset.tone&&raw.includes(" • ")&&prefix.length>0&&prefix.length<=52;
  speaker.hidden=!valid;speaker.textContent=valid?prefix:"";};
 new MutationObserver(sync).observe(text,{childList:true,characterData:true,subtree:true});
 new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:["data-tone"]});sync();
}
