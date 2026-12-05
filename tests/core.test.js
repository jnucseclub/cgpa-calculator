import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeFor } from '../src/core/grading.js';
import { evaluateCourses, evaluateSummary, combine, average } from '../src/core/calc.js';

test('grade boundaries are exact', () => {
  const cases = [[80,'A+'],[79.99,'A'],[75,'A'],[74.99,'A−'],[70,'A−'],[65,'B+'],[60,'B'],[55,'B−'],[50,'C+'],[45,'C'],[40,'D'],[39.99,'F'],[0,'F']];
  for (const [m, l] of cases) assert.equal(gradeFor(m, 100).letter, l, `${m}`);
  assert.equal(gradeFor(40, 50).letter, 'A+'); // scaled to full marks
  assert.equal(gradeFor(35.7, 51).letter, 'A−'); // 70.0% exactly-ish
});

test('GPA weights by credit and counts F credits', () => {
  const rows = [
    { id: 1, credit: 3, full: 100, obtained: 80 },   // 12
    { id: 2, credit: 1.5, full: 50, obtained: 10 },  // F → 0
    { id: 3, credit: 3, full: 100, obtained: '' },   // skipped
  ];
  const r = evaluateCourses(rows);
  assert.equal(r.credits, 4.5); assert.equal(r.points, 12); assert.equal(r.failed, 1); assert.equal(r.skipped, 1);
  assert.ok(Math.abs(average(r.points, r.credits) - 12 / 4.5) < 1e-12);
});

test('invalid rows are reported and excluded', () => {
  const r = evaluateCourses([{ id: 1, credit: 0, full: 100, obtained: 50 }, { id: 2, credit: 3, full: 100, obtained: 101 }]);
  assert.equal(r.errors.length, 2); assert.equal(r.credits, 0);
});

test('mixed summary + course-wise CGPA, no double counting', () => {
  const sem1 = evaluateSummary({ tcp: 20, tgp: 70 });
  const cw = evaluateCourses([{ id: 1, credit: 3, full: 100, obtained: 90 }]);
  const c = combine([sem1, { credits: cw.credits, points: cw.points, used: cw.credits > 0 }, evaluateSummary({ tcp: '', tgp: '' })]);
  assert.equal(c.credits, 23); assert.equal(c.points, 82); assert.equal(c.count, 2);
});

test('summary validation', () => {
  assert.equal(evaluateSummary({ tcp: 10, tgp: 41 }).errors.length, 1);
  assert.equal(evaluateSummary({ tcp: 0, tgp: 0 }).errors.length, 1);
});
