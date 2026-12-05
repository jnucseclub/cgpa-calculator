import { esc, fmt } from '../utils/format.js';
import { GRADES } from '../core/grading.js';
import { newRow } from '../utils/rows.js';

// Inputs use a 16px font on mobile so iOS Safari does not zoom in on focus.
export const inputClass =
  'h-10 rounded-lg border border-slate-300 bg-white text-base text-slate-900 placeholder:text-slate-400 ' +
  'focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm';
export const textButton =
  'inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors';
export const card = 'rounded-2xl border border-slate-200 bg-white';

export const icons = {
  plus: '<svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 4a1 1 0 0 1 1 1v4h4a1 1 0 1 1 0 2h-4v4a1 1 0 1 1-2 0v-4H5a1 1 0 1 1 0-2h4V5a1 1 0 0 1 1-1Z"/></svg>',
  pencil: '<svg class="size-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M13.6 2.9a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8l-9 9-3.8 1 1-3.8 9-9Z"/></svg>',
  trash: '<svg class="size-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8 2a1 1 0 0 0-1 1v1H4a1 1 0 0 0 0 2h.2l.8 10.1A2 2 0 0 0 7 18h6a2 2 0 0 0 2-1.9L15.8 6h.2a1 1 0 1 0 0-2h-3V3a1 1 0 0 0-1-1H8Zm1 6a1 1 0 0 1 1 1v5a1 1 0 1 1-2 0V9a1 1 0 0 1 1-1Zm3 0a1 1 0 0 1 1 1v5a1 1 0 1 1-2 0V9a1 1 0 0 1 1-1Z" clip-rule="evenodd"/></svg>',
  chevron: '<svg class="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M5.2 12.8a1 1 0 0 1 0-1.4l4.1-4.1a1 1 0 0 1 1.4 0l4.1 4.1a1 1 0 0 1-1.4 1.4L10 9.4l-3.4 3.4a1 1 0 0 1-1.4 0Z" clip-rule="evenodd"/></svg>',
  left: '<svg class="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M12.8 4.8a1 1 0 0 1 0 1.4L9 10l3.8 3.8a1 1 0 0 1-1.4 1.4l-4.5-4.5a1 1 0 0 1 0-1.4l4.5-4.5a1 1 0 0 1 1.4 0Z" clip-rule="evenodd"/></svg>',
  right: '<svg class="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7.2 15.2a1 1 0 0 1 0-1.4L11 10 7.2 6.2a1 1 0 0 1 1.4-1.4l4.5 4.5a1 1 0 0 1 0 1.4l-4.5 4.5a1 1 0 0 1-1.4 0Z" clip-rule="evenodd"/></svg>',
};

/** ok | fail | error (grade chosen but row invalid) | empty (no grade yet). */
export function rowState(row, ev) {
  const res = ev.results.get(row.id);
  if (res) return res.grade.point === 0 ? 'fail' : 'ok';
  return row.point === '' ? 'empty' : 'error';
}

const rowLabel = (r) => `
  <span class="flex items-center gap-1 text-xs font-semibold text-slate-500">${esc(r.code) || 'No code'}
    <span class="text-slate-300">${icons.pencil}</span></span>
  <span class="line-clamp-2 text-sm leading-snug text-slate-800">${esc(r.title) || '<span class="text-slate-400">Untitled course</span>'}</span>`;

const COLS = 'grid grid-cols-[minmax(0,1fr)_3.5rem_6.5rem] items-center gap-2';

/** Compact editable course list: one line per course; code/title editor opens on tap. */
export function courseList(rows, ev) {
  if (!rows.length) return '<p class="px-3 py-6 text-center text-sm text-slate-400">No courses yet.</p>';
  return `
    <div class="${COLS} border-b border-slate-100 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400">
      <span>Course</span><span class="text-center">Credit</span><span>Grade</span>
    </div>
    <ul class="divide-y divide-slate-100">${rows.map((r) => `
      <li class="group px-3 py-1.5" data-row="${r.id}" data-state="${rowState(r, ev)}">
        <div class="${COLS}">
          <button type="button" class="min-w-0 py-0.5 text-left" data-action="edit-row" aria-expanded="${!!r.editing}" data-label>${rowLabel(r)}</button>
          <input class="${inputClass} w-full px-1 text-center tabular-nums group-data-[state=error]:border-red-500 group-data-[state=error]:ring-2 group-data-[state=error]:ring-red-500/15"
            inputmode="decimal" aria-label="Credit" value="${esc(r.credit)}" data-field="credit">
          <select class="${inputClass} w-full px-1.5 tabular-nums group-data-[state=empty]:text-slate-400 group-data-[state=fail]:border-red-300 group-data-[state=fail]:text-red-600 group-data-[state=ok]:border-indigo-300"
            aria-label="Grade" data-field="point">
            <option value="">Grade</option>
            ${GRADES.map((g) => `<option value="${g.point}" ${String(g.point) === r.point ? 'selected' : ''}>${esc(g.letter)} · ${fmt(g.point)}</option>`).join('')}
          </select>
        </div>
        ${r.editing ? `
        <div class="mt-2 flex gap-2">
          <input class="${inputClass} w-24 shrink-0 px-2.5" placeholder="Code" aria-label="Course code" value="${esc(r.code)}" data-field="code">
          <input class="${inputClass} min-w-0 flex-1 px-2.5" placeholder="Course title" aria-label="Course title" value="${esc(r.title)}" data-field="title">
          <button type="button" class="grid size-10 shrink-0 place-items-center rounded-lg text-red-600 hover:bg-red-50 active:bg-red-100"
            aria-label="Remove course" title="Remove course" data-action="remove-row">${icons.trash}</button>
        </div>` : ''}
      </li>`).join('')}
    </ul>`;
}

export const courseActions = () => `
  <div class="flex items-center justify-between border-t border-slate-100 px-1.5 py-1.5">
    <button type="button" class="${textButton} text-indigo-700 hover:bg-indigo-50 active:bg-indigo-100" data-action="add">${icons.plus} Add course</button>
    <button type="button" class="${textButton} text-slate-500 hover:bg-slate-100 active:bg-slate-200" data-action="reset">Reset</button>
  </div>`;

/** Apply an input event to its row. Returns the row, or null if the event was not a course field. */
export function applyRowInput(target, rows) {
  const li = target.closest('[data-row]');
  const field = target.dataset.field;
  if (!li || !field) return null;
  const row = rows.find((r) => r.id === Number(li.dataset.row));
  row[field] = target.value.trim();
  if (field === 'code' || field === 'title') li.querySelector('[data-label]').innerHTML = rowLabel(row);
  return row;
}

/** Refresh row state attributes (grade colour, invalid credit) without re-rendering inputs. */
export function paintRows(container, rows, ev) {
  rows.forEach((r) => {
    const li = container.querySelector(`[data-row="${r.id}"]`);
    if (li) li.dataset.state = rowState(r, ev);
  });
}

/**
 * Handle add / reset / edit / remove clicks on a course list.
 * Returns { rows, focus } with the new rows array and an optional row id to focus, or null.
 */
export function applyRowAction(action, target, rows, defaults) {
  const id = Number(target.closest('[data-row]')?.dataset.row);
  switch (action) {
    case 'add': { const r = newRow({ editing: true }); return { rows: [...rows, r], focus: r.id }; }
    case 'reset': return { rows: defaults() };
    case 'remove-row': return { rows: rows.filter((r) => r.id !== id) };
    case 'edit-row': {
      const r = rows.find((x) => x.id === id);
      r.editing = !r.editing;
      return { rows, focus: r.editing ? id : null };
    }
    default: return null;
  }
}

export function focusRow(container, id) {
  if (id == null) return;
  container.querySelector(`[data-row="${id}"] [data-field="title"]`)?.focus();
}
