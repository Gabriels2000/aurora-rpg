import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root = path.dirname(new URL(import.meta.url).pathname);
const read = (name) => JSON.parse(fs.readFileSync(path.join(root, "data", name), "utf8"));
const curriculum = read("curriculum.json");
const schoolEvents = read("school-events-year1.json");
const story = read("story.json");
const faculty = read("faculty.json");
const serviceStaff = read("service-staff.json");
const houses = read("houses.json");
const schedule = read("schedule.json");
const world = read("world.json");
const systems = read("systems.json");
const dialogue = read("dialogue.json");
const glossary = read("year1/glossary.json");
const lessons = read("year1/lessons.json");
const exams = read("year1/exams.json");
const npcSchema = read("npcs.schema.json");
const runtimeSource = fs.readFileSync(path.join(root, "src", "main.js"), "utf8");
const htmlSource = fs.readFileSync(path.join(root, "index.html"), "utf8");
const canonMarkdown = fs.readFileSync(path.join(root, "../docs/academia-aurora-canon.md"), "utf8");
const castleCanonMarkdown = fs.readFileSync(path.join(root, "../docs/CASTELO_VIVO_EXPANSIVEL.md"), "utf8");

const validateSpecialSpaces = (spaces) => {
  for (const item of spaces) {
    if (/(?:canteiros?|jardinagem|cultivo|plantio|colheita|irrigação|sementes)/i.test(item) && !/cenográfico|cenográfica|decorativo|decorativa|inerte|sem cultivo|sem plantio|sem jardinagem/i.test(item)) {
      throw new Error("specialSpaces cannot contain active canteiros without an explicit inert scenic boundary");
    }
  }
};
const validateHerbariumMentions = (values) => {
  const mentions = values.filter(value => /herb[aá]rio/i.test(value));
  for (const mention of mentions) {
    if (!/consulta|estudo|estudados|cataloga[cç][aã]o|acadêmic/i.test(mention)) throw new Error("herbarium must be strictly academic consultation/study/cataloging");
    if (!/(?:sem (?:atividades práticas de )?(?:plantio|cultivo|colheita|jardinagem)|nunca oferecem atividades práticas de (?:plantio|cultivo|colheita)|nunca (?:plantio|cultivo|colheita|jardinagem)|não oferece (?:plantio|cultivo|colheita|jardinagem))/i.test(mention)) throw new Error("herbarium must explicitly forbid planting, cultivation, harvest and gardening gameplay");
    if (/cultivo jogável|plantio jogável|colheita jogável|jardinagem jogável/i.test(mention)) throw new Error("herbarium cannot include gardening mechanics");
  }
};


const collectIds = (value) => {
  const ids = [];
  const walk = (node) => {
    if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === "object") {
      if (typeof node.id === "string") ids.push(node.id);
      Object.values(node).forEach(walk);
    }
  };
  walk(value);
  return ids;
};
for (const [label, data] of [["story", story], ["world", world], ["curriculum", curriculum]]) {
  const ids = collectIds(data);
  assert.equal(new Set(ids).size, ids.length, label + " IDs must be unique within its canonical file");
}


assert.doesNotMatch(runtimeSource + htmlSource, /\b(?:AudioContext|webkitAudioContext)\b|new\s+Audio\s*\(|<audio\b/i, "all direct runtime/HTML audio APIs remain forbidden; contextual ambience has one isolated module");
assert.doesNotMatch(htmlSource, /<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["']https?:\/\//i, "runtime scripts and styles must be local; no external CDN");
assert.equal(curriculum.schoolYears, 8, "curriculum must contain 8 school years");
assert.equal(curriculum.coreSubjects.length, 6, "exactly six continuous core subjects");
assert.ok(curriculum.coreSubjects.some(s=>s.id==="defesa_mistica"&&s.name==="Defesa Contra as Artes Místicas"&&s.teacher==="Theron Voss"&&s.continuous));
assert.ok(curriculum.coreSubjects.every(s => s.progression.length === 8), "each core subject must progress across 8 years");
assert.equal(curriculum.yearlyElectives.length, 32, "four annual electives across eight years");
assert.ok(![...curriculum.yearlyElectives,...curriculum.additionalElectives].some(e=>/culinária|xadrez|jardinagem|pesca|fotografia/i.test(e.name)), "prohibited activities cannot return as electives");
assert.equal(curriculum.yearlyElectives.filter(e => e.year === 1).length, 4, "first year must offer four electives");
assert.equal(curriculum.additionalElectives.length, 21, "twenty existing catalog electives plus authorized Escala Mística capstone");
const electiveIds = [...curriculum.yearlyElectives, ...curriculum.additionalElectives].map(e => e.id);
assert.equal(new Set(electiveIds).size, electiveIds.length, "elective IDs must be unique");
assert.equal(curriculum.additionalElectives.find(e=>e.id==="escala_mistica")?.eligibleYear,8);
assert.equal(curriculum.advancedStudies.year8ElectiveSelection.slots,4);
assert.equal(curriculum.additionalElectives.find(e=>e.id==="escala_mistica")?.plannedAssessments,1);
assert.equal(curriculum.additionalElectives.find(e=>e.id==="escala_mistica")?.assessmentPlan.teacherPhases.length,4);
assert.ok(curriculum.coreSubjects.every(s=>s.progression.filter(r=>r.year>=5).every(r=>r.advancedModule&&r.requiresEarlierCompetencies)));
assert.equal(curriculum.musicArcanaAudio, false, "Arcane Music must remain silent");
assert.deepEqual(Object.values(curriculum.assessment.weights).reduce((a,b)=>a+b,0), 100, "assessment weights must total 100");

assert.equal(houses.houses.length, 3, "exactly three houses");
assert.equal(new Set(houses.houses.map(h=>h.id)).size, 3, "house IDs must be unique");
assert.ok(houses.houses.every(h=>h.residenceLevels.length===3), "each residence must have three levels");

assert.equal(schedule.academicYear.weeks, 32, "academic year must contain 32 weeks");
assert.equal(schedule.academicYear.semesters.length, 2, "two semesters");
assert.equal(schedule.calendar.length, 32, "calendar must enumerate all 32 weeks");
assert.equal(schedule.specialEvents.length, 10, "all ten canonical special events must be preserved");
assert.ok(schedule.specialEvents.every(e => schedule.calendar.some(w => w.event === e.name)), "all ten canonical events remain on the calendar");
assert.ok(schedule.specialEvents.every(e=>e.canonical === true && e.planned === true && e.playable === false && e.implementationStatus === "PLANNED"), "canonical calendar events must not be mislabeled as playable");
assert.equal(schedule.eventImplementation.implementationStatus, "PARTIALLY_IMPLEMENTED");
assert.equal(schedule.eventImplementation.canonicalSpecialEventCount, 10);
assert.equal(schedule.eventImplementation.implementedYear1EventCount, 2);
assert.equal(schedule.eventImplementation.plannedSpecialEventCount, 10);
assert.deepEqual(schoolEvents.events.map(e=>e.id), ["year1_arrival_ceremony", "year1_first_light"]);
assert.equal(new Set(schoolEvents.events.map(e=>e.id)).size, schoolEvents.events.length, "year-one narrative event IDs must be unique");
assert.ok(schoolEvents.events.every(e => e.implementationStatus === "IMPLEMENTED"), "only the two defined year-one narrative events are implemented");
assert.ok(schedule.year1RuntimeEvents.every(e => schoolEvents.events.some(s => s.id === e.id)), "every implemented year-one event must exist in school-events-year1.json");
assert.ok(schedule.specialEvents.every(e => e.playable === false && e.implementationStatus === "PLANNED"), "none of the ten calendar events may be playable or implemented");
assert.deepEqual(schedule.eventImplementation.implementedEventIds, schoolEvents.events.map(e=>e.id));
assert.deepEqual(systems.events.list, schedule.specialEvents.map(e=>e.name), "systems and schedule must preserve the same ten canonical event names");
assert.equal(world.schoolSystems.events.canonicalSpecialEventCount, 10);
assert.equal(story.schoolSystemsCanon.events.canonicalSpecialEventCount, 10);
assert.equal(systems.events.canonicalSpecialEventCount, 10);
assert.equal(world.schoolSystems.events.unimplementedSpecialEventCount, 10);
assert.equal(story.schoolSystemsCanon.events.unimplementedSpecialEventCount, 10);
assert.equal(systems.events.unimplementedSpecialEventCount, 10);
assert.equal(world.schoolSystems.events.implementationStatus, "PARTIALLY_IMPLEMENTED");
assert.equal(story.schoolSystemsCanon.events.implementationStatus, "PARTIALLY_IMPLEMENTED");
assert.equal(systems.events.implementationStatus, "PARTIALLY_IMPLEMENTED");
assert.equal(world.schoolSystems.events.implementedYear1EventCount, 2);
assert.equal(story.schoolSystemsCanon.events.implementedYear1EventCount, 2);
assert.equal(systems.events.implementedYear1EventCount, 2);
assert.equal(systems.events.playable, false);
assert.ok(schedule.specialEvents.every(e => e.playable === false && e.implementationStatus === "PLANNED"));
assert.deepEqual(schedule.year1RuntimeEvents.map(e=>e.id), schoolEvents.events.map(e=>e.id));
assert.ok(schedule.year1RuntimeEvents.every(e=>e.canonical && e.planned && e.implementationStatus === "IMPLEMENTED"));
assert.ok(schoolEvents.events.every(e=>e.canonical && e.planned && e.implementationStatus === "IMPLEMENTED"));
assert.ok([...schedule.specialEvents, ...schedule.year1RuntimeEvents].filter(e => e.implementationStatus === "IMPLEMENTED" || e.playable === true).every(e => schoolEvents.events.some(s => s.id === e.id)), "every implemented or playable event must exist in school-events-year1.json");
assert.equal(schedule.schoolWeek.teachingDays, 5, "five teaching days");
assert.equal(schedule.schoolWeek.freeDays, 2, "two free days");
assert.equal(schedule.operatingHours.start, "07:00");
assert.equal(schedule.operatingHours.end, "22:00");
assert.equal(schedule.timeModel, "action_blocks_only");
assert.equal(schedule.pausedTimeAdvances, false);

assert.equal(world.floors.length, 8, "eight main floors");
assert.equal(world.eventsPlayable, false, "generic event flag cannot claim all events are playable");
assert.equal(world.eventsPlayableStatus, "PARTIALLY_IMPLEMENTED");
validateSpecialSpaces(world.specialSpaces);
assert.ok(!world.specialSpaces.some(item => /canteiros?/i.test(item)), "specialSpaces must not imply garden beds in the First Light Chamber");
validateHerbariumMentions([
  ...JSON.stringify(world).split(/[{}",]+/),
  ...JSON.stringify(story).split(/[{}",]+/),
  ...JSON.stringify(systems).split(/[{}",]+/),
  ...canonMarkdown.split(/\r?\n/)
]); 
assert.throws(()=>validateSpecialSpaces(["Câmara com canteiros"]), /specialSpaces/);
assert.throws(()=>validateSpecialSpaces(["Câmara com cultivo e plantio"]), /specialSpaces/);
assert.throws(()=>validateHerbariumMentions(["herbário"]), /strictly academic/);
assert.throws(()=>validateHerbariumMentions(["herbário para estudo e consulta com cultivo e plantio"]), /explicitly forbid/);
assert.throws(()=>validateHerbariumMentions(["herbário acadêmico de consulta e estudo; sem atividades práticas de plantio, cultivo ou colheita, mas com plantio jogável"]), /cannot include gardening mechanics/);
assert.doesNotThrow(()=>validateHerbariumMentions(["herbário: recurso acadêmico de consulta e catalogação; sem atividades práticas de plantio, cultivo ou colheita"]));
assert.deepEqual(world.canonicalScopeExclusions.prohibited, ["skins","pesca","culinária","xadrez","fotografia/modo foto","jardinagem","decoração","colecionáveis pesados","uniformes extras","outros pets","pets sem função"]);
assert.equal(world.canonicalScopeExclusions.singlePet.id, "coelho_temporus");
assert.equal(world.canonicalScopeExclusions.singlePet.functions.length, 6);
assert.equal(world.canonicalScopeExclusions.singlePet.name, "Coelho Temporus");
assert.equal(world.canonicalScopeExclusions.singlePet.appearance, "coelho branco");
assert.equal(world.canonicalScopeExclusions.singlePet.asset.modelPresent, true);
assert.equal(world.canonicalScopeExclusions.singlePet.asset.modelStatus, "IMPLEMENTADO");
assert.deepEqual(world.canonicalScopeExclusions.singlePet.implementedFunctions,["farejar personagens próximos por fenda visual"]);
assert.equal(world.schoolSystems.houseCup.status, "NÃO IMPLEMENTADO");
assert.deepEqual(world.schoolSystems.moralityDiscipline.levels.map(x=>x.name), ["Leve","Moderada","Grave","Muito grave"]);
assert.deepEqual(world.schoolSystems.relationships.dimensions, ["amizade","rivalidade","confiança"]);
assert.equal(world.schoolSystems.uniform.oneStandardSchoolUniform, true);
assert.equal(world.schoolSystems.potionNotebook.recipesOnlyForPotions, true);
assert.equal(world.schoolSystems.newGamePlus.keepsCumulativeSpellbook, true);
assert.ok(!world.clubs.some(x=>/xadrez|jardinagem/i.test(x)));
assert.ok(!world.personalLife.some(x=>/uniformes.*esportivo|cerimonial/i.test(x)));
assert.ok(!world.firstLightChamber.features.some(x=>/canteiros|jardinagem|refúgio de.*criaturas|personalização/i.test(x)));
assert.equal(world.floors[0].name, "Térreo e recepção", "ground floor reception label retained");
assert.equal(world.academicAreas.length, 41, "41 canonical academic areas");
assert.equal(world.castleExpansion.areaProgression.length, 41, "all 41 areas must have progressive unlock plans");
assert.equal(new Set(world.castleExpansion.areaProgression.map(a => a.name)).size, 41, "area progression names must be unique");
assert.ok(world.castleExpansion.areaProgression.every(a => a.unlock.calendarAlone === false && a.unlock.visibleWhileLocked && a.firstOpeningCutscene.silent && a.firstOpeningCutscene.skippable), "every area must have a gated, visible, silent and skippable first-opening plan");
assert.equal(world.castleExpansion.cutsceneTemplate.silent, true, "castle opening ceremonies must remain silent");
assert.equal(world.castleExpansion.rules.oneAreaPerVerticalSlice, true, "only one area per vertical slice");
assert.equal(world.castleExpansion.rules.budgetBRL, 0, "castle expansion budget must remain zero");
assert.equal(world.population.students, 192);
assert.equal(world.population.staff, 37);
assert.equal(world.population.total, 229);
assert.equal(faculty.staffCount, 37);
assert.equal(faculty.studentCount, 192);
assert.equal(faculty.totalPopulation, 229);
// Historical population fields are preserved; current team is additive and
// separately reconciled, not 40 professors or a silent overwrite of 37.
assert.equal(serviceStaff.staff.length,4);
assert.equal(new Set(serviceStaff.staff.map(p=>p.id)).size,4);
assert.equal(new Set(serviceStaff.staff.map(p=>p.name)).size,4);
assert.equal(serviceStaff.historicalStaffSlots,faculty.staffCount);
assert.equal(serviceStaff.historicalNamedFacultyLeadershipMonitors,36);
assert.equal(serviceStaff.currentNamedTeamCount,36+serviceStaff.staff.length);
assert.equal(serviceStaff.currentTotalPopulation,faculty.studentCount+serviceStaff.currentNamedTeamCount);
assert.equal(faculty.currentNamedTeamCount,serviceStaff.currentNamedTeamCount);
assert.equal(faculty.currentTotalPopulation,serviceStaff.currentTotalPopulation);
assert.equal(world.population.currentNamedStaff,serviceStaff.currentNamedTeamCount);
assert.equal(world.population.serviceStaff,serviceStaff.staff.length);
assert.equal(world.population.currentTotal,serviceStaff.currentTotalPopulation);

assert.equal(faculty.electiveTeachers.filter(t=>t.year===1).length, 4, "all four first-year elective teachers");
assert.equal(faculty.elowen.officialRole, "Monitora veterana da Casa Aurora e assistente de Celestine Arvand");


assert.equal(story.annualArcs.length, 8, "eight annual story arcs");
assert.equal(story.petCanon.ref, "coelho_temporus");
assert.equal(story.petCanon.modelPresent, true);
assert.equal(story.petCanon.modelStatus, "IMPLEMENTADO");
assert.deepEqual(story.petCanon.implementedFunctions,["farejar personagens próximos por fenda visual"]);
assert.deepEqual(systems.pets.implementedFunctions,story.petCanon.implementedFunctions);
assert.match(world.canonicalScopeExclusions.singlePet.status,/PARCIALMENTE IMPLEMENTADO/);
assert.match(story.petCanon.status,/PARCIALMENTE IMPLEMENTADO/);
assert.ok(fs.existsSync(path.join(root,"src","temporus-follower.js")));
assert.ok(fs.existsSync(path.join(root,"src","temporus-quest.js")));
assert.equal(story.petCanon.name, "Coelho Temporus");
assert.equal(story.petCanon.appearance, "coelho branco");
assert.equal(story.petCanon.onlyPet, true);
assert.equal(story.petCanon.functions.length, 6);
assert.ok(!JSON.stringify(story.firstLightChamber).match(/Lumifelis|Corujalume|Coelho-de-Cristal|canteiros próprios|refúgio seguro/i));
assert.equal(story.firstLightChamber.customization, undefined);
assert.equal(story.schoolSystemsCanon.newGamePlus.spellbookCumulative, true);
assert.deepEqual(story.excludedFeatures, world.canonicalScopeExclusions.prohibited);
assert.equal(story.schoolSystemsCanon.events.status, "PARCIALMENTE IMPLEMENTADO — Cerimônia de ingresso e Primeira Luz jogáveis; demais eventos NÃO IMPLEMENTADOS");
assert.equal(world.schoolSystems.events.status, "PARCIALMENTE IMPLEMENTADO — dois eventos jogáveis do 1º ano; o terceiro evento e demais arcos NÃO IMPLEMENTADOS");
assert.equal(world.canonicalScopeExclusions.singlePet.asset.singleLightweightModelRequired, true);
assert.equal(schoolEvents.events.length, 2);
assert.ok(schoolEvents.events.every(event => event.implementationStatus === "IMPLEMENTED" && event.canonical === true && event.planned === true), "only executable year-one events may be implemented");
assert.deepEqual(world.schoolSystems.events.implementedEventIds, schoolEvents.events.map(e=>e.id));
assert.deepEqual(story.schoolSystemsCanon.events.implementedEventIds, schoolEvents.events.map(e=>e.id));
assert.deepEqual(systems.events.implementedEventIds, schoolEvents.events.map(e=>e.id));
assert.deepEqual(schoolEvents.events.map(event=>event.id), ["year1_arrival_ceremony","year1_first_light"]);
assert.ok(schoolEvents.events.every(event=>event.year===1 && event.objectives.length===4 && event.completionTitle));
assert.equal(schoolEvents.rules.noAudio, true);
assert.equal(schoolEvents.rules.oneTimeRewards, true);
assert.ok(runtimeSource.includes("schoolEventEngine = createSchoolEventEngine"));
assert.ok(runtimeSource.includes("function renderSchoolEventPanel()"));
assert.ok(runtimeSource.includes("function completeSchoolEventObjective(eventId, objectiveId)"));
assert.ok(runtimeSource.includes('fetch("/data/school-events-year1.json")'));
assert.ok(runtimeSource.includes('id="schoolEventPanel"'));
assert.ok(runtimeSource.includes('completeSchoolEventObjective("year1_arrival_ceremony", "arrive_at_portal")'));
assert.match(runtimeSource,/completeSchoolEventObjective\("year1_first_light",\s*"learn_lumen"\)/);
assert.ok(htmlSource.includes("#schoolEventPanel") && htmlSource.includes(".school-event-card"));
assert.equal(story.castleExpansion.annualProgression.length, 8, "castle expansion must define all eight annual unlock arcs");
assert.equal(story.castleExpansion.firstOpeningCeremony.silent, true, "story opening ceremony must remain silent");
assert.equal(story.castleExpansion.firstOpeningCeremony.skippable, true, "story opening ceremony must be skippable");
assert.equal(story.castleExpansion.productionFence.all41AreasAtOnceForbidden, true, "bulk modeling all areas is forbidden");
assert.equal(story.ghosts.length, 4, "four story ghosts");
assert.equal(world.ghostResidents.length, 4, "four world ghosts");
assert.equal(story.firstLightChamber.areas.length, 5, "First Light Chamber areas retained");
assert.equal(story.annualArcs.map(a=>a.seal).join(","), "1,2,3,4,5,6,7,8", "eight annual seals");
assert.equal(story.specializationTracks.length, 5, "five story specialization tracks");
assert.equal(curriculum.specializationTracks.length, 5, "five curriculum specialization tracks");
assert.equal(world.restrictedArchive.floor, 6, "restricted archive on library floor six");
assert.equal(world.floors.find(f=>f.floor===6).restrictedSection.archiveId, "broken_seals_archive");
assert.equal(story.restrictedMagic.spells.length, 5, "five restricted spells");
assert.equal(curriculum.restrictedMagicModule.spells.length, 5, "five curriculum restricted spells");
assert.equal(new Set(story.restrictedMagic.spells.map(s=>s.id)).size, 5, "unique restricted spell IDs");
assert.ok(story.restrictedMagic.spells.every(s=>s.defense && s.defense.id && s.defense.name && s.defense.purpose), "five dedicated defenses");
assert.equal(new Set(story.restrictedMagic.spells.map(s=>s.defense.id)).size, 5, "unique defense IDs");
assert.equal(story.restrictedMagic.playerChoice.options.length, 3, "three explicit choices per tome");
assert.equal(story.restrictedMagic.playerChoice.playerMustChoosePerSpell, true);
assert.equal(story.primaryAntagonist.name, "Severin Duskhollow");
assert.equal(story.primaryAntagonist.yearlyClues.length, 8, "eight-year antagonist clue arc");
assert.equal(story.supremeTemporalMagic.name, "Temporus");
assert.equal(story.supremeTemporalMagic.teacher, "Aldren Valemont");
assert.equal(story.supremeTemporalMagic.playerLearns, false);
assert.ok(story.supremeTemporalMagic.teachingRule.includes("apenas para evitar mortes iminentes"));
assert.equal(curriculum.supremeTemporalMagic.teacher, "Aldren Valemont");


assert.deepEqual(world.floors.map(f => f.floor).sort((a,b)=>a-b), [1,2,3,4,5,6,7,8], "floor numbers must be exactly 1–8");
assert.match(canonMarkdown, /Versão:\*\* 1\.2\.0/);
assert.match(canonMarkdown, /inventário canônico contém \*\*41 áreas acadêmicas\*\*/);
const canonSectionNumbers = canonMarkdown.split(/\r?\n/).flatMap((line) => {
  if (!line.startsWith("## ")) return [];
  const heading = line.slice(3);
  const dot = heading.indexOf(".");
  if (dot < 1) return [];
  const number = Number(heading.slice(0, dot));
  return Number.isInteger(number) ? [number] : [];
});
assert.deepEqual(canonSectionNumbers, Array.from({length:22}, (_,i)=>i+1), "Markdown sections must be numbered 1–22 without duplicates");
assert.equal(story.restrictedMagic.playerChoice.playerChoiceIsFree, true, "per-tome choice must be free");
assert.equal(story.restrictedMagic.playerChoice.canCompleteGameWithoutLearningAnyRestrictedSpell, true, "game can be completed without restricted spells");
assert.equal(curriculum.restrictedMagicModule.playerChoice.canCompleteGameWithoutLearningAnyRestrictedSpell, true);
assert.deepEqual(story.restrictedMagic.spells.map(s=>s.name), ["Umbra Mentis","Frango Nexus","Haurio Lux","Vinculum Vocis","Scindo Mora"]);
assert.deepEqual(curriculum.restrictedMagicModule.spells.map(s=>s.name), story.restrictedMagic.spells.map(s=>s.name));
assert.deepEqual(curriculum.restrictedMagicModule.spells.map(s=>s.defense.id), story.restrictedMagic.spells.map(s=>s.defense.id));
assert.deepEqual(world.restrictedArchive.linkedSpellIds, story.restrictedMagic.spells.map(s=>s.id));
assert.equal(world.floors.find(f=>f.floor===6).restrictedSection.archiveId, "broken_seals_archive");
assert.equal(world.floors.find(f=>f.floor===6).restrictedSection.guardianTrace.ghostId, "ghost_archive");
assert.equal(story.primaryAntagonist.name, "Severin Duskhollow");
assert.equal(story.primaryAntagonist.yearlyClues.length, 8);
assert.equal(story.primaryAntagonist.yearlyClues[0].named, false, "Severin must not be exposed in Year 1");
assert.equal(story.supremeTemporalMagic.teacher, "Aldren Valemont");
assert.equal(story.supremeTemporalMagic.teacherRole, "diretor");
assert.equal(story.supremeTemporalMagic.recipient, "NPC");
assert.equal(story.supremeTemporalMagic.exclusiveTeacher, true);
assert.equal(story.supremeTemporalMagic.onlyAtCriticalMoment, true);
assert.equal(story.supremeTemporalMagic.onlyToPreventDeaths, true);
assert.equal(story.supremeTemporalMagic.playerLearns, false);
assert.ok(story.supremeTemporalMagic.cost.length >= 2 && story.supremeTemporalMagic.limits.length >= 2, "Temporus must have explicit cost and limits");

assert.equal(lessons.year, 1);
assert.equal(exams.semesterExams.length, 20, "ten first-year subjects need two separate semester exams");
assert.ok(exams.semesterExams.every(e=>e.scopeLessonIds.length===14 && e.unseenContentExcluded), "exams must only cover lessons taught in their semester");
assert.ok(exams.semesterExams.every(e=>e.scopeLessonIds.every(id=>lessons.lessons.some(l=>l.id===id))), "every exam scope must reference an existing lesson");
assert.equal(lessons.lessons.length, 280, "first year must enumerate 280 planned curricular lessons");
assert.equal(lessons.coreSubjectLessonCount, 168);
assert.equal(lessons.electiveLessonCount, 112);
assert.equal(lessons.lessons.filter(l=>l.subjectId==="defesa_mistica").length,28);
assert.equal(exams.semesterExams.filter(e=>e.subjectId==="defesa_mistica").length,2);
assert.equal(new Set(lessons.lessons.map(l=>l.id)).size, 280, "lesson IDs must be unique");
assert.ok(lessons.lessons.every(l=>l.activity.steps.length===8), "every lesson must include the eight pedagogical stages");
assert.ok(lessons.lessons.every(l=>l.assessmentRule.includes("Não avaliar conteúdo")), "no lesson may assess untaught content");
assert.equal(lessons.lessons.filter(l=>l.subjectId==="musica_arcana").length, 28, "Arcane Music has 28 lessons");
assert.equal(systems.actionBlockTime, true);
assert.equal(systems.pausedTimeAdvances, false);
assert.equal(dialogue.audio, false);
assert.equal(glossary.spells.length, 11);
assert.equal(glossary.spells.filter(s=>!s.discipline||s.discipline==="Magia").length,10,"ten Magia spells distinct from planned Defense");
assert.equal(new Set(glossary.spells.map(s=>s.name)).size,11);
assert.equal(glossary.spells.find(s=>s.name==="Dissipatio Minor")?.status,"PLANNED_NOT_IMPLEMENTED");
assert.equal(glossary.spells.find(s=>s.name==="Dissipatio Minor")?.lessonRef,"y1_defesa_mistica_10");
assert.equal(glossary.spells.find(s=>s.name==="Refectio Minor")?.lessonRef,"y1_magia_15");
assert.equal(glossary.spells.find(s=>s.name==="Refectio Minor")?.status,"SUPERVISED_RUNTIME");
assert.equal(glossary.potions.length, 7);
assert.equal(glossary.constellations.length, 3);
assert.equal(glossary.creatures.length, 5);
assert.equal(glossary.runes.length, 10);
assert.equal(npcSchema.requiredFieldGroups, 12);
assert.equal(glossary.spells.find(spell => spell.name === "Lumen")?.internalClip, "CastLume", "canonical Lumen must map to the internal CastLume clip");
assert.ok(!runtimeSource.includes("AudioContext") && !runtimeSource.includes("webkitAudioContext") && !runtimeSource.includes("new Audio("), "audio APIs outside the reviewed ambient module are forbidden");
assert.ok(runtimeSource.includes('fetch("/data/schedule.json")'), "runtime schedule must load from canonical JSON");
assert.ok(runtimeSource.includes("new ParticleSystem") && runtimeSource.includes("autumn-golden-leaves") && runtimeSource.includes("warm-fireflies"), "autumn particles must use local ParticleSystem instances");
assert.ok(runtimeSource.includes("if (!pauseMovement) advanceScheduleBlock()"), "action-block time must remain frozen while paused");
assert.ok(!/Aprenda Lume(?!n)|Use Lume(?!n)|Feitiço aprendido: LUME(?!N)/.test(runtimeSource), "player-facing spell name must be Lumen");

assert.match(castleCanonMarkdown, /Versão:\*\* 1\.2\.0/);
assert.equal(castleCanonMarkdown.split(/\r?\n/).filter(line => /^## \d+\./.test(line)).length, 22, "castle expansion document must contain 22 numbered sections");
assert.equal(world.castleExpansion.supplementalModules.length, 26, "26 complementary castle modules");
assert.equal(world.castleExpansion.functionalItemCatalog.length, 26, "26 functional castle items");
assert.equal(new Set(world.castleExpansion.supplementalModules.map(x=>x.id)).size, 26, "supplemental module IDs must be unique");
assert.equal(new Set(world.castleExpansion.functionalItemCatalog.map(x=>x.id)).size, 26, "functional item IDs must be unique");
const castleItemIds = new Set(world.castleExpansion.functionalItemCatalog.map(x=>x.id));
assert.ok(world.castleExpansion.supplementalModules.every(x=>x.status==="PLANNED" && x.itemRefs.every(id=>castleItemIds.has(id))), "every planned module must reference existing canonical items");
assert.equal(world.castleExpansion.residentialWingPlans.length, 3, "three residential wing plans");
assert.ok(world.castleExpansion.residentialWingPlans.every(x=>x.levels===3 && x.status==="PLANNED"), "each house residence has three planned levels");
assert.equal(world.castleExpansion.towerExpansion.length, 3, "North, South and Clock towers");
assert.ok(world.specialSpaces.some(x=>x.startsWith("Torre do Relógio")), "clock tower must exist in special-space canon");
assert.deepEqual(story.castleExpansion.supplementalModules, world.castleExpansion.supplementalModules, "story and world supplemental modules must match");
assert.deepEqual(story.castleExpansion.functionalItemCatalog, world.castleExpansion.functionalItemCatalog, "story and world functional item catalogs must match");
assert.deepEqual(story.castleExpansion.residentialWingPlans, world.castleExpansion.residentialWingPlans, "story and world residential plans must match");
assert.deepEqual(story.castleExpansion.towerExpansion, world.castleExpansion.towerExpansion, "story and world tower plans must match");


console.log("AURORA_CANON_VALIDATION_PASS", JSON.stringify({
  files: 11, coreSubjects: curriculum.coreSubjects.length,
  yearlyElectives: curriculum.yearlyElectives.length,
  extraElectives: curriculum.additionalElectives.length,
  year1Lessons: lessons.lessons.length, floors: world.floors.length,
  academicAreas: world.academicAreas.length, students: world.population.students,
  staff: world.population.staff, totalPopulation: world.population.total, serviceStaff:serviceStaff.staff.length, currentNamedTeam:serviceStaff.currentNamedTeamCount, currentTotalPopulation:serviceStaff.currentTotalPopulation
}));
