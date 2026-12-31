// A single physical bench cannot belong to two assessment attempts. The
// unfinished attempt always wins; a selected semester is respected only
// when no attempt is in progress. No state or permission is granted here.
export function chooseSemesterExam(first,second,s1,s2,selected){
 const active=first?.submitted===false?1:second?.submitted===false?2:0;
 const semester=active||((selected===1||selected===2&&s2.available)?selected:s2.available?2:1);
 return {active,semester,view:semester===2?s2:s1,canChoose:!active&&s2.available};
}
