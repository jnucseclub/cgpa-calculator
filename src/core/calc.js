import { gradeForPoint } from './grading.js';
import { validateCourse, validateSummary, isBlank } from './validation.js';

/**
 * Evaluate course rows: { code, title, credit, point }.
 * Rows with no grade point selected are skipped (not counted); invalid rows are reported, not counted.
 */
export function evaluateCourses(rows) {
  const out = { results: new Map(), errors: [], skipped: 0, credits: 0, points: 0, failed: 0 };
  rows.forEach((row, i) => {
    if (isBlank(row.point)) { out.skipped++; return; }
    const label = row.code || row.title || `Course ${i + 1}`;
    const err = validateCourse(row);
    if (err) { out.errors.push(`${label}: ${err}`); return; }
    const credit = Number(row.credit);
    const grade = gradeForPoint(row.point);
    const points = credit * grade.point;
    out.results.set(row.id, { grade, points });
    out.credits += credit;
    out.points += points;
    if (grade.point === 0) out.failed++;
  });
  return out;
}

/** Totals {credits, points, errors, used} for a summary entry. Empty entry → unused, no error. */
export function evaluateSummary({ tcp, tgp }) {
  if (isBlank(tcp) && isBlank(tgp)) return { credits: 0, points: 0, errors: [], used: false };
  const err = validateSummary({ tcp, tgp });
  if (err) return { credits: 0, points: 0, errors: [err], used: false };
  return { credits: Number(tcp), points: Number(tgp), errors: [], used: true };
}

/** GPA/CGPA = total points / total credits (null when no credits). */
export const average = (points, credits) => (credits > 0 ? points / credits : null);

/** Combine per-semester totals. Each semester contributes once, via exactly one method. */
export function combine(semesterTotals) {
  const used = semesterTotals.filter((t) => t.used);
  const credits = used.reduce((s, t) => s + t.credits, 0);
  const points = used.reduce((s, t) => s + t.points, 0);
  return { credits, points, count: used.length, cgpa: average(points, credits) };
}
