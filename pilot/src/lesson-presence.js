// Unfinished lessons are active only during verified attendance. This is a
// session guard, not an additional save record or authority for world practice.
import {scheduledTeachingSite} from "./school-population.js";
export function verifiedLessonSite(lesson,{actor,sector,clock,authorized,ready}={}){
  if(!lesson||ready!==true)return null;
  const site=scheduledTeachingSite(actor,sector,clock,authorized===true);
  return site&&site.teacher===lesson.teacher&&site.subject===lesson.discipline?site:null;
}
export function lessonAttendanceMode(lesson,record,attendance){
  if(record?.completed===true)return "review";
  if(!lesson||attendance?.lessonId!==lesson.id||attendance.teacherName!==lesson.teacher||typeof attendance.verify!=="function")return "notebook";
  try{return attendance.verify(lesson)===true?"present":"notebook";}catch{return "notebook";}
}
