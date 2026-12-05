import { MAX_POINT } from './grading.js';

const isNum = (v) => v !== '' && v != null && Number.isFinite(Number(v));

/** @returns {string|null} an error message, or null if the row is valid. Assumes marks are present. */
export function validateCourse({ credit, full, obtained }) {
  if (!isNum(credit) || Number(credit) <= 0) return 'credit must be greater than 0';
  if (!isNum(full) || Number(full) <= 0) return 'full marks must be greater than 0';
  if (!isNum(obtained) || Number(obtained) < 0) return 'marks must be 0 or more';
  if (Number(obtained) > Number(full)) return `marks (${obtained}) exceed full marks (${full})`;
  return null;
}

export function validateSummary({ tcp, tgp }) {
  if (!isNum(tcp) || Number(tcp) <= 0) return 'TCP must be greater than 0';
  if (!isNum(tgp) || Number(tgp) < 0) return 'TGP must be 0 or more';
  if (Number(tgp) > Number(tcp) * MAX_POINT + 1e-9) return `TGP cannot exceed ${MAX_POINT.toFixed(2)} × TCP`;
  return null;
}

export const isBlank = (v) => v === '' || v == null;
