// Year 2 registration and read-only calendar. No room/lesson/story grant.
// Calendar proofs derive from the existing validated action-block engine.
import curriculum from '../data/curriculum.json' with {type:'json'};
import schedule from '../data/schedule.json' with {type:'json'};
import faculty from '../data/faculty.json' with {type:'json'};
import {calendarProgressValid} from './lote8-calendar.js';
import {year1DepartureDone} from './year1-departure.js';
import {year2OpeningView} from './year2-greenhouse-opening.js';
import {MAINTENANCE_ISSUER} from './maintenance-license.js';

const F=Object.freeze,YEARS=2,FIRST_ACADEMIC_DAY=2,DAYS_PER_WEEK=schedule.schoolWeek.days.length;
export const YEAR2_ACADEMIC_WEEKS=schedule.academicYear.weeks;
export const YEAR2_EARLIEST_DAY=FIRST_ACADEMIC_DAY+YEAR2_ACADEMIC_WEEKS*DAYS_PER_WEEK;
export const YEAR2_ACADEMIC_ANCHOR=F({id:MAINTENANCE_ISSUER.actor,room:MAINTENANCE_ISSUER.room,location:'coordenacao_academica',x:MAINTENANCE_ISSUER.x,z:MAINTENANCE_ISSUER.z,radius:MAINTENANCE_ISSUER.radius});
export const YEAR2_ACADEMIC_CONFIRM='confirm-year2-academic-entry';
const allowedBlocks=schedule.schoolWeek.dailyBlocks.map((b,i)=>/^\dª aula$/.test(b.activity)?i:null).filter(i=>i!==null);
const routineLast=schedule.schoolWeek.dailyBlocks.findIndex(b=>b.activity==='Vida nas comunais');
const keys=['version','year','actor','room','confirmedDay','confirmedBlock','calendarOriginDay','confirmedRests','startDay'];
const exact=(x,fields)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
const natural=(n,min=0)=>Number.isSafeInteger(n)&&n>=min;
const startAfter=day=>Math.max(day+1,YEAR2_EARLIEST_DAY);

if(curriculum.schoolYears<YEARS||YEAR2_ACADEMIC_WEEKS!==curriculum.semesters*curriculum.weeksPerSemester||schedule.academicYear.semesters.length!==curriculum.semesters||DAYS_PER_WEEK!==schedule.schoolWeek.teachingDays+schedule.schoolWeek.freeDays||allowedBlocks.length!==3)throw Error('Divergência nas fontes canônicas do calendário acadêmico');
for(const semester of schedule.academicYear.semesters)if(semester.weeks!==curriculum.weeksPerSemester||semester.regularWeeks!==curriculum.teachingWeeksPerSemester||semester.assessmentWeeks!==curriculum.assessmentWeeksPerSemester||semester.closingWeeks!==curriculum.closingWeeksPerSemester)throw Error('Divergência de fase semestral nas fontes canônicas');

// The caller must merge this into narrativeFacts(story,wallet), never persist
// or accept a caller-supplied boolean as if it were a valid calendar record.
export function year2CalendarFacts(story,wallet){
 const c=story?.calendarProgress;
 if(!c||!calendarProgressValid(c,story,wallet))return {year2CalendarEvidence:null};
 return {year2CalendarEvidence:F({originDay:c.originDay,rests:c.rests,period:c.period,archivedNight:c.archivedNight})};
}
function evidence(f){
 const c=f?.year2CalendarEvidence;
 return exact(c,['originDay','rests','period','archivedNight'])&&natural(c.originDay,FIRST_ACADEMIC_DAY)&&natural(c.rests)&&natural(c.period)&&c.period<=routineLast&&c.archivedNight===true&&natural(f.actionDay,FIRST_ACADEMIC_DAY)&&c.originDay+c.rests===f.actionDay&&c.period===f.actionBlockIndex?c:null;
}
export function year2AcademicEntryEligible(progress,facts){
 return !!progress&&facts?.registered===true&&!!evidence(facts)&&year1DepartureDone(progress,facts)&&year2OpeningView(progress,facts).done;
}
export function validYear2AcademicEntry(record){
 if(record===undefined)return true;
 return exact(record,keys)&&record.version===1&&record.year===YEARS&&record.actor===YEAR2_ACADEMIC_ANCHOR.id&&record.room===YEAR2_ACADEMIC_ANCHOR.room&&natural(record.confirmedDay,FIRST_ACADEMIC_DAY)&&natural(record.confirmedBlock)&&record.confirmedBlock<=routineLast&&natural(record.calendarOriginDay,FIRST_ACADEMIC_DAY)&&natural(record.confirmedRests)&&record.calendarOriginDay+record.confirmedRests===record.confirmedDay&&Number.isSafeInteger(record.startDay)&&record.startDay===startAfter(record.confirmedDay);
}
export function year2AcademicEntryCoherent(record,progress,facts){
 if(!validYear2AcademicEntry(record))return false;
 if(record===undefined)return true;
 const c=evidence(facts);
 return year2AcademicEntryEligible(progress,facts)&&record.confirmedDay>=progress.year1Departure.records.at(-1).day&&record.confirmedDay>=progress.year2Opening.events.at(-1).day&&record.confirmedDay<=facts.actionDay&&c.originDay===record.calendarOriginDay&&c.rests>=record.confirmedRests&&(facts.actionDay!==record.confirmedDay||c.period>=record.confirmedBlock);
}
export function cloneYear2AcademicEntry(record,progress,facts){
 return record&&year2AcademicEntryCoherent(record,progress,facts)?{...record}:undefined;
}
function atCoordination(a){
 const anchor=YEAR2_ACADEMIC_ANCHOR,p=a?.position,target=a?.actor;
 if(a?.room!==anchor.room||a.location!==anchor.location||target?.id!==anchor.id||![target.x,target.z,p?.x,p?.z,p?.y??0].every(Number.isFinite)||Math.hypot(target.x-anchor.x,target.z-anchor.z)>.03||Math.abs(p.y??0)>.20||Math.hypot(p.x-anchor.x,p.z-anchor.z)>anchor.radius+.025||typeof a.isBlocked!=='function')return false;
 try{const n=Math.max(1,Math.ceil(Math.hypot(p.x-anchor.x,p.z-anchor.z)/.12));for(let i=0;i<=n;i++)if(a.isBlocked(p.x+(anchor.x-p.x)*i/n,p.z+(anchor.z-p.z)*i/n))return false;return true;}catch{return false;}
}
export function year2AcademicEntryAction(progress,facts,action){
 const record=progress?.year2AcademicEntry,no={handled:false,changed:false,record};
 if(!atCoordination(action))return no;
 if(!year2AcademicEntryEligible(progress,facts)||!year2AcademicEntryCoherent(record,progress,facts))return {...no,handled:true,message:'O ingresso exige a conclusão válida do Ano 1, o relato de O Sinal das Estufas e um calendário interno válido.'};
 if(record)return {...no,handled:true,message:'O ingresso acadêmico já está registrado. Use o descanso autorizado; não há nova autorização de setores.'};
 if(action.type==='interact')return {...no,handled:true,offer:YEAR2_ACADEMIC_CONFIRM,message:'Coordenação • Confira o ingresso acadêmico no segundo ano. O calendário começa na primeira manhã autorizada após a confirmação, sem reiniciar sua história.'};
 if(action.type!=='confirm'||action.choice!==YEAR2_ACADEMIC_CONFIRM||action.confirmed!==true||action.expectedDay!==facts.actionDay||action.expectedBlock!==facts.actionBlockIndex)return {...no,handled:true,message:'A confirmação está desatualizada. Confira o ingresso novamente na Coordenação.'};
 const c=evidence(facts),next={version:1,year:YEARS,actor:YEAR2_ACADEMIC_ANCHOR.id,room:YEAR2_ACADEMIC_ANCHOR.room,confirmedDay:facts.actionDay,confirmedBlock:facts.actionBlockIndex,calendarOriginDay:c.originDay,confirmedRests:c.rests,startDay:startAfter(facts.actionDay)};
 if(!year2AcademicEntryCoherent(next,progress,facts))return no;
 return {handled:true,changed:true,record:next,message:'Ingresso registrado. A manhã autorizada de início é o dia '+next.startDay+' do calendário interno. Nenhuma aula, área ou selo foi liberado.'};
}

const core=curriculum.coreSubjects.map(s=>({source:s,category:'Obrigatória',focus:s.progression.find(x=>x.year===YEARS)?.focus??null}));
const elective=curriculum.yearlyElectives.filter(s=>s.year===YEARS&&s.offered===true).map((s,i)=>({source:s,category:'Eletiva',slot:i+1,focus:null}));
if(elective.length!==curriculum.electivesPerYear)throw Error('Quantidade de eletivas do segundo ano diverge do currículo');
export const YEAR2_ACADEMIC_SUBJECTS=F([...core,...elective].map(({source,category,slot,focus})=>{
 const candidates=(category==='Obrigatória'?faculty.coreTeachers:faculty.electiveTeachers.filter(t=>t.year===YEARS)).filter(t=>t.subject===source.name).map(t=>t.teacher);
 const unique=[...new Set(candidates)],resolved=unique.length===1&&unique[0]===source.teacher;
 return F({id:source.id,name:source.name,category,...(slot?{slot}:{}),focus,teacher:resolved?source.teacher:null,teacherStatus:resolved?'confirmed':'blocked',curriculumTeacher:source.teacher,facultyTeachers:F(unique),teacherIssue:resolved?null:!unique.length?'faculty-missing':'source-conflict',playable:false,implementationStatus:'PLANNED'});
}));
export const YEAR2_ACADEMIC_CONFLICTS=F(YEAR2_ACADEMIC_SUBJECTS.filter(o=>o.teacherStatus==='blocked'));
export const YEAR2_ACADEMIC_GRID=F(schedule.schoolWeek.days.map((day,weekday)=>{
 const raw=schedule.schoolWeek.weeklyGrid.find(r=>r.day===day);
 const lessons=(raw?.lessons??[]).map((name,i)=>{
  const slot=/^Eletiva ([1-9]\d*)$/.exec(name),subject=slot?YEAR2_ACADEMIC_SUBJECTS.find(x=>x.slot===Number(slot[1])):YEAR2_ACADEMIC_SUBJECTS.find(x=>x.name===name);
  if(!subject||allowedBlocks[i]===undefined)throw Error('Disciplina sem correspondência na grade canônica: '+name);
  return F({block:allowedBlocks[i],...subject});
 });
 return F({day,weekday,teaching:weekday<schedule.schoolWeek.teachingDays,lessons:F(lessons)});
}));
const plannedEvent=entry=>entry.event?F({title:entry.event,implementationStatus:'PLANNED',playable:false}):null;
export function year2AcademicCalendar(progress,facts){
 const record=progress?.year2AcademicEntry,eligible=year2AcademicEntryEligible(progress,facts),coherent=year2AcademicEntryCoherent(record,progress,facts);
 if(!record||!coherent)return {status:eligible?'awaiting-confirmation':'locked',active:false,eligible,invalid:!!record&&!coherent,actionDay:facts?.actionDay??null,year:1,week:null,semester:null,subjects:[]};
 const common={eligible,actionDay:facts.actionDay,startDay:record.startDay,subjects:YEAR2_ACADEMIC_SUBJECTS,teacherConflicts:YEAR2_ACADEMIC_CONFLICTS};
 if(facts.actionDay<record.startDay)return {...common,status:'awaiting-morning',active:false,year:1,week:null,semester:null,daysRemaining:record.startDay-facts.actionDay};
 const elapsed=facts.actionDay-record.startDay,week=Math.floor(elapsed/DAYS_PER_WEEK)+1;
 if(week>YEAR2_ACADEMIC_WEEKS)return {...common,status:'calendar-ended',active:false,year:YEARS,week:YEAR2_ACADEMIC_WEEKS,semester:curriculum.semesters,dayInYear:YEAR2_ACADEMIC_WEEKS*DAYS_PER_WEEK};
 const entry=schedule.calendar.find(x=>x.week===week);if(!entry)throw Error('Semana ausente no calendário canônico');
 const weekday=(facts.actionDay-1)%DAYS_PER_WEEK,day=YEAR2_ACADEMIC_GRID[weekday],block=facts.actionBlockIndex,dailyBlock=schedule.schoolWeek.dailyBlocks[block],slot=day.lessons.find(l=>l.block===block)??null;
 return {...common,status:'active',active:true,year:YEARS,dayInYear:elapsed+1,week,semester:entry.semester,weekInSemester:week-(entry.semester-1)*curriculum.weeksPerSemester,phase:entry.phase,weekday,weekdayName:day.day,teachingDay:day.teaching&&entry.phase==='regular',weekdayInstructionDay:day.teaching,block,activity:dailyBlock.activity,start:dailyBlock.start,end:dailyBlock.end,subject:slot?.name??null,scheduledSubject:slot,agenda:day.lessons,optionalStudy:F({...schedule.schoolWeek.optionalStudyPeriod}),event:plannedEvent(entry),yearArc:F({...schedule.yearArcs.find(x=>x.year===YEARS)}),permissionGrant:false};
}
