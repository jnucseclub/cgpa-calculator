import './styles.css';
import { curriculum } from './data/loader.js';
import { mountGpa } from './ui/gpaView.js';
import { mountCgpa } from './ui/cgpaView.js';
import { mountScale } from './ui/gradingScale.js';
import { mountResultBar, activate } from './ui/resultBar.js';

const $ = (s) => document.querySelector(s);
$('#program').textContent = curriculum.program;

if (curriculum.warnings.length) {
  const box = $('#warnings');
  box.hidden = false;
  box.textContent = curriculum.warnings.join(' ');
  console.warn(curriculum.warnings);
}

mountResultBar($('#result-bar'));
mountGpa($('#view-gpa'));
mountCgpa($('#view-cgpa'));
mountScale($('#scale'));

const tabs = document.querySelectorAll('[data-tab]');
function show(name) {
  tabs.forEach((t) => {
    const on = t.dataset.tab === name;
    t.setAttribute('aria-selected', on);
    t.className = `h-9 rounded-lg text-sm font-medium transition-colors ${on ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`;
    $(`#view-${t.dataset.tab}`).hidden = !on;
  });
  activate(name);
}
tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.tab)));
show('gpa');
