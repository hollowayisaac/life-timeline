class ImportExport {
  constructor(app) { this.app = app; }

  exportJSON() {
    const { profile, store } = this.app;
    const blob = new Blob([JSON.stringify({ profile, events: store.getAll() }, null, 2)], { type:'application/json' });
    this._dlBlob(blob, sanitizeName(profile.name)+'-timeline.json');
  }

  exportXML() {
    const { profile, store } = this.app;
    const events = store.getAll();
    const L = (t,v) => `<${t}>${xmlEsc(v)}</${t}>`;
    const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<timeline>',
      '  <profile>', `    ${L('name',profile.name)}`, `    ${L('dob',profile.dob)}`, '  </profile>',
      '  <events>'];
    events.forEach(ev => {
      lines.push('    <event>');
      ['id','title','cat'].forEach(k => lines.push(`      ${L(k,ev[k]||'')}`));
      lines.push(`      <span>${ev.span}</span>`);
      if (ev.span) {
        ['start','end','barLabel'].forEach(k => lines.push(`      ${L(k,ev[k]||'')}`));
      } else {
        lines.push(`      ${L('date',ev.date||'')}`);
      }
      lines.push(`      <rough>${!!ev.rough}</rough>`);
      lines.push(`      ${L('notes',ev.notes||'')}`);
      lines.push('      <items>');
      (ev.items||[]).forEach(it => {
        lines.push('        <item>');
        ['id','type','title','creator','imageUrl','notes'].forEach(k => lines.push(`          ${L(k,it[k]||'')}`));
        lines.push('        </item>');
      });
      lines.push('      </items>', '    </event>');
    });
    lines.push('  </events>', '</timeline>');
    this._dlBlob(new Blob([lines.join('\n')],{type:'application/xml'}), sanitizeName(profile.name)+'-timeline.xml');
  }

  importFile() {
    document.getElementById('import-input').value = '';
    document.getElementById('import-input').click();
  }

  async handleImport(inp) {
    const file = inp.files[0]; if (!file) return;
    const text = await file.text();
    try {
      let data;
      if (file.name.endsWith('.xml')) {
        data = this._parseXml(new DOMParser().parseFromString(text,'application/xml'));
      } else {
        data = JSON.parse(text);
      }
      if (!data.profile || !Array.isArray(data.events)) throw new Error('Invalid format');
      if (!confirm(`Import "${data.profile.name}'s timeline" (${data.events.length} events)?\nThis replaces your current data.`)) return;
      this.app.profile = data.profile;
      this.app.store.setAll(data.events.map(e => ({ ...e, items: e.items||[] })));
      this.app.saveAll();
      this.app.boot();
    } catch(err) { alert('Import failed: ' + err.message); }
  }

  _parseXml(doc) {
    const txt = (parent, tag) => { const n = parent.querySelector(tag); return n ? n.textContent : ''; };
    const pNode = doc.querySelector('profile');
    const parsed = {
      profile: { name: txt(pNode,'name'), dob: txt(pNode,'dob') },
      events: [],
    };
    doc.querySelectorAll('event').forEach(eNode => {
      const isSpan = txt(eNode,'span') === 'true';
      const rough  = txt(eNode,'rough') === 'true';
      const ev = {
        id:    txt(eNode,'id')    || uid(),
        title: txt(eNode,'title'),
        cat:   txt(eNode,'cat')   || 'other',
        notes: txt(eNode,'notes'),
        span:  isSpan, rough,
        items: [],
      };
      if (isSpan) {
        ev.start    = txt(eNode,'start');
        ev.end      = txt(eNode,'end');
        ev.barLabel = txt(eNode,'barLabel');
      } else {
        ev.date = txt(eNode,'date');
      }
      eNode.querySelectorAll('item').forEach(iNode => {
        ev.items.push({
          id:       txt(iNode,'id')       || uid(),
          type:     txt(iNode,'type')     || 'custom',
          title:    txt(iNode,'title'),
          creator:  txt(iNode,'creator'),
          imageUrl: txt(iNode,'imageUrl'),
          notes:    txt(iNode,'notes'),
        });
      });
      parsed.events.push(ev);
    });
    return parsed;
  }

  _dlBlob(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
}
