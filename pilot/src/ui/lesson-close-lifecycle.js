// Native dialog close is queued. Release controls and teacher/pose now,
// never in a stale close event after a newer lesson has opened.
export function lessonCloseLifecycle(release){
  let active=false;
  const end=()=>{if(!active)return false;active=false;release();return true;};
  return Object.freeze({begin(){end();active=true;},end,afterNativeClose(dialogOpen){return dialogOpen?false:end();}});
}
