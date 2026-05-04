class EventStore {
  constructor() { this.events = []; }
  getAll()        { return this.events; }
  getById(id)     { return this.events.find(e => e.id === id); }
  setAll(events)  { this.events = events; }
  add(data)       { this.events.push({ id: uid(), ...data }); }
  update(id, data) {
    const i = this.events.findIndex(e => e.id === id);
    if (i !== -1) this.events[i] = { ...this.events[i], ...data };
  }
  remove(id) { this.events = this.events.filter(e => e.id !== id); }
}
