import assert from "node:assert/strict";
import {mountTodayTabs,relocateResetControl} from "./src/ui/today-tabs.js";
class N{constructor(){this.children=[];this.hidden=false;this.dataset={};this.events={};this.attrs={};}append(...nodes){for(const n of nodes){if(n.parentElement)n.parentElement.children=n.parentElement.children.filter(c=>c!==n);n.parentElement=this;this.children.push(n)}}after(n){n.parentElement=this.parentElement;this.parentElement.children.splice(this.parentElement.children.indexOf(this)+1,0,n)}before(n){n.parentElement=this.parentElement;this.parentElement.children.splice(this.parentElement.children.indexOf(this),0,n)}closest(){return this.parentElement}addEventListener(k,f){this.events[k]=f}setAttribute(k,v){this.attrs[k]=v}toggleAttribute(k,v){if(v)this.attrs[k]="";else delete this.attrs[k]}querySelector(){return this.children[0]}focus(){}}
const ids={};const doc={getElementById:id=>ids[id],createElement:()=>new N(),defaultView:{innerHeight:844,MutationObserver:class{observe(){}},addEventListener(){}}};
const make=id=>ids[id]=new N(),panel=make("todayPanel");panel.append(make("todayDay"));
for(const id of ["todayMissionTitle","todayClasses","todayAgenda","endDayButton"]){const parent=new N();parent.append(make(id));panel.append(parent);}
panel.append(make("todaySideQuest"),make("narrativeAgenda"),make("lessonAccess"));
for(let i=0;i<13;i++)ids.todayAgenda.append(new N());for(let i=0;i<3;i++)ids.todayClasses.append(new N());
const tabs=mountTodayTabs(doc);assert.equal(tabs.active,"current");assert(!ids.todayMissionTitle.parentElement.hidden);assert(ids.todayAgenda.parentElement.hidden);
tabs.select("routine");assert.equal(ids.todayAgenda.children.filter(n=>!("data-paged-out" in n.attrs)).length,4);
tabs.select("lessons");assert(!ids.lessonAccess.hidden);assert.equal(ids.todayClasses.children.filter(n=>!("data-paged-out" in n.attrs)).length,1);
tabs.select("rest");assert(!ids.endDayButton.parentElement.hidden);assert(ids.lessonAccess.hidden);assert.equal(ids.todayAgenda.children.length,13);
const journey=make("journey");journey.append(new N());let resets=0;const original=make("resetProgress");original.addEventListener("click",()=>resets++);panel.append(original);assert(relocateResetControl(doc));assert(!panel.children.includes(original));assert(journey.children[0].children.includes(original));assert.equal(resets,0);original.events.click();assert.equal(resets,1);
console.log("AGENDA_FOUR_SECTIONS_ALL_13_ROWS_REACHABLE_RESET_EXISTING_HANDLER_PRESERVED_PASS");
