// Test readiness is the actual game input gate, not a timed guess or a
// change to product movement semantics. Do not hold a movement key while the
// transition/menu deliberately discards it; send the real key after release.
export async function waitMovementReady(page) {
  await page.waitForFunction(()=>{
    const d=window.__auroraDebug;
    return d&&!d.paused&&!d.dialogOpen&&document.getElementById("todayPanel")?.hidden&&
      !document.querySelector("#sceneTransition.is-active,dialog[open],#aurora-after-courtyard")&&
      document.visibilityState!=="hidden";
  },undefined,{timeout:15000,polling:50});
  // File/quality editors deliberately consume movement keys even after a
  // browser action has ended. Focus the actual game only if an editor lingers.
  await page.evaluate(()=>{
    const a=document.activeElement;
    if(a instanceof HTMLElement&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))
      document.getElementById("renderCanvas")?.focus({preventScroll:true});
  });
}
