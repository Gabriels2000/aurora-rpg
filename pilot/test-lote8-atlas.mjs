import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildCastleMasterplan} from "./src/castle-masterplan.js";
import {academicPlan} from "./src/academic-sectors.js";
import {academicStateFromSave,ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {canEnterCeremony} from "./src/ceremony-state.js";
import {gardenAuthorized} from "./src/greenhouse-garden.js";
import {cloisterAuthorized} from "./src/cloister-court.js";
import {districtAuthorized} from "./src/outdoor-districts.js";
import {canEnterResidence} from "./src/house-residence.js";
import {recordedAtlasDiscoveries,buildVerticalAtlasModel,lockedAtlasRects,paintLockedAtlasVeil,paintAtlasDiscoveryPins,mountLote8VerticalAtlas,syncLote8VerticalAtlas} from "./src/ui/lote8-atlas.js";
const courtyard=JSON.parse(readFileSync(new URL("./public/assets/courtyard_meta.json",import.meta.url)));
const initial={version:1,questStep:0,registration:0,selectedHouse:null,spellUnlocked:false,litLanterns:[]};
const admitted={...initial,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],housingWing:"feminina"};
const wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true};
function master(story,economy,currentSector="court"){return buildCastleMasterplan({courtyard,academicState:academicStateFromSave(story,economy),canEnterHall:story.questStep===6&&!!economy?.cutsceneCompleted,canEnterCeremony:canEnterCeremony(story),canEnterGarden:gardenAuthorized(story,economy),canEnterCloister:cloisterAuthorized(story,economy),canEnterDistrict:id=>districtAuthorized(id,story,economy),canEnterResidence:id=>canEnterResidence(id,story),privateWingFor:()=>story.housingWing,currentSector});}
const start=master(initial,null);
const nothing=recordedAtlasDiscoveries(),startModel=buildVerticalAtlasModel(start,"academic-floor-8",nothing);
assert.equal(startModel.counts.levels,8);assert.equal(startModel.counts.total,start.counts.sectors);assert.equal(startModel.counts.annexes,11);assert.equal(startModel.counts.authorized,1);
assert.deepEqual(startModel.floors.map(f=>f.level),[8,7,6,5,4,3,2,1]);
assert.equal(startModel.current.id,"court");assert.equal(startModel.selection.id,"academic-floor-8");assert.equal(startModel.selection.allowed,false);assert.equal(startModel.selection.accessibleRooms,null);assert.equal(startModel.routes.length,0);
assert.equal(startModel.basement[0].id,"academic-basement");assert.equal(startModel.annexes.length,10);
assert.ok(startModel.floors.every(f=>!f.allowed&&!f.discoveries.length));
assert.deepEqual(recordedAtlasDiscoveries({items:[{id:"made-up-secret"}],fieldNotes:{version:1,catalog:false,greenhouses:["fictional"]},portraitPassage:{discovered:false}}),[]);
const records=recordedAtlasDiscoveries({items:[{id:"discovery-archivists-chest"},{id:"discovery-archivists-chest"}],portraitPassage:{version:1,discovered:true,open:false},fieldNotes:{version:1,catalog:true,greenhouses:["greenhouse-2","unknown","greenhouse-2"]}});
assert.equal(records.length,4);assert.equal(records.filter(r=>r.sector==="hall").length,3);assert.equal(records.find(r=>r.id==="greenhouse-2").sector,"garden");assert.equal(records.find(r=>r.id==="local-gallery-passage").type,"Passagem descoberta · fechada");assert.ok(!records.some(r=>r.id==="discovery-guardian-seal"));
assert.equal(buildVerticalAtlasModel(start,"hall",records).counts.discoveries,0);
const ceremony=master({...admitted,questStep:5,registration:0,selectedHouse:null},null);
assert.deepEqual(buildVerticalAtlasModel(ceremony,"court").routes.map(r=>r.to),["ceremony-selection"]);
let academicAccess=emptyAcademicAccess();
for(const e of ACADEMIC_ACCESS_EVENTS){const r=grantAcademicAccess(academicAccess,{...admitted,prepared:true},{sectorId:e.source,actorId:e.actor});assert(r.changed);academicAccess=r.progress;}
const enrolled={...admitted,academicAccess},ready=master(enrolled,wallet,"academic-floor-6");const snapshot=JSON.stringify(ready);
for(const sector of ready.sectors){
 const model=buildVerticalAtlasModel(ready,sector.id,records);
 assert.equal(model.current.id,"academic-floor-6");assert.equal(model.selection.id,sector.id);
 if(sector.status==="locked"){assert.equal(model.routes.length,0);assert.equal(model.selection.discoveries.length,0);}
 else for(const r of model.routes)assert(ready.edges.some(e=>e.from===sector.id&&e.to===r.to&&e.mode===r.mode&&e.allowed===true),JSON.stringify(r));
}
assert.equal(JSON.stringify(ready),snapshot,"atlas must not mutate master");
const hall=buildVerticalAtlasModel(ready,"hall",records);
assert.equal(hall.selection.discoveries.length,3);
assert.equal(hall.routes.find(r=>r.mode==="physical-stair"&&r.to==="academic-floor-2").count,2);
assert(!hall.routes.some(r=>r.to==="academic-library-mezzanine"),"no false direct route from hall");
const floor2=buildVerticalAtlasModel(ready,"academic-floor-2");
assert(floor2.routes.some(r=>r.to==="messenger-tower"&&r.kind==="Porta de orientação"));
const p=academicPlan("academic-floor-6",academicStateFromSave(enrolled,wallet));
const locked=lockedAtlasRects(p.rooms);assert.equal(locked.length,p.rooms.filter(r=>r.locked).length);assert.ok(locked.length>0);
assert.equal(lockedAtlasRects([{locked:true,minX:3,maxX:1,minZ:0,maxZ:5}]).length,0);
const calls=[],noop=()=>{},ctx={save:noop,restore:noop,fillRect:(...v)=>calls.push(v),strokeRect:noop,beginPath:noop,rect:noop,clip:noop,moveTo:noop,lineTo:noop,stroke:noop,closePath:noop,fill:noop};
const area=r=>[r.minX,r.minZ,r.maxX-r.minX,r.maxZ-r.minZ];
assert.equal(paintLockedAtlasVeil(ctx,p.rooms,area),locked.length);assert.deepEqual(calls,locked.map(area));
calls.length=0;assert.equal(paintLockedAtlasVeil(ctx,p.rooms,area,{mini:true}),locked.length);assert.deepEqual(calls,locked.map(area));
paintAtlasDiscoveryPins(ctx,records,"hall",(x,z)=>({x:x+50,y:z+60}),150,150);
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.dataset={};this.events={};this.style={setProperty(){}};this.textContent="";}
 append(...v){this.children.push(...v);}replaceChildren(...v){this.children=v;}setAttribute(k,v){this.attrs[k]=v;}removeAttribute(k){delete this.attrs[k];}
 querySelector(sel){for(const c of this.children){if(c.className===sel.slice(1))return c;const n=c.querySelector(sel);if(n)return n;}return null;}
 addEventListener(k,f){this.events[k]=f;}
}
const doc={createElement:tag=>new Node(tag)},dialog={ownerDocument:doc};let selected=null;
const ui=mountLote8VerticalAtlas(dialog,ready,{records,selectSector:id=>selected=id});
const sectorButtons=[];function visit(n){if(n.dataset?.l8AtlasSector)sectorButtons.push(n);for(const c of n.children)visit(c);}visit(ui.section);
assert.equal(sectorButtons.length,ready.sectors.length);
const corujal=sectorButtons.find(b=>b.dataset.l8AtlasSector==="messenger-tower");corujal.events.click();assert.equal(selected,"messenger-tower");assert.equal(ui.snapshot().selection.id,selected);
syncLote8VerticalAtlas(dialog,"academic-floor-6");assert.equal(ui.snapshot().selection.id,"academic-floor-6");
assert.equal(sectorButtons.find(b=>b.dataset.l8AtlasSector==="academic-floor-6").attrs["aria-current"],"location");
assert.equal(sectorButtons.filter(b=>b.attrs["aria-pressed"]==="true").length,1);
console.log("LOTE8_ATLAS_PASS",JSON.stringify({sectors:ready.sectors.length,floors:8,annexes:11,discoveryPrivacy:true,canonicalRoutes:true,lockedRoomVeil:true,selectOnly:true,sourceUnchanged:true}));
