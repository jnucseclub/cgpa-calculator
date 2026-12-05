import { esc, fmt } from '../utils/format.js';
import { GRADES } from '../core/grading.js';

const input = 'w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';
const btn = 'rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition';

export const buttonClass = btn;

export function gradeBadge(res) {
  if (!res) return '<span class="text-slate-300">—</span>';
  const fail = res.grade.point === 0;
  return `<span class="${fail ? 'text-red-600' : 'text-emerald-700'} font-bold">${esc(res.grade.letter)}</span>
    <span class="text-xs text-slate-500">${fmt(res.grade.point)}</span>`;
}

/** Editable course list. `scope` identifies which row array an event belongs to. */
export function courseList(rows, evaluation, scope) {
  if (!rows.length) return '<p class="py-4 text-center text-sm text-slate-400">No courses. Add one below.</p>';
  return `<div class="space-y-2">${rows.map((r) => `
    <div class="rounded-xl border border-slate-200 bg-slate-50 p-2.5" data-scope="${scope}" data-row="${r.id}">
      <div class="mb-2 flex gap-2">
        <input class="${input} !w-24 shrink-0" placeholder="Code" aria-label="Course code" value="${esc(r.code)}" data-field="code">
        <input class="${input}" placeholder="Course title" aria-label="Course title" value="${esc(r.title)}" data-field="title">
        <button class="px-2 text-slate-400 hover:text-red-500" title="Remove course" aria-label="Remove course" data-action="remove-row">✕</button>
      </div>
      <div class="grid grid-cols-3 items-end gap-2">
        <label class="text-xs text-slate-500">Credit<input class="${input} mt-0.5" inputmode="decimal" value="${esc(r.credit)}" data-field="credit"></label>
        <label class="text-xs text-slate-500">Grade point
          <select class="${input} mt-0.5" data-field="point" aria-label="Grade point">
            <option value="">—</option>
            ${GRADES.map((g) => `<option value="${g.point}" ${String(g.point) === r.point ? 'selected' : ''}>${fmt(g.point)} (${esc(g.letter)})</option>`).join('')}
          </select></label>
        <div class="pb-1.5 text-center text-sm" data-badge>${gradeBadge(evaluation.results.get(r.id))}</div>
      </div>
    </div>`).join('')}</div>`;
}

export function resultCard({ title, value, details = [], errors = [] }) {
  return `<div class="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white shadow-lg">
    <div class="text-sm text-indigo-100">${esc(title)}</div>
    <div class="text-5xl font-bold tracking-tight">${value}</div>
    <div class="mt-1 text-sm text-indigo-100">${details.map(esc).join(' · ')}</div>
    ${errors.length ? `<ul class="mt-3 list-disc rounded-lg bg-white/15 p-2 pl-6 text-sm">${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
  </div>`;
}

export const field = (label, attrs, value) =>
  `<label class="text-xs text-slate-500">${label}<input class="${input} mt-0.5" inputmode="decimal" value="${esc(value)}" ${attrs}></label>`;
