import assert from "node:assert/strict";
// Navigate only real visible controls. Never force a click, write to browser
// state, unhide content through evaluate(), or award progress from a test.
export async function reachPage(page,target,region,limit=160){
 const next=region.getByRole("button",{name:"Próxima página",exact:true});
 for(let i=0;i<limit;i++){
  if(await target.isVisible())return;
  if(!await next.isVisible()||await next.isDisabled())break;
  await next.click();
 }
 assert(await target.isVisible(),"Target unavailable through real pagination: "+target);
}
export async function selectCampaignMission(page,chapterId,missionId){
 await page.locator("[data-chronicle-scope=extras]").tap();
 const chapter=page.locator('details[data-chapter-id="'+chapterId+'"]');
 await reachPage(page,chapter,page.locator("#narrativeContent > .bounded-pages"));
 if(await chapter.getAttribute("open")===null)await chapter.locator(":scope > summary").tap();
 const button=chapter.locator('[data-campaign-focus="'+missionId+'"]');
 await reachPage(page,button,chapter.locator(":scope > .bounded-pages"));
 await button.tap();
}
export async function readVisibleOverview(page){
 const region=page.getByRole("navigation",{name:"Páginas da jornada",exact:true});
 const previous=region.getByRole("button",{name:"Página anterior"}),next=region.getByRole("button",{name:"Próxima página"});
 for(let i=0;i<16&&await previous.isVisible()&&!await previous.isDisabled();i++)await previous.click();
 const lines=[];
 for(let i=0;i<16;i++){
  lines.push(await page.locator("#bookPages").innerText());
  for(const group of await page.locator("#grimPanel .grim-shelf").all())if(await group.isVisible()){
   if(await group.getAttribute("open")===null)await group.locator(":scope > summary").click();
   lines.push(await group.innerText());await group.locator(":scope > summary").click();
  }
  if(!await next.isVisible()||await next.isDisabled())break;
  await next.click();
 }
 return lines.join("\n");
}
// Move to a specific overview shelf using the same public pagination as
// players, then open it. The compact default remains closed.
export async function revealOverviewShelf(page,name){
 const tab=page.locator('[data-grim-tab="overview"]');
 if(await tab.getAttribute("aria-selected")!=="true")await tab.click();
 const shelf=page.locator("#grimPanel details.grim-shelf").filter({has:page.getByText(name,{exact:true})});
 assert.equal(await shelf.count(),1,"Missing unique overview shelf: "+name);
 const nav=page.getByRole("navigation",{name:"Páginas da jornada",exact:true}),prev=nav.getByRole("button",{name:"Página anterior",exact:true});
 for(let i=0;i<16&&!await shelf.isVisible()&&await prev.isVisible()&&!await prev.isDisabled();i++)await prev.click();
 await reachPage(page,shelf,nav,16);
 if(await shelf.getAttribute("open")===null)await shelf.locator(":scope > summary").click();
 assert(await shelf.isVisible()&&await shelf.getAttribute("open")!==null);
 return shelf;
}
export async function revealGrimoireText(page,text){
 const panel=page.locator("#grimPanel"),pager=page.getByRole("navigation",{name:"Páginas do grimório",exact:true});
 const next=pager.getByRole("button",{name:"Próxima página"});
 for(let i=0;i<160;i++){
  const content=await panel.innerText();if(content.includes(text))return content;
  if(!await next.isVisible()||await next.isDisabled())break;
  await next.click();
 }
 const content=await panel.innerText();assert(content.includes(text),"Grimoire entry not reachable: "+text);return content;
}

export async function revealLessonCard(page,reference){
 const selector=reference.startsWith("y1_")?'#lessonDialog [data-lesson-id="'+reference+'"]':reference;
 const match=selector.match(/data-lesson-id\s*=\s*["']?([^"'\]\s]+)["']?\]/);
 assert(match,"Cannot identify lesson selector "+selector);
 const id=match[1],target=page.locator(selector),subject=page.locator("#lessonSubjectFilter");
 // The canonical selected discipline is resolved from the existing DOM
 // option values. No synthetic mastery or hidden DOM mutation.
 if(await subject.count()){
  const options=await subject.locator("option").evaluateAll(ns=>ns.map(n=>n.value));
  const discipline=options.filter(v=>v!=="all"&&id.startsWith("y1_"+v+"_")).sort((a,b)=>b.length-a.length)[0];
  if(discipline&&await subject.inputValue()!==discipline&&!await target.isVisible())await subject.selectOption(discipline);
  if(await page.locator(".lesson-catalog-all").isVisible())await page.locator(".lesson-catalog-all").click();
  const nav=page.getByRole("navigation",{name:"Páginas de aulas do caderno",exact:true}),prev=nav.getByRole("button",{name:"Página anterior",exact:true});
  for(let i=0;i<160&&!await target.isVisible()&&await prev.isVisible()&&!await prev.isDisabled();i++)await prev.click();
  await reachPage(page,target,nav);
 }else assert(await target.isVisible(),"Lesson card is not visible");
 return target;
}
export async function openLessonCard(page,reference,method="tap"){
 const target=await revealLessonCard(page,reference);await target[method]();
}

// Academic grades are now inside the approved paginated Aulas directory.
// Navigate through the public UI rather than targeting the removed classes tab.
export async function revealSemesterGrade(page,title){
 await page.locator('[data-grim-tab="lessons"]').tap();
 await page.getByRole("button",{name:"Currículo e provas",exact:true}).tap();
 await page.locator(".grim-academic-summary[open]").waitFor({state:"visible"});
 return revealGrimoireText(page,title);
}
