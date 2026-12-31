import assert from "node:assert/strict";
import {academicPaintPixels,academicPaintSample,ACADEMIC_MATERIAL_SIZE} from "./src/academic-material-paint.js";
const report={};
for(const k of ["ashlar","flagstone","oak","woven"]){
 const p=academicPaintPixels(k),channels=p.filter((_,i)=>i%4===0),min=Math.min(...channels),max=Math.max(...channels),unique=new Set(channels).size;
 assert.equal(p.length,128*128*4);assert.equal(ACADEMIC_MATERIAL_SIZE,128);
 assert(p.every((v,i)=>i%4!==3||v===255));assert.equal(p,academicPaintPixels(k));
 assert(max>=248);assert(unique>=(k==="woven"?30:k==="oak"?70:140));assert(max-min>=(k==="woven"?32:k==="oak"?100:130));
 for(let i=0;i<23;i++){const v=i/23;assert.equal(academicPaintSample(k,0,v),academicPaintSample(k,1,v));assert.equal(academicPaintSample(k,v,0),academicPaintSample(k,v,1));}
 report[k]={min,max,unique,mean:Math.round(channels.reduce((a,b)=>a+b,0)/channels.length)};
}
assert.notDeepEqual(academicPaintPixels("ashlar"),academicPaintPixels("flagstone"));
console.log("ACADEMIC_PAINT_FOUR_ORIGINAL_TILEABLE_MATERIALS_SAME_128_RESIDENT_FOOTPRINT_PASS",report);
