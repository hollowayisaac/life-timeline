class ModalManager {
  constructor(app) {
    this.app        = app;
    this.editId     = null;
    this.modeType   = 'single';
    this.selCat     = CATS[0].id;
    this.tempItems  = [];
    this.selItype   = ITYPES[0].id;
    this.editingIdx = null;
    this.tempTags   = [];
  }

  open(id = null) {
    this.editId = id;
    this.cancelAddItem();
    if (id) {
      const ev = this.app.store.getById(id);
      document.getElementById('modal-title').textContent = 'Edit Event';
      document.getElementById('del-btn').style.display   = 'inline-flex';
      document.getElementById('m-title').value  = ev.title;
      document.getElementById('m-notes').value  = ev.notes || '';
      this.tempItems = JSON.parse(JSON.stringify(ev.items || []));
      if (ev.span) {
        this.setType('span');
        document.getElementById('m-start').value    = ev.start;
        document.getElementById('m-end').value      = ev.end;
        document.getElementById('m-barlabel').value = ev.barLabel || '';
        document.getElementById('m-rough-p').checked = !!ev.rough;
      } else {
        this.setType('single');
        document.getElementById('m-date').value = ev.date;
        document.getElementById('m-rough-s').checked = !!ev.rough;
      }
      this.pickCat(ev.cat);
    } else {
      document.getElementById('modal-title').textContent = 'Add Event';
      document.getElementById('del-btn').style.display   = 'none';
      document.getElementById('m-title').value    = '';
      document.getElementById('m-notes').value    = '';
      document.getElementById('m-date').value     = '';
      document.getElementById('m-start').value    = '';
      document.getElementById('m-end').value      = '';
      document.getElementById('m-barlabel').value = '';
      document.getElementById('m-rough-s').checked = false;
      document.getElementById('m-rough-p').checked = false;
      this.tempItems = [];
      this.setType('single');
      this.pickCat(CATS[0].id);
    }
    this._renderItemList();
    document.getElementById('modal-bg').classList.add('open');
  }

  close() {
    document.getElementById('modal-bg').classList.remove('open');
    this.editId = null; this.tempItems = []; this.cancelAddItem();
  }

  save() {
    const title = document.getElementById('m-title').value.trim();
    if (!title) { alert('Please enter a title.'); return; }
    const notes = document.getElementById('m-notes').value.trim();
    let data;
    if (this.modeType === 'single') {
      const date = document.getElementById('m-date').value;
      if (!date) { alert('Please choose a date.'); return; }
      data = { span:false, date, rough: document.getElementById('m-rough-s').checked };
    } else {
      const start    = document.getElementById('m-start').value;
      const end      = document.getElementById('m-end').value;
      const barLabel = document.getElementById('m-barlabel').value.trim();
      if (!start || !end) { alert('Please choose start and end dates.'); return; }
      if (start > end)    { alert('Start must be before end.'); return; }
      data = { span:true, start, end, barLabel, rough: document.getElementById('m-rough-p').checked };
    }
    const record = { title, notes, cat: this.selCat, items: this.tempItems, ...data };
    if (this.editId) {
      this.app.store.update(this.editId, record);
    } else {
      this.app.store.add(record);
    }
    this.app.saveAll();
    this.close();
    this.app.popover.close();
    this.app.sidebar.build();
    this.app.renderer.render();
  }

  erase(id) {
    if (!confirm('Delete this event?')) return;
    this.app.store.remove(id);
    if (this.app.focusedId === id) this.app.focusedId = null;
    this.app.saveAll();
    this.close();
    this.app.popover.close();
    this.app.sidebar.build();
    this.app.renderer.render();
  }

  setType(t) {
    this.modeType = t;
    document.getElementById('tbtn-single').classList.toggle('on', t==='single');
    document.getElementById('tbtn-span').classList.toggle('on',   t==='span');
    document.getElementById('f-single').style.display = t==='single' ? '' : 'none';
    document.getElementById('f-span').style.display   = t==='span'   ? '' : 'none';
  }

  pickCat(id) {
    this.selCat = id;
    CATS.forEach(c => {
      const b = document.getElementById('cb-'+c.id); if (!b) return;
      b.classList.toggle('on', c.id===id);
      b.style.borderColor = c.id===id ? c.color : '';
      b.style.background  = c.id===id ? c.color+'22' : '';
    });
  }

  buildCatGrid() {
    const g = document.getElementById('cat-grid'); g.innerHTML = '';
    CATS.forEach(c => {
      const b = el('button','cat-btn'); b.id = 'cb-'+c.id;
      b.innerHTML = `<span class="ci">${c.icon}</span><span>${c.label}</span>`;
      b.addEventListener('click', () => this.pickCat(c.id));
      g.appendChild(b);
    });
    this.pickCat(this.selCat);
  }

  buildItypeGrid() {
    const g = document.getElementById('itype-grid'); g.innerHTML = '';
    ITYPES.forEach(t => {
      const b = el('button','itype-btn'); b.id = 'itb-'+t.id;
      b.innerHTML = `${t.icon} ${t.label}`;
      b.addEventListener('click', () => this.pickItype(t.id));
      g.appendChild(b);
    });
    this.pickItype(this.selItype);
  }

  pickItype(id) {
    this.selItype = id;
    ITYPES.forEach(t => {
      const b = document.getElementById('itb-'+t.id); if (!b) return;
      b.classList.toggle('on', t.id===id);
    });
    const t = itypeOf(id);
    document.getElementById('it-sub-lbl').textContent = t.hint;
    const panel = document.getElementById('art-panel');
    panel.style.display = t.searchable ? '' : 'none';
    if (t.searchable) {
      document.getElementById('art-search-btn').textContent = '🔍 ' + t.searchLabel;
      document.getElementById('art-search-hint').textContent =
        id==='book'  ? 'Auto-fill cover art (Open Library)' :
        id==='tv'    ? 'Auto-fill poster art (TVMaze)'       :
        id==='movie' ? 'Auto-fill poster art (iTunes)'       :
                       'Auto-fill artwork (iTunes)';
    }
  }

  ctxItems(id) {
    return [
      { label:'✏️ Edit',   action:() => this.open(id) },
      { sep:true },
      { label:'🗑 Delete', danger:true, action:() => this.erase(id) },
    ];
  }

  // ── Item sub-form ──────────────────────────────────────

  showAddItem() {
    this.editingIdx = null;
    this.tempTags   = [];
    document.getElementById('aif-title').textContent    = 'New Item';
    document.getElementById('aif-save-btn').textContent = 'Add Item';
    document.getElementById('it-title').value  = '';
    document.getElementById('it-sub').value    = '';
    document.getElementById('it-img').value    = '';
    document.getElementById('it-notes').value  = '';
    document.getElementById('it-tag-input').value = '';
    document.getElementById('art-results').innerHTML = '';
    document.getElementById('img-preview-wrap').style.display = 'none';
    this._renderTagPills();
    this.pickItype(ITYPES[0].id);
    document.getElementById('add-item-form').style.display = '';
    document.getElementById('it-title').focus();
  }

  openEditItem(idx) {
    const item = this.tempItems[idx];
    this.editingIdx = idx;
    this.tempTags   = [...(item.tags || [])];
    document.getElementById('aif-title').textContent    = 'Edit Item';
    document.getElementById('aif-save-btn').textContent = 'Update Item';
    this.pickItype(item.type);
    document.getElementById('it-title').value    = item.title    || '';
    document.getElementById('it-sub').value      = item.creator  || '';
    document.getElementById('it-img').value      = item.imageUrl || '';
    document.getElementById('it-notes').value    = item.notes    || '';
    document.getElementById('it-tag-input').value = '';
    document.getElementById('art-results').innerHTML = '';
    this._renderTagPills();
    this.previewImg();
    document.getElementById('add-item-form').style.display = '';
    document.getElementById('it-title').focus();
  }

  cancelAddItem() {
    document.getElementById('add-item-form').style.display = 'none';
    document.getElementById('art-results').innerHTML = '';
    this.editingIdx = null;
    this.tempTags   = [];
  }

  commitItem() {
    const title = document.getElementById('it-title').value.trim();
    if (!title) { alert('Please enter a title.'); return; }
    const item = {
      id:       this.editingIdx !== null ? this.tempItems[this.editingIdx].id : uid(),
      type:     this.selItype,
      title,
      creator:  document.getElementById('it-sub').value.trim(),
      imageUrl: document.getElementById('it-img').value.trim(),
      notes:    document.getElementById('it-notes').value.trim(),
      tags:     this.tempTags.slice(),
    };
    if (this.editingIdx !== null) {
      this.tempItems[this.editingIdx] = item;
    } else {
      this.tempItems.push(item);
    }
    this._renderItemList();
    this.cancelAddItem();
  }

  addTag() {
    const inp = document.getElementById('it-tag-input');
    inp.value.split(',').map(t => t.trim()).filter(Boolean).forEach(t => {
      if (!this.tempTags.includes(t)) this.tempTags.push(t);
    });
    inp.value = '';
    this._renderTagPills();
  }

  previewImg() {
    const url  = document.getElementById('it-img').value.trim();
    const wrap = document.getElementById('img-preview-wrap');
    const img  = document.getElementById('img-preview');
    if (url) { img.src = url; wrap.style.display = ''; }
    else     { wrap.style.display = 'none'; }
  }

  _renderItemList() {
    const wrap = document.getElementById('item-list'); wrap.innerHTML = '';
    this.tempItems.forEach((item, idx) => {
      const t   = itypeOf(item.type);
      const row = el('div','item-row');
      const tagHtml = (item.tags||[]).length
        ? `<div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:3px">${item.tags.map(tg=>`<span class="item-tag">${esc(tg)}</span>`).join('')}</div>`
        : '';
      row.innerHTML = `
        <div class="item-thumb">
          ${item.imageUrl ? `<img src="${esc(item.imageUrl)}" onerror="this.style.display='none'">` : t.icon}
        </div>
        <div class="item-info">
          <div class="it-title">${esc(item.title)}</div>
          <div class="it-sub">${esc([item.creator, item.notes ? item.notes.split('\n')[0].slice(0,40):null].filter(Boolean).join(' · '))}</div>
          ${tagHtml}
        </div>
        <button class="item-remove" title="Remove">✕</button>
      `;
      row.querySelector('.item-remove').addEventListener('click', () => {
        this.tempItems.splice(idx, 1); this._renderItemList();
      });
      row.addEventListener('contextmenu', e => {
        e.preventDefault(); e.stopPropagation();
        this.app.ctxMenu.show([
          { label:'✏️ Edit Item',   action:() => this.openEditItem(idx) },
          { sep:true },
          { label:'🗑 Remove Item', danger:true, action:() => { this.tempItems.splice(idx,1); this._renderItemList(); } },
        ], e.clientX, e.clientY);
      });
      wrap.appendChild(row);
    });
  }

  _renderTagPills() {
    const wrap = document.getElementById('tag-pills'); wrap.innerHTML = '';
    this.tempTags.forEach((tag, i) => {
      const p  = el('span','tag-pill');
      const rm = el('button','tag-pill-rm');
      rm.textContent = '×';
      rm.title = 'Remove tag';
      rm.addEventListener('click', () => { this.tempTags.splice(i,1); this._renderTagPills(); });
      p.appendChild(document.createTextNode(tag));
      p.appendChild(rm);
      wrap.appendChild(p);
    });
  }
}
