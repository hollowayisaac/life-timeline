class ContextMenu {
  show(items, x, y) {
    const m = document.getElementById('ctx-menu');
    m.innerHTML = '';
    items.forEach(opt => {
      if (opt.sep) {
        m.appendChild(el('div','ctx-sep'));
      } else {
        const d = el('div','ctx-item'+(opt.danger?' danger':''));
        d.textContent = opt.label;
        d.addEventListener('click', () => { this.hide(); opt.action(); });
        m.appendChild(d);
      }
    });
    m.classList.add('open');
    const mw = 160, mh = items.length * 36;
    m.style.left = Math.min(x, window.innerWidth-mw-8)+'px';
    m.style.top  = Math.min(y, window.innerHeight-mh-8)+'px';
  }
  hide() { document.getElementById('ctx-menu').classList.remove('open'); }
}
