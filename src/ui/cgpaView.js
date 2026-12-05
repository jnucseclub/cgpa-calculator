import { evaluateCourses, evaluateSummary, combine, average } from '../core/calc.js';
import { curriculum } from '../data/loader.js';
import { rowsFromSemester, newRow } from '../utils/rows.js';
import { fmt, esc } from '../utils/format.js';
import { courseList, resultCard, buttonClass, field, gradeBadge } from './components.js';

const MODES = [['skip', 'Skip'], ['summary', 'Summary'], ['courses', 'Course-wise']];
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

export function mountCgpa(root) {
  root.innerHTML = `
    <p class="mb-3 rounded-2xl bg-white p-3 text-sm text-slate-600 shadow-sm">
      Choose how to enter each semester: <b>Skip</b>, <b>Summary</b> (TCP &amp; TGP) or <b>Course-wise</b>.
      Methods can be mixed; each semester is counted once.</p>
    <div id="cg-list" class="space-y-3"></div><div id="cg-result" class="mt-4"></div>`;
  const list = root.querySelector('#cg-list');
  const result = root.querySelector('#cg-result');

  const renderResult = () => {
    const all = entries.map((_, i) => totals(i));
    const errors = all.flatMap((t, i) => t.errors.map((m) => `${curriculum.semesters[i].name}: ${m}`));
    const c = combine(all);
    all.forEach((t, i) => {
      const el = root.querySelector(`#cg-sum-${i}`);
      if (el) el.textContent = t.used ? `GPA ${fmt(average(t.points, t.credits))} · ${fmt(t.credits)} cr` : '';
    });
    result.innerHTML = resultCard({
      title: 'Cumulative CGPA', value: fmt(c.cgpa), errors,
      details: c.count ? [`${c.count} semester(s)`, `TCP ${fmt(c.credits)}`, `TGP ${fmt(c.points)}`] : ['Add at least one semester'],
    });
  };

  const renderList = () => {
    list.innerHTML = curriculum.semesters.map((s, i) => {
      const e = entries[i];
      const body = e.mode === 'summary'
        ? `<div class="mt-3 grid grid-cols-2 gap-2">${field('TCP (credits attempted)', 'data-sum="tcp"', e.tcp)}${field('TGP (grade points secured)', 'data-sum="tgp"', e.tgp)}</div>`
        : e.mode === 'courses'
          ? `<div class="mt-3">${courseList(e.rows, evaluateCourses(e.rows), 'cg' + i)}
              <div class="mt-2 flex gap-2"><button class="${buttonClass}" data-action="add">+ Add course</button>
              <button class="${buttonClass}" data-action="reset">Reset</button></div></div>`
          : '';
      return `<div class="rounded-2xl bg-white p-3 shadow-sm sm:p-4" data-sem="${i}">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div><div class="font-medium">${esc(s.name)}</div><div id="cg-sum-${i}" class="text-xs text-slate-500"></div></div>
          <div class="flex gap-1 rounded-lg bg-slate-100 p-1">${MODES.map(([m, l]) =>
            `<button data-action="mode" data-mode="${m}" class="rounded-md px-2.5 py-1 text-sm ${e.mode === m ? 'bg-indigo-600 text-white' : 'text-slate-600'}">${l}</button>`).join('')}</div>
        </div>${body}</div>`;
    }).join('');
    renderResult();
  };

  root.addEventListener('input', (e) => {
    const sem = e.target.closest('[data-sem]'); if (!sem) return;
    const entry = entries[Number(sem.dataset.sem)];
    if (e.target.dataset.sum) entry[e.target.dataset.sum] = e.target.value.trim();
    else if (e.target.dataset.field) {
      const card = e.target.closest('[data-row]');
      const row = entry.rows.find((r) => r.id === Number(card.dataset.row));
      row[e.target.dataset.field] = e.target.value.trim();
      card.querySelector('[data-badge]').innerHTML = gradeBadge(evaluateCourses(entry.rows).results.get(row.id));
    } else return;
    renderResult();
  });
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]'); if (!btn) return;
    const sem = e.target.closest('[data-sem]'); const i = Number(sem.dataset.sem); const entry = entries[i];
    switch (btn.dataset.action) {
      case 'mode':
        entry.mode = btn.dataset.mode;
        if (entry.mode === 'courses' && !entry.rows) entry.rows = rowsFromSemester(curriculum.semesters[i]);
        break;
      case 'add': entry.rows.push(newRow()); break;
      case 'reset': entry.rows = rowsFromSemester(curriculum.semesters[i]); break;
      case 'remove-row': {
        const id = Number(e.target.closest('[data-row]').dataset.row);
        entry.rows = entry.rows.filter((r) => r.id !== id); break;
      }
    }
    renderList();
  });
  renderList();
}
