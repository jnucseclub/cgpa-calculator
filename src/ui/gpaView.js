import { evaluateCourses, average } from '../core/calc.js';
import { curriculum } from '../data/loader.js';
import { rowsFromSemester } from '../utils/rows.js';
import { fmt, esc } from '../utils/format.js';
import { courseList, courseActions, applyRowInput, applyRowAction, paintRows, focusRow, card, icons } from './components.js';
import { publish } from './resultBar.js';

const rowsBySem = new Map(); // semester id → rows (kept when switching semesters)
let selected = 0;
const defaults = () => rowsFromSemester(curriculum.semesters[selected]);
const rows = () => {
  if (!rowsBySem.has(selected)) rowsBySem.set(selected, defaults());
  return rowsBySem.get(selected);
};

const navButton = 'grid size-10 shrink-0 place-items-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 active:bg-slate-100 disabled:opacity-40';

export function mountGpa(root) {
  const last = curriculum.semesters.length - 1;
  root.innerHTML = `
    <div class="mb-3 flex gap-2">
      <button type="button" class="${navButton}" data-step="-1" aria-label="Previous semester">${icons.left}</button>
      <select id="gpa-sem" aria-label="Semester"
        class="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 text-base font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm">
        ${curriculum.semesters.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}
      </select>
      <button type="button" class="${navButton}" data-step="1" aria-label="Next semester">${icons.right}</button>
    </div>
    <div class="${card}"><div id="gpa-list"></div>${courseActions()}</div>`;

  const list = root.querySelector('#gpa-list');
  const select = root.querySelector('#gpa-sem');

  const renderResult = () => {
    const rs = rows();
    const ev = evaluateCourses(rs);
    const gpa = average(ev.points, ev.credits);
    const graded = rs.length - ev.skipped;
    publish('gpa', {
      label: 'Semester GPA',
      value: fmt(gpa),
      summary: gpa == null ? 'Choose a grade for each course' : `${fmt(ev.credits, 1)} credits · ${graded}/${rs.length} graded`,
      details: [
        curriculum.semesters[selected].name,
        `Credits counted: ${fmt(ev.credits)}`,
        `Grade points: ${fmt(ev.points)}`,
        ...(ev.failed ? [`${ev.failed} course(s) failed`] : []),
        ...(ev.skipped ? [`${ev.skipped} course(s) without a grade are not counted`] : []),
      ],
      errors: ev.errors,
    });
    return ev;
  };
  const renderAll = (focus) => {
    select.value = selected;
    root.querySelector('[data-step="-1"]').disabled = selected === 0;
    root.querySelector('[data-step="1"]').disabled = selected === last;
    list.innerHTML = courseList(rows(), evaluateCourses(rows()));
    renderResult();
    focusRow(list, focus);
  };

  select.addEventListener('change', () => { selected = Number(select.value); renderAll(); });
  root.addEventListener('input', (e) => {
    if (!applyRowInput(e.target, rows())) return;
    paintRows(list, rows(), renderResult());
  });
  root.addEventListener('click', (e) => {
    const step = e.target.closest('[data-step]');
    if (step) {
      selected = Math.min(last, Math.max(0, selected + Number(step.dataset.step)));
      return renderAll();
    }
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const res = applyRowAction(btn.dataset.action, btn, rows(), defaults);
    if (!res) return;
    rowsBySem.set(selected, res.rows);
    renderAll(res.focus);
  });
  renderAll();
}
