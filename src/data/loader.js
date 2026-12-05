// Curriculum is imported at build time: bundled by Vite, so there is no runtime fetch,
// and it behaves identically in dev and production. Edit data/curriculum.json to update it.
import raw from '../../data/curriculum.json';

/**
 * Normalize the curriculum into a flat, validated shape.
 * Tolerates missing optional fields; skips malformed courses instead of crashing.
 * @returns {{program:string, semesters:{id:number,name:string,courses:object[]}[], warnings:string[]}}
 */
export function normalizeCurriculum(data) {
  const warnings = [];
  const semesters = [];
  for (const year of data?.years ?? []) {
    for (const sem of year.semesters ?? []) {
      const courses = [];
      for (const c of sem.courses ?? []) {
        const credit = Number(c.credit), full = Number(c.marks);
        if (!(credit > 0) || !(full > 0)) {
          warnings.push(`Skipped invalid course ${c.course_code ?? '?'} in ${year.year} ${sem.semester}`);
          continue;
        }
        courses.push({ code: c.course_code ?? '', title: c.course_title ?? '', credit, full });
      }
      semesters.push({ id: semesters.length, name: `${year.year} – ${sem.semester}`, courses });
    }
  }
  if (!semesters.length) warnings.push('No semesters found in curriculum data.');
  return { program: [data?.program, data?.university].filter(Boolean).join(' · '), semesters, warnings };
}

export const curriculum = normalizeCurriculum(raw);
