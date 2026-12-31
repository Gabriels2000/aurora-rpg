// One in-progress assessment per discipline; explicit tabs remain usable
// after submission, even if the second semester is available.
export function selectExamSemester(first,second,s1,s2,selected){
 const active=first?.submitted===false?1:second?.submitted===false?2:0;
 const semester=active||((selected===1||(selected===2&&s2.available))?selected:(s2.available?2:1));
 return {active,semester,isSecond:semester===2,view:semester===2?s2:s1};
}
export const simultaneousExamAttempts=(first,second)=>first?.submitted===false&&second?.submitted===false;
