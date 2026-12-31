import assert from "node:assert/strict";
import {lessonCloseLifecycle} from "./src/ui/lesson-close-lifecycle.js";
let teacher=false,inputs=0,released=0;
const lifecycle=lessonCloseLifecycle(()=>{teacher=false;inputs=0;released++;});
assert.equal(lifecycle.end(),false);
lifecycle.begin();teacher=true;inputs=1;
assert(lifecycle.end());assert.equal(teacher,false);assert.equal(inputs,0);assert.equal(released,1);
lifecycle.begin();teacher=true;inputs=1;
// A queued close from the old dialog must never release the new teacher.
assert.equal(lifecycle.afterNativeClose(true),false);assert(teacher);assert.equal(inputs,1);
assert(lifecycle.afterNativeClose(false));assert.equal(teacher,false);assert.equal(inputs,0);assert.equal(released,2);
assert.equal(lifecycle.afterNativeClose(false),false);
lifecycle.begin();teacher=true;lifecycle.begin();assert.equal(teacher,false);assert.equal(released,3);
assert(lifecycle.end());assert.equal(released,4);
console.log("LESSON_CLOSE_SYNCHRONOUS_RELEASE_STALE_EVENT_REOPEN_PASS");

// Preserve only a teacher handoff, never suppress recovery citizen cleanup.
const {readFileSync}=await import("node:fs");
const source=readFileSync(new URL("./src/main.js",import.meta.url),"utf8");
const recovery=source.slice(source.indexOf("function updateHealthRecovery("),source.indexOf("function closeDialog("));
const close=source.slice(source.indexOf("function closeDialog("),source.indexOf("let nearbyLantern"));
assert(!recovery.includes("options?.preserveCitizen"));
assert(close.includes("options?.preserveCitizen"));
assert(recovery.includes("academic?.releaseCitizen?.();hall?.releaseCitizen?.();"));
console.log("LESSON_HANDOFF_RECOVERY_CLEANUP_SCOPE_PASS");
