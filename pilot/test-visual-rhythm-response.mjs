import assert from "node:assert/strict";
import {Observable} from "@babylonjs/core";
import {tileResponse,correction} from "./src/visual-rhythm-response.js";
const obs=new Observable(),base=Array(60).fill(0);
let time=0,vertices;
const tile=tileResponse({onBeforeRenderObservable:obs},{
 updateVerticesData(key,data){assert.equal(key,"position");vertices=data.slice();}
},{tokens:[{symbol:"A"},{symbol:"B"}],actors:[{id:"a",key:"A"},{id:"b",key:"B"}]},base,()=>time);
function tick(ms){time+=ms;obs.notifyObservers(null);}
tile.play("a",true);tick(270);
assert.ok(vertices[19]>0);assert.deepEqual(vertices.slice(24),base.slice(24));
tile.play("b",false);tick(135);
assert.equal(vertices[19],0);assert.ok(vertices[31]>0);
tick(405);assert.deepEqual(vertices,base);
tile.play("a",true);tick(120);tile.stop();assert.deepEqual(vertices,base);
assert.match(correction({task:{mode:"swap"},filled:2,pattern:[1,2,3]},"A"),/Casa 3 de 3 .*Troque/);
console.log("RHYTHM_RESPONSE_PASS");
