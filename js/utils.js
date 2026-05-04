const ms      = d => new Date(d).getTime();
const uid     = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const catOf   = id => CATS.find(c => c.id === id)   || CATS[CATS.length-1];
const itypeOf = id => ITYPES.find(t => t.id === id) || ITYPES[ITYPES.length-1];

function fmtDate(d, long) {
  return new Date(d).toLocaleDateString('en-US', long
    ? { year:'numeric', month:'long',  day:'numeric' }
    : { year:'numeric', month:'short', day:'numeric' });
}
function esc(s) {
  const d = document.createElement('div'); d.textContent = String(s||''); return d.innerHTML;
}
function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}
function xmlEsc(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function sanitizeName(s) { return String(s).replace(/[^a-z0-9]/gi,'_').toLowerCase(); }
