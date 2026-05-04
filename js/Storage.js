class Storage {
  save(profile, events) {
    localStorage.setItem('tl_profile', JSON.stringify(profile));
    localStorage.setItem('tl_events',  JSON.stringify(events));
  }
  load() {
    let profile = { name:'', dob:'' };
    let events  = [];
    try { profile = JSON.parse(localStorage.getItem('tl_profile')) || profile; } catch {}
    try { events  = JSON.parse(localStorage.getItem('tl_events'))  || []; }     catch {}
    events.forEach(e => { if (!e.items) e.items = []; });
    return { profile, events };
  }
  _openHandleDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('tl_autosave', 1);
      req.onupgradeneeded = e => e.target.result.createObjectStore('handles');
      req.onsuccess = e => resolve(e.target.result);
      req.onerror   = e => reject(e);
    });
  }
  async storeHandle(handle) {
    const db = await this._openHandleDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('handles', 'readwrite');
      tx.objectStore('handles').put(handle, 'autosave');
      tx.oncomplete = resolve; tx.onerror = reject;
    });
  }
  async loadHandle() {
    try {
      const db = await this._openHandleDB();
      return new Promise((resolve) => {
        const tx  = db.transaction('handles', 'readonly');
        const req = tx.objectStore('handles').get('autosave');
        req.onsuccess = e => resolve(e.target.result || null);
        req.onerror   = () => resolve(null);
      });
    } catch { return null; }
  }
  async clearHandle() {
    try {
      const db = await this._openHandleDB();
      return new Promise((resolve) => {
        const tx = db.transaction('handles', 'readwrite');
        tx.objectStore('handles').delete('autosave');
        tx.oncomplete = resolve; tx.onerror = resolve;
      });
    } catch {}
  }
}
