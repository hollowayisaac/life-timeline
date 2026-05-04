class AutoSave {
  constructor(app) { this.app = app; this.handle = null; }

  async init() {
    if (!window.showSaveFilePicker) return;
    const handle = await this.app.storage.loadHandle();
    if (!handle) return;
    this.handle = handle;
    this._updateBtn();
  }

  async pick() {
    if (!window.showSaveFilePicker) {
      alert('Auto-save requires Chrome or Edge. Use "⬇ JSON" to export manually.');
      return;
    }
    if (this.handle) {
      if (!confirm(`Auto-save is currently writing to:\n  ${this.handle.name}\n\nClick OK to choose a new location, or Cancel to turn off auto-save.`)) {
        this.handle = null;
        await this.app.storage.clearHandle();
        this._updateBtn();
        return;
      }
    }
    try {
      const handle = await showSaveFilePicker({
        suggestedName: sanitizeName(this.app.profile.name || 'my') + '-timeline.json',
        types: [{ description: 'JSON file', accept: { 'application/json': ['.json'] } }],
      });
      this.handle = handle;
      await this.app.storage.storeHandle(handle);
      this._updateBtn();
      await this.save(true);
    } catch (e) {
      if (e.name !== 'AbortError') alert('Could not set auto-save location:\n' + e.message);
    }
  }

  async save(showFlash = false) {
    if (!this.handle) return;
    try {
      let perm = await this.handle.queryPermission({ mode: 'readwrite' });
      if (perm !== 'granted') perm = await this.handle.requestPermission({ mode: 'readwrite' });
      if (perm !== 'granted') return;
      const writable = await this.handle.createWritable();
      await writable.write(JSON.stringify({ profile: this.app.profile, events: this.app.store.getAll() }, null, 2));
      await writable.close();
      if (showFlash) this._flashBtn('✅ Saved!');
      else           this._flashBtn();
    } catch (e) { console.warn('Auto-save failed:', e); }
  }

  _updateBtn() {
    const btn = document.getElementById('autosave-btn'); if (!btn) return;
    if (this.handle) {
      btn.textContent = '💾 ' + this.handle.name;
      btn.classList.add('active');
      btn.title = `Auto-saving to: ${this.handle.name}\nClick to change or turn off`;
    } else {
      btn.textContent = '💾 Auto-save: Off';
      btn.classList.remove('active');
      btn.title = 'Set a local file to auto-save to on every change';
    }
  }

  _flashBtn(label) {
    const btn = document.getElementById('autosave-btn'); if (!btn) return;
    const orig = btn.textContent;
    if (label) btn.textContent = label;
    btn.style.transition = 'background .15s';
    btn.style.background = 'rgba(34,197,94,.3)';
    setTimeout(() => { btn.style.background = ''; if (label) btn.textContent = orig; }, 900);
  }
}
