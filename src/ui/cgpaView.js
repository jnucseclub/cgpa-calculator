import { evaluateCourses, evaluateSummary, combine, average } from '../core/calc.js';
import { curriculum } from '../data/loader.js';
import { rowsFromSemester } from '../utils/rows.js';
import { fmt, esc } from '../utils/format.js';
import { courseList, courseActions, applyRowInput, applyRowAction, paintRows, focusRow, inputClass, card } from './components.js';
import { publish } from './resultBar.js';

const MODES = [['skip', 'Skip'], ['summary', 'Summary'], ['courses', 'Courses']];
// One entry per semester; exactly one method is active, so nothing is counted twice.
const entries = curriculum.semesters.map(() => ({ mode: 'skip', tcp: '', tgp: '', rows: null }));

function totals(i) {
  const e = entries[i];
  if (e.mode === 'summary') return evaluateSummary(e);
  if (e.mode === 'courses') {
    const ev = evaluateCourses(e.rows);
    return { credits: ev.credits, points: ev.points, errors: ev.errors, used: ev.credits > 0 };
  }
  return { credits: 0, points: 0, errors: [], used: false };
}

const field = (label, key, value) => `
  <label class="block text-xs font-medium text-slate-500">${label}
    <input class="${inputClass} mt-1 w-full px-2.5 tabular-nums" inputmode="decimal" value="${esc(value)}" data-sum="${key}"></label>`;

export function mountCgpa(root) {
  root.innerHTML = `
    <p class="mb-2 px-1 text-xs text-slate-500">Pick how to enter each semester. Summary uses your TCP &amp; TGP; Courses uses grades. Each semester counts once.</p>
    <ul id="cg-list" class="${card} divide-y divide-slate-100"></ul>`;
  const list = root.querySelector('#cg-list');

  const renderResult = () => {
    const all = entries.map((_, i) => totals(i));
    const errors = all.flatMap((t, i) => t.errors.map((m) => `${curriculum.semesters[i].name}: ${m}`));
    const c = combine(all);
    all.forEach((t, i) => {
      const el = root.querySelector(`#cg-sum-${i}`);
      if (el) el.textContent = t.used ? `${fmt(average(t.points, t.credits))} · ${fmt(t.credits, 1)} cr` : '';
    });
    publish('cgpa', {
      label: 'Cumulative CGPA',
      value: fmt(c.cgpa),
      summary: c.count ? `${c.count} semester${c.count > 1 ? 's' : ''} · ${fmt(c.credits, 1)} credits` : 'Add at least one semester',
      details: c.count
        ? [`Semesters counted: ${c.count}`, `Total credits attempted (TCP): ${fmt(c.credits)}`, `Total grade points (TGP): ${fmt(c.points)}`]
        : ['Choose Summary or Courses for a semester to include it.'],
      errors,
    });
  };

  const renderList = (focus) => {
    list.innerHTML = curriculum.semesters.map((s, i) => {
      const e = entries[i];
      const body = e.mode === 'summary'
        ? `<div class="mt-2.5 grid grid-cols-2 gap-2">${field('Credits (TCP)', 'tcp', e.tcp)}${field('Grade points (TGP)', 'tgp', e.tgp)}</div>`
        : e.mode === 'courses'
          ? `<div class="-mx-1 mt-2.5 rounded-xl border border-slate-200">${courseList(e.rows, evaluateCourses(e.rows))}${courseActions()}</div>`
          : '';
      return `<li class="px-3 py-2.5" data-sem="${i}">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-baseline justify-between gap-2">
            <span class="text-sm font-medium text-slate-800">${esc(s.name)}</span>
            <span id="cg-sum-${i}" class="shrink-0 text-xs font-medium tabular-nums text-indigo-700 sm:ml-2"></span>
          </div>
          <div class="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 sm:w-64 sm:shrink-0" role="radiogroup" aria-label="Entry method for ${esc(s.name)}">
            ${MODES.map(([m, l]) => `<button type="button" role="radio" aria-checked="${e.mode === m}" data-action="mode" data-mode="${m}"
              class="h-8 rounded-md text-sm font-medium transition-colors ${e.mode === m ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}">${l}</button>`).join('')}
          </div>
        </div>${body}</li>`;
    }).join('');
    renderResult();
    focusRow(list, focus);
  };

  root.addEventListener('input', (e) => {
    const sem = e.target.closest('[data-sem]');
    if (!sem) return;
    const entry = entries[Number(sem.dataset.sem)];
    if (e.target.dataset.sum) entry[e.target.dataset.sum] = e.target.value.trim();
    else if (applyRowInput(e.target, entry.rows)) paintRows(sem, entry.rows, evaluateCourses(entry.rows));
    else return;
    renderResult();
  });
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    const sem = e.target.closest('[data-sem]');
    if (!btn || !sem) return;
    const i = Number(sem.dataset.sem);
    const entry = entries[i];
    const defaults = () => rowsFromSemester(curriculum.semesters[i]);
    let focus;
    if (btn.dataset.action === 'mode') {
      entry.mode = btn.dataset.mode;
      if (entry.mode === 'courses' && !entry.rows) entry.rows = defaults();
    } else {
      const res = applyRowAction(btn.dataset.action, btn, entry.rows, defaults);
      if (!res) return;
      entry.rows = res.rows;
      focus = res.focus;
    }
    renderList(focus);
  });
  renderList();
}
