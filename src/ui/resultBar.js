import { esc } from '../utils/format.js';
import { icons } from './components.js';

// Sticky bottom result bar shared by both views: the live GPA/CGPA is always on screen.
const results = {};
let active = null;
let open = false;
let root;

export function mountResultBar(el) {
  root = el;
  root.addEventListener('click', (e) => {
    if (!e.target.closest('[data-toggle]')) return;
    open = !open;
    render();
  });
}

/** Store a view's latest result: { label, value, summary, details: string[], errors: string[] }. */
export function publish(view, data) {
  results[view] = data;
  if (view === active) render();
}

export function activate(view) {
  active = view;
  render();
}

function render() {
  const r = results[active];
  if (!root || !r) return;
  const issues = r.errors.length;
  root.innerHTML = `
    <div class="mx-auto max-w-3xl px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-6">
      <div class="overflow-hidden rounded-2xl bg-indigo-700 text-white shadow-lg shadow-slate-900/20">
        ${open ? `
        <div class="max-h-[45vh] overflow-y-auto border-b border-white/15 px-4 py-3 text-sm">
          <ul class="space-y-1 text-indigo-100">${r.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
          ${issues ? `<ul class="mt-3 space-y-1 rounded-lg bg-white px-3 py-2 text-slate-800">
            ${r.errors.map((e) => `<li class="flex gap-2"><span class="text-red-600">•</span>${esc(e)}</li>`).join('')}</ul>` : ''}
        </div>` : ''}
        <button type="button" data-toggle aria-expanded="${open}" aria-label="${open ? 'Hide' : 'Show'} result details"
          class="flex w-full items-center gap-3 px-4 py-2.5 text-left">
          <span class="min-w-0 flex-1">
            <span class="block text-xs font-medium text-indigo-200">${esc(r.label)}</span>
            <span class="block truncate text-xs text-indigo-100">${esc(r.summary)}</span>
          </span>
          ${issues ? `<span class="shrink-0 rounded-full bg-amber-300 px-2 py-0.5 text-xs font-semibold text-slate-900">${issues} issue${issues > 1 ? 's' : ''}</span>` : ''}
          <span class="shrink-0 text-3xl font-bold tabular-nums tracking-tight" aria-live="polite">${esc(r.value)}</span>
          <span class="shrink-0 text-indigo-200 transition-transform ${open ? 'rotate-180' : ''}">${icons.chevron}</span>
        </button>
      </div>
    </div>`;
}
