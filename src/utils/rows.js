let counter = 0;
export const newRow = (o = {}) => ({ id: ++counter, code: '', title: '', credit: '3', full: '100', obtained: '', ...o });

/** Build editable rows from a curriculum semester (defaults only; users can change everything). */
export const rowsFromSemester = (sem) =>
  sem.courses.map((c) => newRow({ code: c.code, title: c.title, credit: String(c.credit), full: String(c.full) }));
