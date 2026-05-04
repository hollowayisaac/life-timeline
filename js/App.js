class App {
  constructor() {
    this.profile    = { name:'', dob:'' };
    this.pxPerDay   = 0.5;
    this.focusedId  = null;
    this.showThumbs = true;
    this.activeCats = new Set(CATS.map(c => c.id));

    this.storage   = new Storage();
    this.store     = new EventStore();
    this.autoSave  = new AutoSave(this);
    this.renderer  = new Renderer(this);
    this.modal     = new ModalManager(this);
    this.sidebar   = new SidebarManager(this);
    this.popover   = new Popover(this);
    this.ctxMenu   = new ContextMenu();
    this.artSearch = new ArtSearch();
    this.io        = new ImportExport(this);
  }

  saveAll() {
    this.storage.save(this.profile, this.store.getAll());
    this.autoSave.save();
  }

  boot() {
    document.getElementById('setup').style.display = 'none';
    document.getElementById('app').style.display   = 'flex';
    document.getElementById('hdr-name').textContent = this.profile.name + "'s Timeline";
    this.activeCats = new Set(CATS.map(c => c.id));
    this._buildChips();
    this.modal.buildCatGrid();
    this.modal.buildItypeGrid();
    this.sidebar.build();
    this.renderer.zoomFit();
    document.getElementById('thumb-btn').classList.toggle('active', this.showThumbs);
  }

  startTimeline() {
    const name = document.getElementById('s-name').value.trim();
    const dob  = document.getElementById('s-dob').value;
    if (!name || !dob) { alert('Please enter your name and date of birth.'); return; }
    this.profile = { name, dob };
    this.saveAll();
    this.boot();
  }

  doReset() {
    if (!confirm('Delete all events and start over?')) return;
    localStorage.clear(); location.reload();
  }

  toggleThumbs() {
    this.showThumbs = !this.showThumbs;
    document.getElementById('thumb-btn').classList.toggle('active', this.showThumbs);
    this.renderer.render();
  }

  _buildChips() {
    const w = document.getElementById('chips'); w.innerHTML = '';
    CATS.forEach(c => {
      const e = el('div','chip on'); e.id = 'chip-'+c.id;
      e.style.borderColor = c.color; e.style.color = c.color;
      e.innerHTML = `<span class="chip-dot" style="background:${c.color}"></span>${c.label}`;
      e.addEventListener('click', () => {
        if (this.activeCats.has(c.id)) this.activeCats.delete(c.id);
        else this.activeCats.add(c.id);
        e.classList.toggle('on', this.activeCats.has(c.id));
        this.renderer.render();
      });
      w.appendChild(e);
    });
  }

  _setupCloseHandlers() {
    document.addEventListener('click', e => {
      const pop = document.getElementById('popover');
      const ctx = document.getElementById('ctx-menu');
      if (pop.classList.contains('open') && !pop.contains(e.target)) this.popover.close();
      if (ctx.classList.contains('open') && !ctx.contains(e.target)) this.ctxMenu.hide();
    });
    document.addEventListener('keydown', e => {
      const inInput   = ['INPUT','TEXTAREA'].includes(document.activeElement.tagName);
      const modalOpen = document.getElementById('modal-bg').classList.contains('open');
      if (e.key==='Escape') { this.popover.close(); this.ctxMenu.hide(); }
      if (e.key==='n' && !inInput && !modalOpen) this.modal.open();
    });
  }

  _setupWheel() {
    const scroller = document.getElementById('tl-scroll'); if (!scroller) return;
    scroller.addEventListener('wheel', e => {
      if (!this.profile.dob) return;
      e.preventDefault();
      const rect   = scroller.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      this.renderer.zoomBy(e.deltaY < 0 ? 1.1 : 0.9, mouseX);
    }, { passive: false });
  }

  _setupDrag() {
    let drag=false, ox=0, oy=0, sl=0, st=0;
    const sc = () => document.getElementById('tl-scroll');
    document.addEventListener('mousedown', e => {
      const s=sc(); if (!s||!s.contains(e.target)) return;
      if (e.target.closest('.ev-span,.ev-point,.tl-thumb,.tl-thumb-more')) return;
      drag=true; ox=e.clientX; oy=e.clientY; sl=s.scrollLeft; st=s.scrollTop;
      s.classList.add('dragging');
    });
    document.addEventListener('mousemove', e => {
      if (!drag) return;
      const s=sc(); if (!s) return;
      s.scrollLeft = sl-(e.clientX-ox); s.scrollTop = st-(e.clientY-oy);
    });
    document.addEventListener('mouseup', () => {
      drag=false; const s=sc(); if(s) s.classList.remove('dragging');
    });
  }

  init() {
    const saved = this.storage.load();
    this.profile = saved.profile;
    this.store.setAll(saved.events);
    if (this.profile.name && this.profile.dob) {
      this.boot();
    } else {
      document.getElementById('s-dob').max = new Date().toISOString().split('T')[0];
    }
    this._setupWheel();
    this._setupDrag();
    this._setupCloseHandlers();
    this.autoSave.init();
  }
}
