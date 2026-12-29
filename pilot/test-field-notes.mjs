import assert from "node:assert/strict";
import {fieldNotesAction,fieldNotesCoherent,fieldNotesView,salvageFieldNotes} from "./src/field-notes.js";
const guardian={reported:true},research={night:"observed",runes:["syl"]},facts={registered:true,historyDone:true,architectPage:true,guardianPage:true,herbObservationDone:true};
const cat={type:"catalog",room:"hall",actor:"portrait"},green=actor=>({type:"observe",room:"garden",actor});
assert.equal(fieldNotesAction(undefined,guardian,research,{...facts,architectPage:false},{...cat,choice:"sources"}).handled,false);
assert.equal(fieldNotesAction(undefined,guardian,research,facts,{...cat,room:"court",choice:"sources"}).handled,false);
let result=fieldNotesAction(undefined,guardian,research,facts,{...cat,choice:"certainty"});assert(result.handled&&!result.changed&&result.choices.length===3);
result=fieldNotesAction(undefined,guardian,research,facts,{...cat,choice:"sources"});assert(result.completed&&result.changed);let record=result.record;assert(fieldNotesCoherent(record,guardian,research,facts));assert(!fieldNotesAction(record,guardian,research,facts,{...cat,choice:"sources"}).changed);
assert(!fieldNotesAction(record,guardian,{night:null,runes:["syl"]},facts,green("greenhouse-1")).changed);
assert(!fieldNotesAction(record,guardian,research,{...facts,herbObservationDone:false},green("greenhouse-1")).changed);
assert(!fieldNotesAction(record,guardian,research,facts,green("greenhouse-4")).changed);
for(const id of ["greenhouse-3","greenhouse-1","greenhouse-2"]){result=fieldNotesAction(record,guardian,research,facts,green(id));assert(result.changed);record=result.record;assert(fieldNotesCoherent(record,guardian,research,facts));assert(!fieldNotesAction(record,guardian,research,facts,green(id)).changed);}
assert(result.completed);const v=fieldNotesView(record);assert(v.catalogDone&&v.gardenRouteDone&&v.notes.length===4);
assert(!fieldNotesCoherent({...record,greenhouses:[...record.greenhouses,record.greenhouses[0]]},guardian,research,facts));
assert(!fieldNotesCoherent(record,guardian,research,{...facts,historyDone:false}));
assert.deepEqual(salvageFieldNotes(record,guardian,research,{...facts,architectPage:false}),{...record,catalog:false});
assert.deepEqual(salvageFieldNotes(record,guardian,{night:null,runes:[]},facts),{...record,greenhouses:[]});
assert.deepEqual(salvageFieldNotes({...record,greenhouses:["greenhouse-1","unknown","greenhouse-1"]},guardian,research,facts),{...record,greenhouses:["greenhouse-1"]});
console.log("OPTIONAL_FIELD_NOTES_REAL_ACTION_GATE_RETRY_DUPLICATE_AND_RECOVERY_PASS");
