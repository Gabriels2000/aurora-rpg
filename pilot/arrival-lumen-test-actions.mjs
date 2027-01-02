import {ARRIVAL_LUMEN_GESTURE} from "./src/arrival-lumen.js";
import {drawGesture} from "./lesson-test-actions.mjs";
// Same controls and continuous pointer path as a learner. No state writes.
export async function finishArrivalLumen(page,{touch=true}={}){
 const dialog=page.locator("#arrivalLumenDialog");await dialog.waitFor({state:"visible",timeout:15000});
 const practice=dialog.locator('[data-arrival-lumen="practice"]');
 await page.waitForFunction(()=>!document.querySelector('#arrivalLumenDialog [data-arrival-lumen="practice"]')?.disabled,null,{timeout:15000});
 await (touch?practice.tap():practice.click());
 const board=dialog.locator(".gesture-board");await board.waitFor({state:"visible",timeout:10000});
 await drawGesture(page,board,ARRIVAL_LUMEN_GESTURE.points,{touch});
 const submit=dialog.locator('[data-lesson-action="arrival-lumen-trace"]');await (touch?submit.tap():submit.click());
 await page.waitForFunction(()=>window.__auroraDebug.getQuestStep()===4,null,{timeout:15000});
 await page.locator("#storyDialog").waitFor({state:"visible",timeout:15000});
}
