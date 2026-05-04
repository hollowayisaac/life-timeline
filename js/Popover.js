class Popover {
  constructor(app) { this.app = app; }

  show(id, e) {
    const ev = this.app.store.getById(id); if (!ev) return;
    const cat = catOf(ev.cat);

    let dates;
    if (ev.span) {
      const s = fmtDate(ev.start,true), d = fmtDate(ev.end,true);
      dates = ev.barLabel ? `"${ev.barLabel}"  ·  ${s} – ${d}` : `${s} – ${d}`;
    } else {
      dates = fmtDate(ev.date,true);
    }

    let itemsHtml = '';
    if (ev.items && ev.items.length) {
      const cards = ev.items.map(item => {
        const t = itypeOf(item.type);
        const picContent = item.imageUrl
          ? `<img src="${esc(item.imageUrl)}" onerror="this.parentElement.innerHTML='${t.icon}'">`
          : t.icon;
        const tagsHtml = (item.tags||[]).length
          ? `<div class="pop-item-tags">${item.tags.map(tg=>`<span class="item-tag">${esc(tg)}</span>`).join('')}</div>`
          : '';
        return `<div class="pop-item-card">
          <div class="pic">${picContent}</div>
          <div class="pic-title">${esc(item.title)}</div>
          ${item.creator ? `<div class="pic-sub">${esc(item.creator)}</div>` : ''}
          ${tagsHtml}
        </div>`;
      }).join('');
      itemsHtml = `<div class="pop-items">${cards}</div>`;
    }

    const isFocused = this.app.focusedId === ev.id;
    document.getElementById('pop-body').innerHTML = `
      <div class="pop-badges">
        <div class="pop-badge" style="background:${cat.color}28;color:${cat.color}">${cat.icon} ${cat.label}</div>
        ${ev.rough ? '<div class="pop-rough-badge">~ approximate</div>' : ''}
      </div>
      <div class="pop-title">${esc(ev.title)}</div>
      <div class="pop-dates">${esc(dates)}</div>
      ${ev.notes ? `<div class="pop-notes">${esc(ev.notes)}</div>` : ''}
      ${itemsHtml}
      <div class="pop-actions">
        <button class="btn btn-secondary btn-sm" onclick="openModal('${ev.id}');closePop()">Edit</button>
        <button class="btn btn-ghost btn-sm" onclick="focusEvent('${ev.id}');closePop()">${isFocused?'Unfocus':'Focus'}</button>
      </div>
    `;

    const pop = document.getElementById('popover'); pop.classList.add('open');
    const pw = 296, ph = 260 + (ev.items && ev.items.length ? 100 : 0);
    let left = e.clientX+14, top = e.clientY-10;
    if (left+pw > window.innerWidth-8)  left = e.clientX-pw-14;
    if (top+ph  > window.innerHeight-8) top  = window.innerHeight-ph-8;
    if (top < 8) top = 8;
    pop.style.left = left+'px'; pop.style.top = top+'px';
    e.stopPropagation();
  }

  close() { document.getElementById('popover').classList.remove('open'); }
}
