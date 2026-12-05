import { MAX_POINT, gradeForPoint } from './grading.js';

const isNum = (v) => v !== '' && v != null && Number.isFinite(Number(v));

/** @returns {string|null} an error message, or null if valid. Assumes a grade point is present. */
export function validateCourse({ credit, point }) {
  if (!isNum(credit) || Number(credit) <= 0) return 'credit must be greater than 0';
  if (!gradeForPoint(point)) return `${point} is not a valid grade point`;
  return null;
}

export function validateSummary({ tcp, tgp }) {
  if (!isNum(tcp) || Number(tcp) <= 0) return 'TCP must be greater than 0';
  if (!isNum(tgp) || Number(tgp) < 0) return 'TGP must be 0 or more';
  if (Number(tgp) > Number(tcp) * MAX_POINT + 1e-9) return `TGP cannot exceed ${MAX_POINT.toFixed(2)} × TCP`;
  return null;
}

export const isBlank = (v) => v === '' || v == null;
