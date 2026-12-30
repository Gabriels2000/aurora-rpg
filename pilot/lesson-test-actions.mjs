// Drive the same visible confirmation control used by players. Never bypass
// validation or mutate saved progress.
export async function tapLessonAction(page,id){
 await page.locator("#lessonDialog [data-lesson-action='"+id+"']").tap();
 const confirm=page.locator("#lessonDialog [data-lesson-action='submit-answer']");
 if(await confirm.count()&&await confirm.isEnabled())await confirm.tap();
}
