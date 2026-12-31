import assert from "node:assert/strict";
import {HERBOLOGY_S1_SPEC,HERBOLOGY_S1_DOSSIERS,herbologyExamTeacherAction,herbologyExamPracticeAction,herbologyExamActors} from "./src/year1-herbology-exam.js";
import {narrativeFacts,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {herbologyStory,herbologyAccess,herbologyLab} from "./test-herbology-practice-fixture.mjs";
import {gardenBlocked} from "./src/greenhouse-garden.js";
export const finalHerbologyWallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
export function finalHerbologyStory(lessons){
 const story={...herbologyStory,academicAccess:herbologyAccess,lessonProgress:lessons,actionDay:114,actionBlockIndex:4,actionMinute:0,calendarProgress:{version:1,originDay:2,rests:112,period:4,archivedNight:false},narrativeProgress:emptyNarrativeProgress()};delete story.prepared;
 const facts=narrativeFacts(story,finalHerbologyWallet),actor={kind:"teacher",id:"school-citizen-faculty-lysandra-florent",personId:"faculty-lysandra-florent",label:"Lysandra Florent",roomId:"greenhouse-1",teaching:true,subject:"Herbologia"};
 const teacher=(r,type,x={})=>herbologyExamTeacherAction(r,facts,{confirmed:true,room:"garden",actor,type,...x});
 let r=teacher(undefined,"start").record;assert(r);
 for(const q of HERBOLOGY_S1_SPEC.questions)r=teacher(r,"answer",{question:q.id,answer:q.correct}).record;
 for(const d of HERBOLOGY_S1_DOSSIERS){
  const a=herbologyExamActors(herbologyLab,r,facts);assert.equal(a.length,4);
  const act=(i,extra={})=>herbologyExamPracticeAction(r,facts,{actorId:a[i].id,room:"garden",position:a[i],layout:herbologyLab,isBlocked:gardenBlocked,...extra});
  for(const i of [0,1,2]){const a=act(i);assert(a.ok&&a.changed);r=a.record;}
  const answer=act(3,{type:"submit",dossierId:d.id,answer:d.correct});assert(answer.ok&&answer.changed);r=answer.record;
 }
 const final=teacher(r,"submit");assert.equal(final.grade.total,100);
 story.narrativeProgress.semesterHerbologyExam=final.record;
 return story;
}
