import './styles.css';
import { curriculum } from './data/loader.js';
import { mountGpa } from './ui/gpaView.js';
import { mountCgpa } from './ui/cgpaView.js';
import { mountScale } from './ui/gradingScale.js';

const $ = (s) => document.querySelector(s);
$('#program').textContent = curriculum.program;

if (curriculum.warnings.length) {
  const box = $('#warnings');
  box.hidden = false;
  box.textContent = curriculum.warnings.join(' ');
  console.warn(curriculum.warnings);
}

mountGpa($('#view-gpa'));
mountCgpa($('#view-cgpa'));
mountScale($('#scale'));

const tabs = document.querySelectorAll('[data-tab]');
function show(name) {
  tabs.forEach((t) => {
    const on = t.dataset.tab === name;
    t.setAttribute('aria-selected', on);
    t.className = `flex-1 rounded-xl py-2 text-sm font-medium transition ${on ? 'bg-indigo-600 text-white shadow' : 'bg-white text-slate-600 shadow-sm'}`;
    $(`#view-${t.dataset.tab}`).hidden = !on;
  });
}
tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.tab)));
show('gpa');
