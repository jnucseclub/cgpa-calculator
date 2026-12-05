import { evaluateCourses, average } from '../core/calc.js';
import { curriculum } from '../data/loader.js';
import { rowsFromSemester, newRow } from '../utils/rows.js';
import { fmt, esc } from '../utils/format.js';
import { courseList, resultCard, buttonClass, gradeBadge } from './components.js';

const rowsBySem = new Map(); // semester id → rows (kept when switching semesters)
let selected = 0;
const rows = () => {
  if (!rowsBySem.has(selected)) rowsBySem.set(selected, rowsFromSemester(curriculum.semesters[selected]));
  return rowsBySem.get(selected);
};

export function mountGpa(root) {
  root.innerHTML = `
    <div class="rounded-2xl bg-white p-3 shadow-sm sm:p-4">
      <label class="mb-1 block text-sm font-medium text-slate-700" for="gpa-sem">Semester</label>
      <select id="gpa-sem" class="mb-3 w-full rounded-lg border border-slate-300 bg-white p-2 text-sm">
        ${curriculum.semesters.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}
      </select>
      <div id="gpa-list"></div>
      <div class="mt-3 flex gap-2">
        <button class="${buttonClass}" data-action="add">+ Add course</button>
        <button class="${buttonClass}" data-action="reset">Reset to default</button>
      </div>
    </div>
    <div id="gpa-result" class="mt-4"></div>`;

  const list = root.querySelector('#gpa-list');
  const result = root.querySelector('#gpa-result');

  const renderResult = () => {
    const ev = evaluateCourses(rows());
    const gpa = average(ev.points, ev.credits);
    result.innerHTML = resultCard({
      title: 'Semester GPA',
      value: fmt(gpa),
      details: gpa == null
        ? ['Select grade points to calculate']
        : [`Credits ${fmt(ev.credits)}`, `Grade points ${fmt(ev.points)}`,
           ...(ev.failed ? [`${ev.failed} failed`] : []),
           ...(ev.skipped ? [`${ev.skipped} without a grade point ignored`] : [])],
      errors: ev.errors,
    });
    return ev;
  };
  const renderAll = () => { list.innerHTML = courseList(rows(), evaluateCourses(rows()), 'gpa'); renderResult(); };

  root.querySelector('#gpa-sem').addEventListener('change', (e) => { selected = Number(e.target.value); renderAll(); });
  root.addEventListener('input', (e) => {
    const card = e.target.closest('[data-row]');
    if (!card || !e.target.dataset.field) return;
    const row = rows().find((r) => r.id === Number(card.dataset.row));
    row[e.target.dataset.field] = e.target.value.trim();
    const ev = renderResult();
    card.querySelector('[data-badge]').innerHTML = gradeBadge(ev.results.get(row.id));
  });
  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-action]')?.dataset.action;
    if (a === 'add') rows().push(newRow());
    else if (a === 'reset') rowsBySem.set(selected, rowsFromSemester(curriculum.semesters[selected]));
    else if (a === 'remove-row') {
      const id = Number(e.target.closest('[data-row]').dataset.row);
      rowsBySem.set(selected, rows().filter((r) => r.id !== id));
    } else return;
    renderAll();
  });
  renderAll();
}
