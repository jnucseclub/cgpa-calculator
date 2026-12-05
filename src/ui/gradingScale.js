import { GRADES } from '../core/grading.js';
import { fmt } from '../utils/format.js';

const range = (g, i) => (i === 0 ? `≥ ${g.min}%` : g.min === 0 ? `< ${GRADES[i - 1].min}%` : `${g.min}% – <${GRADES[i - 1].min}%`);

export function mountScale(root) {
  root.innerHTML = `<h2 class="mb-2 text-sm font-semibold text-slate-700">Grading scale</h2>
    <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-5">${GRADES.map((g, i) =>
      `<div class="rounded-lg bg-slate-50 p-1.5"><b>${g.letter}</b> ${fmt(g.point)}<div class="text-slate-500">${range(g, i)}</div></div>`).join('')}</div>
    <p class="mt-3">GPA = Σ(Credit × Grade Point) ÷ Total Credits · CGPA = TGP ÷ Total Credits Attempted</p>`;
}
