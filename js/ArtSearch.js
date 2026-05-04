class ArtSearch {
  constructor() { this._abort = null; }

  async search(selItype) {
    const title   = document.getElementById('it-title').value.trim();
    const creator = document.getElementById('it-sub').value.trim();
    const query   = [title, creator].filter(Boolean).join(' ');
    if (!query) { alert('Enter a title to search.'); return; }

    if (this._abort) this._abort.abort();
    this._abort = new AbortController();
    const { signal } = this._abort;

    const res = document.getElementById('art-results');
    res.innerHTML = '<div class="art-loading">Searching…</div>';

    try {
      if (selItype === 'album' || selItype === 'song') {
        const entity = selItype === 'song' ? 'musicTrack' : 'album';
        const data   = await this._fetchJ(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=${entity}&limit=6`, signal);
        this._populate((data.results||[]).map(r => ({
          art:  (r.artworkUrl100||'').replace('100x100bb','400x400bb'),
          name: r.collectionName || r.trackName || '',
          sub:  r.artistName || '',
        })), res);
      } else if (selItype === 'movie') {
        const data = await this._fetchJ(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=movie&entity=movie&limit=6`, signal);
        this._populate((data.results||[]).map(r => ({
          art:  (r.artworkUrl100||'').replace('100x100bb','400x400bb'),
          name: r.trackName || '',
          sub:  String(r.releaseDate||'').slice(0,4) || r.primaryGenreName || '',
        })), res);
      } else if (selItype === 'tv') {
        const data = await this._fetchJ(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`, signal);
        this._populate((data||[]).slice(0,6).map(r => ({
          art:  r.show.image ? r.show.image.medium : '',
          name: r.show.name || '',
          sub:  r.show.network ? r.show.network.name : (r.show.webChannel ? r.show.webChannel.name : ''),
        })), res);
      } else if (selItype === 'book') {
        const data = await this._fetchJ(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=8&fields=title,author_name,cover_i`, signal);
        this._populate((data.docs||[]).filter(d => d.cover_i).slice(0,6).map(d => ({
          art:  `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg`,
          name: d.title || '',
          sub:  (d.author_name||[]).slice(0,2).join(', '),
        })), res);
      }
    } catch(e) {
      if (e.name !== 'AbortError')
        res.innerHTML = '<div class="art-none">Search failed — check your connection.</div>';
    }
  }

  _populate(items, res) {
    if (!items.length) { res.innerHTML = '<div class="art-none">No results found.</div>'; return; }
    res.innerHTML = '';
    items.forEach(({ art, name, sub }) => {
      const card = el('div','art-card');
      if (art) {
        const img = document.createElement('img');
        img.src = art; img.onerror = () => img.remove();
        card.appendChild(img);
      } else {
        const ph = el('div');
        ph.style.cssText = 'width:62px;height:62px;background:var(--surface3);border-radius:5px;margin:0 auto';
        card.appendChild(ph);
      }
      const nm = el('div','ac-name'); nm.textContent = name; card.appendChild(nm);
      const sb = el('div','ac-sub');  sb.textContent = sub;  card.appendChild(sb);
      card.addEventListener('click', () => {
        document.getElementById('it-title').value = name;
        document.getElementById('it-sub').value   = sub;
        if (art) { document.getElementById('it-img').value = art; previewImg(); }
        res.innerHTML = '';
      });
      res.appendChild(card);
    });
  }

  async _fetchJ(url, signal) {
    const r = await fetch(url, signal ? { signal } : undefined);
    return r.json();
  }
}
