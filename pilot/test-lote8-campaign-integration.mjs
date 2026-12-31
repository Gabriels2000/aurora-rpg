import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import {validatePortableJourney} from "./src/journey.js";
import {emptyCampaignProgress,createCampaignSession,isCampaignProgressValid,normalizeCampaignProgress} from "./src/lote8-campaign.js";
import {emptyAcademicAccess,normalizeAcademicAccess} from "./src/academic-access.js";
import {emptyNarrativeProgress,narrativeFacts,narrativeView} from "./src/narrative-engine.js";
import {emptyLessonProgress} from "./src/lesson-engine.js";
import {mountNarrativeUI} from "./src/ui/narrative-ui.js";
const legacy={version:1,questStep:0,registration:0,selectedHouse:null,spellUnlocked:false,litLanterns:[]};
const ready={...legacy,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,actionMinute:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},position={version:1,room:"court",x:0,z:10},hp={version:1,hp:100,maxHp:100};
const backup=(s,w=wallet)=>({format:"Aurora.1",records:[position,s,w,hp,null]});
let valid=0,invalid=0;
function accepts(story,w=wallet){const pack=backup(story,w);assert.deepEqual(validatePortableJourney(structuredClone(pack)),pack);valid++}
function rejects(story,w=wallet){assert.throws(()=>validatePortableJourney(backup(story,w)),/incompatível/);invalid++}
accepts(legacy,null);accepts(ready);
accepts({...legacy,campaignProgress:emptyCampaignProgress()},null);
accepts({...legacy,campaignProgress:{version:1,focus:"y1_ch01_arrival",acknowledged:[]}},null);
accepts({...ready,campaignProgress:{version:1,focus:"y1_ch02_guardian_report",acknowledged:["y1_ch01"]}});
accepts({...ready,campaignProgress:{version:1,focus:"y1_ch01_registry",acknowledged:["y1_ch01"]}}); // legitimate obsolete focus
for(const record of [null,{},[],{version:2,focus:null,acknowledged:[]},
 {version:1,focus:"y1_ch12_departure",acknowledged:[]},{version:1,focus:"y1_ch01_light",acknowledged:[]},
 {version:1,focus:null,acknowledged:["y1_ch01"]},{version:1,focus:null,acknowledged:["y1_ch01","y1_ch01"]},
 {version:1,focus:null,acknowledged:[],completed:["y1_ch01"]},{version:1,focus:null,acknowledged:"y1_ch01"}])rejects({...legacy,campaignProgress:record},null);
for(const record of [{version:1,focus:"y1_ch12_departure",acknowledged:["y1_ch01"]},
 {version:1,focus:null,acknowledged:["y1_ch02"]},{version:1,focus:null,acknowledged:["y1_ch01","y1_ch03"]}])rejects({...ready,campaignProgress:record});
// Execute the actual snapshot function and session initializer from main source,
// isolated in Node VM. This is source-level integration, NOT browser gameplay.
const main=readFileSync(new URL("./src/main.js",import.meta.url),"utf8");
const snapshot=main.match(/function storySnapshot\(\)\{[\s\S]*?\n\}/)?.[0];
const sessionCode=main.match(/const campaignSession=createCampaignSession\(\{[\s\S]*?\n\}\);/)?.[0];
assert(snapshot&&sessionCode);
const state={...ready,playerName:"Gabriel",detentionProgress:{version:1,receipts:[]},narrativeProgress:emptyNarrativeProgress(),lessonProgress:emptyLessonProgress(),academicAccess:emptyAcademicAccess(),ceremonyProgress:undefined,postCeremonyArrivalPending:false,temporusBonded:false,housingWing:null,calendarProgress:undefined};
let writes=0,stored=null,fail=false;
const context=vm.createContext({...state,campaignProgress:emptyCampaignProgress(),normalizeAcademicAccess,academicBaseState:()=>({...ready,prepared:true}),
 narrativeWallet:()=>wallet,createCampaignSession,isCampaignProgressValid,restoring:false,progressRestoreComplete:true,
 localStorage:{setItem(key,value){assert.equal(key,"aurora-rpg-save-v1");if(fail)throw Error("quota");stored=JSON.parse(value);writes++;}}
});
vm.runInContext(snapshot+"\n"+sessionCode+"\nthis.session=campaignSession;this.readSnapshot=storySnapshot;",context);
const session=context.session;
assert.equal(session.view().current.id,"y1_ch02");
assert.equal(session.view().campaign.unacknowledged[0],"y1_ch01");
assert.deepEqual(JSON.parse(JSON.stringify(context.readSnapshot().campaignProgress)),emptyCampaignProgress());
context.actionBlockIndex=1;context.calendarProgress={version:1,originDay:2,rests:0,period:1,archivedNight:false};assert.equal(context.readSnapshot().calendarProgress.period,1);accepts(JSON.parse(JSON.stringify(context.readSnapshot())));context.actionBlockIndex=0;context.calendarProgress=undefined;
fail=true;assert.equal(session.dispatch({type:"acknowledge-chapter",chapterId:"y1_ch01"}).ok,false);assert.equal(writes,0);
assert.equal(session.view().campaign.unacknowledged.length,1);
fail=false;assert(session.dispatch({type:"acknowledge-chapter",chapterId:"y1_ch01"}).changed);assert.equal(writes,1);accepts(stored);
assert.deepEqual(stored.campaignProgress,{version:1,focus:null,acknowledged:["y1_ch01"]});
assert(!session.dispatch({type:"acknowledge-chapter",chapterId:"y1_ch01"}).changed);assert.equal(writes,1);
assert(session.dispatch({type:"focus",missionId:"y1_ch02_guardian_report"}).changed);accepts(stored);
assert.equal(stored.campaignProgress.focus,"y1_ch02_guardian_report");
assert.deepEqual(JSON.parse(JSON.stringify(context.readSnapshot().campaignProgress)),stored.campaignProgress);
assert.deepEqual(normalizeCampaignProgress(stored.campaignProgress,stored,wallet),stored.campaignProgress);
context.restoring=true;
assert(!session.dispatch({type:"clear-focus"}).ok);assert.equal(writes,2);
context.restoring=false;
assert(session.dispatch({type:"clear-focus"}).changed);assert.equal(writes,3);
assert(main.includes("campaignProgress=normalizeCampaignProgress(storySave.campaignProgress,{...verifiedStory(),arrivalDayClosed,narrativeProgress},wallet)"));
assert(main.includes("campaignProgress=emptyCampaignProgress(); academicAccess=emptyAcademicAccess()"));
// Minimal in-memory DOM executes the actual Chronicle mount/handlers; no layout
// assertion is inferred from this harness. Preserve existing stable selectors.
class Element{
 constructor(tag){this.tag=tag;this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.style={};this.attributes={};this.listeners={};this.textContent="";this.hidden=false;this.open=false;}
 append(...nodes){for(const n of nodes){if(n.parentElement)n.parentElement.children=n.parentElement.children.filter(c=>c!==n);n.parentElement=this;this.children.push(n);}}
 get lastElementChild(){return this.children.at(-1)}
 get previousElementSibling(){return this.parentElement?.children[this.parentElement.children.indexOf(this)-1]}
 toggleAttribute(k,on){if(on)this.attributes[k]="";else delete this.attributes[k]}
 querySelectorAll(sel){assert.equal(sel,"ol.chronicle-task-cards");return search(this,e=>e.tag==="ol"&&e.className==="chronicle-task-cards")}
 focus(){}
 replaceChildren(...nodes){this.children=[];this.append(...nodes);}
 insertBefore(node,before){node.parentElement=this;this.children.splice(this.children.indexOf(before),0,node);}
 setAttribute(k,v){this.attributes[k]=v;}
 addEventListener(k,fn){this.listeners[k]=fn;}
 closest(){return this.parentElement;}
 showModal(){this.open=true;}
 close(){this.open=false;this.listeners.close?.();}
 scrollIntoView(){}
}
const doc={head:new Element("head"),body:new Element("body"),createElement:t=>new Element(t),getElementById(id){return search(this.body,e=>e.id===id)[0]}};
function search(root,predicate){return [...(predicate(root)?[root]:[]),...root.children.flatMap(c=>search(c,predicate))];}
function words(root){return [root.textContent,...root.children.map(words)].join(" ");}
const storyPanel=new Element("div"),hint=new Element("div");hint.id="interactHint";storyPanel.append(hint);
const agendaParent=new Element("section"),agenda=new Element("section"),today=new Element("ol");today.id="todayAgenda";agenda.append(today);agendaParent.append(agenda);doc.body.append(storyPanel,agendaParent);
const ui=mountNarrativeUI({doc,campaignSession:session,getView:()=>narrativeView(context.narrativeProgress,narrativeFacts(context.readSnapshot(),wallet)),canOpen:()=>true,clearInput(){}});
ui.open();assert(ui.dialog.open);
const scopes=Object.fromEntries(search(ui.dialog,e=>!!e.dataset.chronicleScope).map(b=>[b.dataset.chronicleScope,b]));
const chapters=()=>search(ui.dialog,e=>!!e.dataset.chapterId);
assert.equal(chapters().filter(c=>!c.hidden).length,1);assert.equal(chapters().filter(c=>c.open).length,1);
scopes.year.listeners.click();assert.equal(chapters().filter(c=>!c.hidden).length,12);assert.equal(chapters().filter(c=>!c.hidden&&!("data-paged-out" in c.attributes)).length,6);assert.equal(chapters().filter(c=>c.open).length,0);
scopes.extras.listeners.click();assert(chapters().filter(c=>!c.hidden).every(c=>c.dataset.hasExtra==="true"));
scopes.records.listeners.click();assert.equal(chapters().filter(c=>!c.hidden).length,0);assert.equal(doc.getElementById("chronicleRecords").hidden,false);
scopes.chapter.listeners.click();assert.equal(chapters().filter(c=>!c.hidden).length,1);assert.equal(doc.getElementById("chronicleRecords").hidden,true);
const chapter3=search(ui.dialog,e=>e.dataset.chapterId==="y1_ch03")[0];assert.equal(chapter3.dataset.state,"locked");assert(!words(chapter3).includes("medalhão"));
const glyph=search(ui.dialog,e=>e.dataset.missionId==="y1_ch03_glyph")[0];assert.equal(glyph.dataset.state,"locked");assert.equal(glyph.dataset.uiState,"locked");
assert(!words(glyph).includes("Clarus"));
assert(!words(ui.dialog).includes("O legado do primeiro ano"));assert(!words(ui.dialog).includes("Primeiro selo: fechado"));
const follow=search(ui.dialog,e=>e.dataset.campaignFocus==="y1_ch02_guardian_report")[0];assert(follow);follow.listeners.click();
assert.equal(session.view().campaign.record.focus,"y1_ch02_guardian_report");assert.equal(writes,4);accepts(stored);
assert(search(ui.dialog,e=>e.dataset.campaignChecklist==="true").length===1);
assert(words(ui.dialog).includes("Converse com o retrato da guardiã"));
console.log("LOTE8_CAMPAIGN_AURORA1_STRICT_PORTABLE_SNAPSHOT_TRANSACTION_SPOILER_DOM_PASS",{valid,invalid,writes});
