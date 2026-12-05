// Official grading scale — single source of truth.
export const GRADES = Object.freeze([
  { min: 80, letter: 'A+', point: 4.0,  label: 'Outstanding' },
  { min: 75, letter: 'A',  point: 3.75, label: 'Excellent' },
  { min: 70, letter: 'A−', point: 3.5,  label: 'Very Good' },
  { min: 65, letter: 'B+', point: 3.25, label: 'Good' },
  { min: 60, letter: 'B',  point: 3.0,  label: 'Satisfactory' },
  { min: 55, letter: 'B−', point: 2.75, label: 'Below Satisfactory' },
  { min: 50, letter: 'C+', point: 2.5,  label: 'Average' },
  { min: 45, letter: 'C',  point: 2.25, label: 'Below Average' },
  { min: 40, letter: 'D',  point: 2.0,  label: 'Pass' },
  { min: 0,  letter: 'F',  point: 0.0,  label: 'Fail' },
]);

export const MAX_POINT = GRADES[0].point;

/** Grade entry for an exact grade point (e.g. "3.25" or 4), or undefined if not on the official scale. */
export function gradeForPoint(point) {
  if (point === '' || point == null) return undefined;
  return GRADES.find((g) => g.point === Number(point));
}
