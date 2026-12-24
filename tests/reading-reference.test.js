import test from 'node:test';
import assert from 'node:assert/strict';
import {readingCourseReferences,readingCourseReference,oralReferenceMarkup} from '../src/reading-reference.js';
import {globalReadingMarkup} from '../src/global-reading-view.js';
import {globalReadingSamples} from '../src/global-reading.js';

test('six editorial bands have separate research results and no invented percentile',()=>{
  assert.deepEqual(readingCourseReferences.map(row=>[row.grade,row.central,row.range]),[
    [1,[45,55],[35,65]],[2,[75,85],[60,100]],[3,[90,105],[80,125]],
    [4,[110,125],[100,145]],[5,[130,140],[120,165]],[6,[145,155],[130,175]]
  ]);
  assert.equal(readingCourseReference(0),undefined);
  assert.equal(readingCourseReference('1'),undefined);
  assert.equal(readingCourseReference(6).studyMean,124.38);
  const markup=oralReferenceMarkup();
  assert.match(markup,/franjas no son percentiles validados/);
  assert.match(markup,/1.º a 6.º de Primaria/);
  assert.match(markup,/Metaanálisis: lectura en voz alta/);
  assert.match(markup,/95–154/);
  assert.match(markup,/947 escolares/);
  assert.equal((markup.match(/<meter /g)??[]).length,3);
});

test('course band is an optional visual guide that does not change totals or appear with incompatible units',()=>{
  const now=new Date('2026-03-20T12:00:00Z');
  const profile={events:[{type:'reading.timed',at:+now,mode:'practice',ms:30_000,words:10,letters:40}]};
  const samples=globalReadingSamples(profile);
  const plain=globalReadingMarkup(samples,{now,metric:'wpm'});
  const selected=globalReadingMarkup(samples,{now,metric:'wpm',referenceGrade:1});
  assert.doesNotMatch(plain,/data-reference-grade="1"/);
  assert.match(selected,/data-reference-grade="1"/);
  assert.match(selected,/35–65 pal\/min/);
  for(const html of [plain,selected]){
    assert.match(html,/data-reading-today>10<\/dd>/);
    assert.match(html,/data-reading-today-pace>20 pal\/min<\/dd>/);
  }
  assert.doesNotMatch(globalReadingMarkup(samples,{now,metric:'letters',referenceGrade:1}),/data-reference-grade=/);
});
