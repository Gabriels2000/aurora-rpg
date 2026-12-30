import assert from "node:assert/strict";
import {mountCameraControls,cameraHalfHeight} from "./src/camera-controls.js";
class Events {
 constructor(){this.events=new Map();this.pointer=new Set();this.attrs={};}
 addEventListener(type,callback){const list=this.events.get(type)||[];list.push(callback);this.events.set(type,list);}
 removeEventListener(type,callback){this.events.set(type,(this.events.get(type)||[]).filter(v=>v!==callback));}
 emit(type,data={}){const event={pointerId:1,clientX:0,clientY:0,pointerType:"touch",cancelable:true,key:"",preventDefault(){this.prevented=true;},...data};for(const f of this.events.get(type)||[])f(event);return event;}
 setPointerCapture(id){this.pointer.add(id);}hasPointerCapture(id){return this.pointer.has(id);}releasePointerCapture(id){this.pointer.delete(id);}
 setAttribute(k,v){this.attrs[k]=v;}
}
globalThis.window=new Events();globalThis.document=new Events();
const canvas=new Events(),button=new Events(),classic=[],near=[],look=[];
let nearMode=false,allow=true,zeroReserved=false;
const controls=mountCameraControls({canvas,button,allow:()=>allow,onZoom:v=>classic.push(v),onNearZoom:v=>near.push(v),nearActive:()=>nearMode,onLook:(x,y)=>look.push([x,y]),zeroReserved:()=>zeroReserved});
assert.equal(button.textContent,"100%");
canvas.emit("pointerdown",{pointerId:1,clientX:10});canvas.emit("pointermove",{pointerId:1,clientX:35});
assert.equal(look.length,0);assert.equal(controls.scale,1);
canvas.emit("pointerdown",{pointerId:2,clientX:100});
canvas.emit("pointermove",{pointerId:2,clientX:145});assert.ok(controls.scale>1.15);assert.ok(classic.length>0);assert.equal(near.length,0);
const old=controls.scale;window.emit("blur");assert.equal(canvas.pointer.size,0);
nearMode=true;controls.refresh({resetNear:true});assert.equal(controls.scale,1);
canvas.emit("pointerdown",{pointerId:1,clientX:20,clientY:30});canvas.emit("pointermove",{pointerId:1,clientX:45,clientY:10});assert.deepEqual(look.at(-1),[25,-20]);
canvas.emit("pointerdown",{pointerId:2,clientX:115});const n=look.length;
canvas.emit("pointermove",{pointerId:2,clientX:145});assert.equal(look.length,n);assert.ok(near.length>0);
controls.refresh();assert.equal(canvas.pointer.size,0);
allow=false;canvas.emit("pointerdown");assert.equal(canvas.pointer.size,0);assert.equal(canvas.emit("wheel",{deltaY:-100}).prevented,undefined);allow=true;
nearMode=false;controls.refresh();assert.equal(controls.scale,old);assert.equal(cameraHalfHeight(1,false,1),9.2);
button.emit("click");assert.notEqual(controls.scale,old);
window.emit("keydown",{key:"+",target:{tagName:"INPUT"}});const v=controls.scale;window.emit("keydown",{key:"0"});assert.equal(controls.scale,1);assert.notEqual(v,1);
// 0 is consumed as reset before mastery; after mastery the camera leaves
// it to the learned spell handler. Home remains a reset in either case.
button.emit("click");assert.equal(controls.scale,1.25);zeroReserved=true;
const spellZero=window.emit("keydown",{key:"0"});assert.equal(controls.scale,1.25);assert.equal(spellZero.prevented,undefined);
assert.equal(window.emit("keydown",{key:"Home"}).prevented,true);assert.equal(controls.scale,1);
button.emit("click");zeroReserved=false;assert.equal(window.emit("keydown",{key:"0"}).prevented,true);assert.equal(controls.scale,1);
button.emit("click");assert.equal(window.emit("keydown",{key:"Home",defaultPrevented:true}).prevented,undefined);assert.equal(controls.scale,1.25);
controls.dispose();assert.equal(canvas.events.get("pointermove").length,0);assert.equal(window.events.get("keydown").length,0);assert.equal(document.events.get("visibilitychange").length,0);
console.log("LOTE8_CAMERA_INPUT_PASS",JSON.stringify({classicZoomPreserved:true,nearDrag:true,pinchSeparate:true,modalGuard:true,blurClearsCapture:true,dispose:true}));
