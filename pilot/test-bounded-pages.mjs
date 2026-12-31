import assert from "node:assert/strict";
import {pageSlice,mountBoundedPages} from "./src/ui/bounded-pages.js";
assert.deepEqual(pageSlice(10,0,4),{index:0,pages:3,start:0,end:4});
assert.deepEqual(pageSlice(10,9,4),{index:2,pages:3,start:8,end:10});
assert.deepEqual(pageSlice(0,-4,0),{index:0,pages:1,start:0,end:0});
class Node{constructor(){this.hidden=false;this.children=[];this.attrs=new Set();this.events={};} append(...nodes){this.children.push(...nodes)} setAttribute(k,v){this[k]=v} toggleAttribute(k,on){on?this.attrs.add(k):this.attrs.delete(k)} addEventListener(k,fn){this.events[k]=fn} focus(){}}
const doc={createElement:()=>new Node()},host=new Node(),items=Array.from({length:10},()=>new Node());let size=4;
const pager=mountBoundedPages(doc,{items:()=>items,size:()=>size,host,label:"Test"});
const seen=new Set();for(let i=0;i<3;i++){pager.refresh();items.forEach((n,j)=>{if(!n.attrs.has("data-paged-out"))seen.add(j)});pager.nav.children[2].events.click();}
assert.equal(seen.size,10);items[3].hidden=true;size=2;assert.equal(pager.refresh(true).pages,5);assert(items[3].attrs.has("data-paged-out"));assert(items[3].hidden);assert.equal(items.length,10);
console.log("PAGINATION_FULL_INVENTORY_REACHABLE_FILTER_AND_RESIZE_PASS");
