import { GRADES, MAX_POINT } from '../core/grading.js';
import { fmt } from '../utils/format.js';
import { card, icons } from './components.js';

const range = (g, i) =>
  i === 0 ? `≥ ${g.min}%` : g.min === 0 ? `< ${GRADES[i - 1].min}%` : `${g.min}% – <${GRADES[i - 1].min}%`;

/** Collapsible horizontal bar chart: bar length = grade point, with percentage range and interpretation. */
export function mountScale(root) {
  const bars = GRADES.map((g, i) => {
    const pct = Math.max((g.point / MAX_POINT) * 100, 3); // keep F visible as a sliver
    const fail = g.point === 0;
    return `<li class="flex items-center gap-2 sm:gap-3" title="${g.label}">
      <span class="w-7 shrink-0 text-right text-sm font-semibold text-slate-800">${g.letter}</span>
      <div class="relative h-6 flex-1 overflow-hidden rounded-md bg-slate-100">
        <div class="h-full rounded-md ${fail ? 'bg-red-500' : 'bg-indigo-600'}" style="width:${pct}%"></div>
        <span class="absolute inset-y-0 left-2 flex items-center text-xs font-semibold tabular-nums ${fail ? 'text-slate-600' : 'text-white'}">${fmt(g.point)}</span>
      </div>
      <span class="w-24 shrink-0 text-xs tabular-nums text-slate-500 sm:w-40">${range(g, i)}<span class="hidden text-slate-400 sm:inline"> · ${g.label}</span></span>
    </li>`;
  }).join('');
  root.innerHTML = `<details class="group ${card}">
    <summary class="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-slate-700 [&::-webkit-details-marker]:hidden">
      Grading scale &amp; formula
      <span class="rotate-180 text-slate-400 transition-transform group-open:rotate-0">${icons.chevron}</span>
    </summary>
    <div class="border-t border-slate-100 px-4 pb-4 pt-3">
      <ul class="space-y-1.5" aria-label="Grading scale chart">${bars}</ul>
      <p class="mt-3 text-xs leading-relaxed text-slate-500">GPA = Σ(Credit × Grade Point) ÷ Total Credits<br>CGPA = TGP ÷ Total Credits Attempted</p>
    </div>
  </details>`;
}
