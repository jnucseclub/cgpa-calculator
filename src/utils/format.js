export const fmt = (n, d = 2) => (n == null ? '—' : (Math.round(n * 10 ** d) / 10 ** d).toFixed(d));

const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => MAP[c]);
