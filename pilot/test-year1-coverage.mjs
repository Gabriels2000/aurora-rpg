import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {YEAR1_SCOPE,year1Coverage} from './src/year1-coverage.js';
import {LESSONS} from './src/lesson-engine.js';
import {trailFixture} from './trail-fixture.mjs';
const data=JSON.parse(readFileSync(new URL('./data/year1/lessons.json',import.meta.url))),exams=JSON.parse(readFileSync(new URL('./data/year1/exams.json',import.meta.url))).semesterExams;
const ids=YEAR1_SCOPE.flatMap(s=>s.semesters.flat());assert.equal(ids.length,280);assert.deepEqual(new Set(ids),new Set(data.lessons.map(l=>l.id)));for(const s of YEAR1_SCOPE)for(const [i,scope] of s.semesters.entries())assert.deepEqual(scope,exams.find(e=>e.subjectId===s.id&&e.semester===i+1).scopeLessonIds);
const fresh=year1Coverage(undefined);assert.equal(fresh.total,280);assert.equal(fresh.authored,LESSONS.length);assert.equal(fresh.completed,0);assert.equal(fresh.rows.find(s=>s.id==='transfiguracao').semesters[0].exam,'implemented');assert.equal(fresh.semesterExams,20);assert.equal(fresh.implementedSemesterExams,20);assert.equal(fresh.rows.filter(s=>s.category==='Obrigatória').length,6);
const f=trailFixture(),actual=year1Coverage(f.story.lessonProgress);assert.equal(actual.rows.find(s=>s.id==='magia').semesters[0].scopeReady,true);assert.equal(actual.rows.find(s=>s.id==='magia').semesters[0].exam,'implemented');assert.equal(actual.rows.find(s=>s.id==='magia').completed,15);assert.equal(actual.implementedSemesterExams,20);assert.equal(year1Coverage(f.story.lessonProgress,{total:90}).rows[0].semesters[0].exam,'graded');assert.equal(year1Coverage(undefined,{total:90}).rows[0].semesters[0].exam,'implemented');console.log('YEAR1_CATALOG_280_20_EXAMS_READ_ONLY_COVERAGE_NOT_COMPLETION_PASS',fresh.authored,actual.completed);
