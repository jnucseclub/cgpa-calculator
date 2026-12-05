import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeForPoint } from '../src/core/grading.js';
import { evaluateCourses, evaluateSummary, combine, average } from '../src/core/calc.js';

test('every official grade point maps to its letter', () => {
  const m = { 4: 'A+', 3.75: 'A', 3.5: 'A−', 3.25: 'B+', 3: 'B', 2.75: 'B−', 2.5: 'C+', 2.25: 'C', 2: 'D', 0: 'F' };
  for (const [p, l] of Object.entries(m)) {
    assert.equal(gradeForPoint(p).letter, l);        // string (from <select>)
    assert.equal(gradeForPoint(Number(p)).letter, l); // number
  }
  assert.equal(gradeForPoint(''), undefined);
  assert.equal(gradeForPoint('3.3'), undefined);
});

test('GPA weights by credit and counts F credits', () => {
  const r = evaluateCourses([
    { id: 1, credit: 3, point: '4' },    // 12
    { id: 2, credit: 1.5, point: '0' },  // F
    { id: 3, credit: 3, point: '' },     // skipped
  ]);
  assert.equal(r.credits, 4.5); assert.equal(r.points, 12); assert.equal(r.failed, 1); assert.equal(r.skipped, 1);
  assert.ok(Math.abs(average(r.points, r.credits) - 12 / 4.5) < 1e-12);
});

test('invalid rows are reported and excluded', () => {
  const r = evaluateCourses([{ id: 1, credit: 0, point: '4' }, { id: 2, credit: 3, point: '3.3' }]);
  assert.equal(r.errors.length, 2); assert.equal(r.credits, 0);
});

test('mixed summary + course-wise CGPA, no double counting', () => {
  const cw = evaluateCourses([{ id: 1, credit: 3, point: '3.5' }]);
  const c = combine([evaluateSummary({ tcp: 20, tgp: 70 }), { credits: cw.credits, points: cw.points, used: true }, evaluateSummary({ tcp: '', tgp: '' })]);
  assert.equal(c.credits, 23); assert.equal(c.points, 80.5); assert.equal(c.count, 2);
});

test('summary validation', () => {
  assert.equal(evaluateSummary({ tcp: 10, tgp: 41 }).errors.length, 1);
  assert.equal(evaluateSummary({ tcp: 0, tgp: 0 }).errors.length, 1);
});
