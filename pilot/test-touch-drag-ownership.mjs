import assert from "node:assert/strict";
import {createCanvasDragArbiter,floatingStick,JOYSTICK_DEAD_ZONE} from "./src/touch-drag-arbiter.js";
import {mountCameraControls} from "./src/camera-controls.js";
const a=createCanvasDragArbiter();
assert.equal(a.down(1,{near:true}).start,false);assert.equal(a.owner,null);
assert.equal(a.down(2,{near:true}).start,false);assert(a.pinching);a.up(1);assert(a.pinching);a.up(2);assert.equal(a.pinching,false);
assert(a.down(3).start);assert.equal(a.owner,3);
assert.deepEqual(a.down(4),{start:false,stop:true});assert.equal(a.owner,null);
a.up(4);assert(a.pinching);assert.equal(a.down(5).start,false);a.up(3);a.up(5);assert.equal(a.fingerCount,0);
assert(a.down(6).start);assert(a.cancelMovement());assert(a.pinching);assert.equal(a.down(7,{stick:true}).start,false);a.up(6);a.up(7);
assert.equal(a.down(8,{stick:true}).start,false);a.up(8);
assert.equal(a.down(9,{blocked:true}).start,false);assert.equal(a.fingerCount,0);
assert(a.down(10).start);assert(a.up(10));assert.equal(a.owner,null);a.reset();
const o={x:100,y:200},r=40;
assert.equal(JOYSTICK_DEAD_ZONE,.10);
assert.deepEqual(floatingStick(o,{x:103,y:200},r).vector,{x:0,y:0});
const quarter=floatingStick(o,{x:110,y:200},r),half=floatingStick(o,{x:120,y:200},r);
assert(quarter.vector.x>.15&&quarter.vector.x<.2);assert(half.vector.x>.4&&half.vector.x<.5);
const over=floatingStick(o,{x:165,y:200},r);assert.equal(over.vector.x,1);assert.equal(over.origin.x,125);
const back=floatingStick(over.origin,{x:120,y:200},r);assert(back.vector.x<0);
const diagonal=floatingStick(o,{x:160,y:260},r);assert(Math.abs(Math.hypot(diagonal.vector.x,diagonal.vector.y)-1)<1e-8);
class Events{
 constructor(){this.events=new Map();this.pointers=new Set();this.attrs={};}
 addEventListener(k,f){this.events.set(k,[...(this.events.get(k)||[]),f]);}
 removeEventListener(k,f){this.events.set(k,(this.events.get(k)||[]).filter(v=>v!==f));}
 setPointerCapture(i){this.pointers.add(i);}hasPointerCapture(i){return this.pointers.has(i);}releasePointerCapture(i){this.pointers.delete(i);}
 setAttribute(k,v){this.attrs[k]=v;}
 emit(k,data={}){const e={pointerType:"touch",pointerId:1,button:0,clientX:0,clientY:0,cancelable:true,preventDefault(){},...data};for(const f of this.events.get(k)||[])f(e);return e;}
}
globalThis.window=new Events();globalThis.document=new Events();
let allowed=true,lookCount=0,zoomCount=0;
const canvas=new Events(),button=new Events();
const camera=mountCameraControls({canvas,button,allow:()=>true,allowGesture:()=>allowed,nearActive:()=>true,onZoom:()=>{},onNearZoom:()=>zoomCount++,onLook:()=>lookCount++});
canvas.emit("pointerdown",{pointerId:1});canvas.emit("pointermove",{pointerId:1,clientX:10});assert.equal(lookCount,1);
canvas.emit("pointerdown",{pointerId:2,clientX:50});canvas.emit("pointermove",{pointerId:2,clientX:80});assert(zoomCount>0);
canvas.emit("pointerup",{pointerId:2});canvas.emit("pointermove",{pointerId:1,clientX:20});assert.equal(lookCount,1,"pinch remainder cannot orbit");
canvas.emit("pointerup",{pointerId:1});canvas.emit("pointerdown",{pointerId:3});canvas.emit("pointermove",{pointerId:3,clientX:10});assert.equal(lookCount,2);
camera.cancelGesture();assert.equal(canvas.pointers.size,0);
allowed=false;canvas.emit("pointerdown");assert.equal(canvas.pointers.size,0);const before=zoomCount;button.emit("click");assert(zoomCount>before,"zoom button remains usable with options open");
camera.dispose();console.log("TOUCH_OWNER_NEAR_LOOK_CLASSIC_DRIVE_PINCH_LATCH_ANALOG_LINEAR_MODAL_ZOOM_BUTTON_PASS");
