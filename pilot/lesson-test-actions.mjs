import {revealLessonCard} from "./test-paged-ui-helpers.mjs";
// Drive the same visible controls and actual geometry used by players. Never
// bypass validation or mutate saved progress.
import {GESTURE_PATTERNS} from "./src/lesson-gesture.js";
import {traceSample} from "./test-lesson-gesture-actions.mjs";
export async function drawGesture(page,svg,points,{touch=true}={}){
 await svg.scrollIntoViewIfNeeded();
 const screen=await svg.evaluate((el,points)=>{
  const matrix=el.getScreenCTM();return points.map(p=>{const q=el.createSVGPoint();q.x=p[0]*1000;q.y=p[1]*600;const t=q.matrixTransform(matrix);return {x:t.x,y:t.y};});
 },points);
 const chromium=page.context().browser()?.browserType().name()==="chromium";
 if(chromium&&touch){
  const session=await page.context().newCDPSession(page);
  try{
   await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[screen[0]]});
   for(const p of screen.slice(1))await session.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[p]});
   await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }finally{await session.detach();}
 }else{
  await page.mouse.move(screen[0].x,screen[0].y);await page.mouse.down();
  for(const p of screen.slice(1))await page.mouse.move(p.x,p.y);
  await page.mouse.up();
 }
}
export async function tapLessonAction(page,id){
 if(id.startsWith("y1_")&&await page.locator("#lessonSubjectFilter").isVisible()){await (await revealLessonCard(page,id)).tap();return;}
 const card=page.locator("#lessonDialog .gesture-card");
 if(await card.count()&&await card.getAttribute("data-action")===id){
  const key=await card.getAttribute("data-gesture");
  const pattern=GESTURE_PATTERNS[key];
  await drawGesture(page,card.locator(".gesture-board"),traceSample(pattern));
  await card.locator("button[data-lesson-action]").tap();
  await page.locator('#lessonDialog .gesture-card[data-gesture="'+key+'"]').waitFor({state:"hidden",timeout:15000});
  return;
 }
 await page.locator("#lessonDialog [data-lesson-action='"+id+"']").tap();
 const confirm=page.locator("#lessonDialog [data-lesson-action='submit-answer']");
 if(await confirm.count()&&await confirm.isEnabled())await confirm.tap();
}

export async function tapIncorrectLessonAction(page,lessonId,expected,wrongId,mistakes){
 const card=page.locator("#lessonDialog .gesture-card");
 if(!await card.count())return tapLessonAction(page,wrongId);
 // A gesture stage only displays the current segment. Exercise an actual
 // invalid stroke rather than searching for a button for the next segment.
 if(await card.getAttribute("data-action")!==expected)throw Error("Unexpected stroke in "+lessonId);
 const pattern=GESTURE_PATTERNS[await card.getAttribute("data-gesture")];
 await drawGesture(page,card.locator(".gesture-board"),traceSample(pattern).reverse());
 await card.locator("button[data-lesson-action]").tap();
 await page.waitForFunction(({lessonId,mistakes})=>{
   const save=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));
   return save.lessonProgress.records[lessonId]?.mistakes===mistakes+1;
 },{lessonId,mistakes});
}
