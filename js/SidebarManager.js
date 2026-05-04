class SidebarManager {
  constructor(app) { this.app = app; this.isOpen = true; }

  toggle() {
    this.isOpen = !this.isOpen;
    document.getElementById('sidebar').classList.toggle('collapsed', !this.isOpen);
    document.getElementById('sb-toggle-btn').classList.toggle('active', this.isOpen);
  }

  build() {
    const { store, focusedId } = this.app;
    const q    = (document.getElementById('sb-search').value || '').toLowerCase();
    const list = document.getElementById('sb-list');
    list.innerHTML = '';

    const sorted = [...store.getAll()].sort((a,b) =>
      (a.span ? ms(a.start) : ms(a.date)) - (b.span ? ms(b.start) : ms(b.date))
    );
    const filtered = q
      ? sorted.filter(e => e.title.toLowerCase().includes(q) || (e.notes||'').toLowerCase().includes(q))
      : sorted;

    document.getElementById('sb-count').textContent = store.getAll().length;

    if (!filtered.length) {
      list.innerHTML = `<div style="padding:20px 12px;text-align:center;color:var(--muted);font-size:.78rem">${q ? 'No matches' : 'No events yet'}</div>`;
      return;
    }

    let lastYear = null;
    filtered.forEach(ev => {
      const evMs    = ev.span ? ms(ev.start) : ms(ev.date);
      const year    = new Date(evMs).getFullYear();
      if (year !== lastYear) {
        lastYear = year;
        const g = el('div','sb-yr-lbl'); g.textContent = year; list.appendChild(g);
      }
      const cat     = catOf(ev.cat);
      const dateStr = ev.span ? fmtDate(ev.start)+' – '+fmtDate(ev.end) : fmtDate(ev.date);
      const row = el('div', 'sb-item'+(ev.id===focusedId?' focused':''));
      row.dataset.id = ev.id;
      row.innerHTML = `
        <div class="sb-bar" style="background:${cat.color}${ev.rough?';background:repeating-linear-gradient(180deg,transparent 0 2px,'+cat.color+' 2px 4px)':''}"></div>
        <div class="sb-info">
          <div class="sb-title">${esc(ev.title)}</div>
          <div class="sb-meta">
            <span>${cat.icon}</span><span>${esc(dateStr)}</span>
            ${ev.rough ? '<span class="sb-approx">~approx</span>' : ''}
            ${ev.items&&ev.items.length ? `<span class="sb-ic-badge">${ev.items.length} item${ev.items.length>1?'s':''}</span>` : ''}
          </div>
        </div>`;
      row.addEventListener('click', () => this.focusEvent(ev.id));
      row.addEventListener('contextmenu', e => {
        e.preventDefault(); e.stopPropagation(); this.app.popover.close();
        this.app.ctxMenu.show(this.app.modal.ctxItems(ev.id), e.clientX, e.clientY);
      });
      list.appendChild(row);
    });
  }

  focusEvent(id) {
    if (this.app.focusedId === id) {
      this.app.focusedId = null; this.build(); this.app.renderer.render(); return;
    }
    this.app.focusedId = id;
    const ev = this.app.store.getById(id);
    if (ev && ev.span) {
      const spanDays = (ms(ev.end) - ms(ev.start)) / MS_DAY;
      const viewW    = document.getElementById('tl-scroll').clientWidth || 800;
      this.app.pxPerDay = Math.max(0.1, Math.min(12, viewW * 0.55 / spanDays));
    }
    this.build();
    this.app.renderer.render();
    setTimeout(() => {
      const s     = document.getElementById('tl-scroll');
      const birth = new Date(this.app.profile.dob);
      const evMs  = ev.span ? ms(ev.start) : ms(ev.date);
      const x     = PAD + (evMs - birth.getTime()) / MS_DAY * this.app.pxPerDay;
      s.scrollTo({ left: Math.max(0, x - s.clientWidth * 0.35), behavior:'smooth' });
    }, 40);
  }
}
