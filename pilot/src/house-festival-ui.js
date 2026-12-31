// Small optional UI, independent of mission journal ownership or event title
// engine. Only explicit validated gameplay callback can write a choice.
export function festivalCard(doc,view){
 if(!view||view.week>8&&!view.completed)return null;
 const card=doc.createElement("article");card.className="school-event-card";card.id="housesFestivalMeeting";
 const heading=doc.createElement("strong");heading.textContent="Festival das Casas · encontro social";
 const desc=doc.createElement("p");desc.textContent=view.available?"Semana 8 · almoço ou jantar no Grande Salão. Converse com os representantes das três casas.":view.closed?"Encontro encerrado; as escolhas ficam no grimório.":view.week===8?"Volte ao Grande Salão durante o almoço ou jantar.":"Semana 8 do calendário interno; participação opcional.";
 const rows=doc.createElement("ul");for(const peer of view.peers){const li=doc.createElement("li");li.textContent=(peer.participated?"✓ ":"○ ")+peer.name+" · "+peer.house;rows.append(li);}
 const footer=doc.createElement("small");footer.textContent=view.completed+"/"+view.total+" conversas · sem novos poderes, aulas ou pontos da casa.";
 card.append(heading,desc,rows,footer);return card;
}
export function festivalChoiceControls(doc,offer,onChoose){
 if(!offer?.choices.length)return null;
 const group=doc.createElement("div");group.id="festivalChoices";group.style.cssText="display:grid;gap:7px;margin:0 0 10px";
 const title=doc.createElement("p");title.textContent="Festival das Casas · "+offer.prompt;group.append(title);
 for(const option of offer.choices){const button=doc.createElement("button");button.type="button";button.dataset.festivalChoice=option.id;button.textContent=option.label;button.style.cssText="min-height:44px;padding:8px;border:1px solid #d9b677;border-radius:8px;background:#18344a;color:#ffe8bf;text-align:left";
  button.onclick=()=>onChoose(option.id);group.append(button);
 }
 return group;
}
