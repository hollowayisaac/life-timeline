class Renderer {
  constructor(app) { this.app = app; }

  zoomBy(factor, pivotX) {
    const scroller = document.getElementById('tl-scroll');
    const midX     = (pivotX !== undefined) ? pivotX : scroller.clientWidth / 2;
    const canvasX  = midX + scroller.scrollLeft;
    const birth    = new Date(this.app.profile.dob);
    const dateAtCursor = birth.getTime() + (canvasX - PAD) / this.app.pxPerDay * MS_DAY;
    this.app.pxPerDay  = Math.max(0.05, Math.min(14, this.app.pxPerDay * factor));
    this.render();
    const newCanvasX    = PAD + (dateAtCursor - birth.getTime()) / MS_DAY * this.app.pxPerDay;
    scroller.scrollLeft = newCanvasX - midX;
  }

  zoomFit() {
    const today = new Date(); today.setHours(0,0,0,0);
    const birth = new Date(this.app.profile.dob);
    const days  = (today - birth) / MS_DAY;
    const w     = document.getElementById('tl-scroll').clientWidth || window.innerWidth - 252;
    this.app.pxPerDay = Math.max(0.05, (w - PAD * 2) / days);
    this.render();
  }

  render() {
    const { profile, activeCats, focusedId, showThumbs, store, pxPerDay } = this.app;
    const events = store.getAll();
    const canvas = document.getElementById('tl-canvas');
    canvas.innerHTML = '';

    const today     = new Date(); today.setHours(0,0,0,0);
    const birth     = new Date(profile.dob);
    const startMs   = birth.getTime();
    const endMs     = today.getTime();
    const totalDays = (endMs - startMs) / MS_DAY;
    const totalW    = Math.round(totalDays * pxPerDay) + PAD * 2;
    const xOf       = tsMs => PAD + (tsMs - startMs) / MS_DAY * pxPerDay;
    const pxPerYear = pxPerDay * 365.25;

    document.getElementById('tl-label').textContent =
      birth.getFullYear() + ' – ' + today.getFullYear() +
      '  (' + Math.floor(totalDays / 365.25) + ' yrs)';

    const vis   = events.filter(e => activeCats.has(e.cat));
    const spans = [...vis.filter(e => e.span)].sort((a,b) => ms(a.start)-ms(b.start));

    const thumbLaneH = showThumbs ? (THUMB_CARD_H + THUMB_GAP) : 0;
    const laneTotal  = SPAN_H + SPAN_G + thumbLaneH;

    // Pre-pass: count span lanes needed to set axisY before any DOM writes
    const previewEnds = [];
    spans.forEach(ev => {
      const x1 = xOf(ms(ev.start)), x2 = xOf(ms(ev.end));
      const w  = Math.max(x2-x1, 3);
      const itemsW = showThumbs && ev.items && ev.items.length
        ? ev.items.length * (THUMB_W + THUMB_GAP) + 4 : 0;
      let lane = previewEnds.length;
      for (let i=0; i<previewEnds.length; i++) { if (previewEnds[i]+5<=x1) { lane=i; break; } }
      previewEnds[lane] = x1 + Math.max(w, itemsW);
    });
    const axisY = Math.max(100, (previewEnds.length || 0) * laneTotal + 50);

    // Axis line
    const ax = el('div','axis'); ax.style.top = axisY+'px'; canvas.appendChild(ax);

    // Year / month marks
    let interval = 1;
    if      (pxPerYear < 28)  interval = 10;
    else if (pxPerYear < 56)  interval = 5;
    else if (pxPerYear < 100) interval = 2;
    const showMonths      = interval===1 && pxPerYear > 80;
    const showMonthLabels = interval===1 && pxPerYear > 200;

    for (let y = birth.getFullYear(); y <= today.getFullYear()+1; y += interval) {
      const x = xOf(new Date(y,0,1).getTime());
      if (x < 0 || x > totalW) continue;
      const isDec = y % 10 === 0;
      const mk = el('div','yr'+(isDec?' dec':''));
      mk.style.left = x+'px'; mk.style.top = axisY+'px';
      mk.innerHTML  = `<div class="yr-tick" style="height:${isDec?16:9}px"></div><div class="yr-lbl">${y}</div>`;
      canvas.appendChild(mk);
      if (showMonths) {
        for (let mo=1; mo<12; mo++) {
          const moMs = new Date(y, mo, 1).getTime();
          if (moMs <= startMs || moMs >= endMs) continue;
          const mx = xOf(moMs);
          if (mx < 0 || mx > totalW) continue;
          const mtick = el('div','mo-tick');
          mtick.style.cssText = `left:${mx}px;top:${axisY}px;height:5px;`;
          canvas.appendChild(mtick);
          if (showMonthLabels) {
            const mlbl = el('div','mo-lbl');
            mlbl.style.cssText = `left:${mx}px;top:${axisY+7}px;`;
            mlbl.textContent   = MONTHS[mo];
            canvas.appendChild(mlbl);
          }
        }
      }
    }

    // Birth marker
    const bm = el('div','birth-mk');
    bm.style.left = xOf(startMs)+'px'; bm.style.top = (axisY-22)+'px';
    bm.title = 'Born '+fmtDate(profile.dob,true); bm.textContent = '🌟';
    canvas.appendChild(bm);

    // Today marker
    const tm = el('div','today-mk');
    tm.style.left = xOf(endMs)+'px'; tm.style.top = (axisY-26)+'px';
    tm.innerHTML  = `<div class="today-lbl">Today</div><div class="today-line" style="height:72px"></div>`;
    canvas.appendChild(tm);

    // ── Span events ──────────────────────────────────────
    const laneEnd = [];
    spans.forEach(ev => {
      const cat = catOf(ev.cat);
      const x1  = xOf(ms(ev.start));
      const x2  = xOf(ms(ev.end));
      const w   = Math.max(x2-x1, 3);
      const itemsW = showThumbs && ev.items && ev.items.length
        ? ev.items.length * (THUMB_W + THUMB_GAP) + 4 : 0;
      const footprint = Math.max(w, itemsW);
      let lane = laneEnd.length;
      for (let i=0; i<laneEnd.length; i++) { if (laneEnd[i]+5<=x1) { lane=i; break; } }
      laneEnd[lane] = x1 + footprint;

      const barY    = axisY - SPAN_H - 4 - lane * laneTotal;
      const focused = ev.id === focusedId;

      const bar = el('div','ev-span'+(focused?' focused':'')+(ev.rough?' rough':''));
      bar.style.left       = x1+'px';
      bar.style.top        = barY+'px';
      bar.style.width      = w+'px';
      bar.style.background = cat.color+(ev.rough?'99':'cc');
      bar.style.color      = '#fff';
      bar.textContent      = ev.barLabel || ev.title;
      bar.title            = ev.title+(ev.rough?' (approximate)':'');
      if (focused) bar.style.boxShadow = `0 0 0 2px #fff3,0 0 18px ${cat.color}88`;
      bar.addEventListener('click', e => this.app.popover.show(ev.id, e));
      bar.addEventListener('contextmenu', e => {
        e.preventDefault(); e.stopPropagation(); this.app.popover.close();
        this.app.ctxMenu.show(this.app.modal.ctxItems(ev.id), e.clientX, e.clientY);
      });
      canvas.appendChild(bar);

      if (ev.rough) {
        const tilde = el('div');
        tilde.style.cssText = `position:absolute;left:${x1-10}px;top:${barY}px;font-size:.72rem;color:${cat.color};font-weight:700;pointer-events:none`;
        tilde.textContent = '~'; canvas.appendChild(tilde);
      }

      if (showThumbs && ev.items && ev.items.length) {
        const thumbY   = barY - THUMB_CARD_H - THUMB_GAP;
        const cardStep = THUMB_W + THUMB_GAP;
        ev.items.forEach((item, ti) => {
          const tx    = x1 + 2 + ti * cardStep;
          const th    = el('div','tl-thumb');
          th.style.cssText = `left:${tx}px;top:${thumbY}px;width:${THUMB_W}px;height:${THUMB_CARD_H}px;`;
          th.title = item.title+(item.creator?' · '+item.creator:'');
          const itype = itypeOf(item.type);
          const tag = el('div','th-tag');
          tag.textContent = itype.label;
          tag.style.cssText = `height:${THUMB_TAG}px;color:${cat.color};background:${cat.color}22;`;
          const imgWrap = el('div','th-img');
          imgWrap.style.height = THUMB_W+'px';
          if (item.imageUrl) {
            const img = document.createElement('img');
            img.src = item.imageUrl;
            img.onerror = () => { imgWrap.textContent = itype.icon; };
            imgWrap.appendChild(img);
          } else {
            imgWrap.textContent = itype.icon;
          }
          const lbl = el('div','th-lbl'); lbl.textContent = item.title;
          th.appendChild(tag); th.appendChild(imgWrap); th.appendChild(lbl);
          th.addEventListener('click', e => this.app.popover.show(ev.id, e));
          canvas.appendChild(th);
        });
      }
    });

    // ── Point events ─────────────────────────────────────
    const points   = [...vis.filter(e => !e.span)].sort((a,b) => ms(a.date)-ms(b.date));
    const ptEnd    = [];
    let maxPtDepth = 0;

    points.forEach(ev => {
      const cat     = catOf(ev.cat);
      const x       = xOf(ms(ev.date));
      const focused = ev.id === focusedId;

      let lane = ptEnd.length;
      for (let i=0; i<ptEnd.length; i++) { if (ptEnd[i]+8<=x) { lane=i; break; } }
      ptEnd[lane] = x + 68;

      const pinH = PIN_MIN + lane * PIN_STP;
      const dotY = axisY + 2;
      const totalPinDepth = pinH + 26 + (showThumbs && ev.items && ev.items.length ? PT_THUMB + 6 : 0);
      if (totalPinDepth > maxPtDepth) maxPtDepth = totalPinDepth;

      const dotCls      = 'ev-dot'+(ev.rough?' rough':'');
      const dotSt       = ev.rough ? `border-color:${cat.color};` : `background:${cat.color};border-color:var(--bg)`;
      const focusShadow = focused ? `box-shadow:0 0 0 3px ${cat.color}44` : '';

      const pt = el('div','ev-point'+(focused?' focused':''));
      pt.style.left = x+'px'; pt.style.top = dotY+'px';
      pt.innerHTML = `
        <div class="${dotCls}" style="${dotSt};${focusShadow}"></div>
        <div class="ev-pin" style="height:${pinH}px;background:${cat.color}66"></div>
        <div class="ev-lbl" style="border-color:${cat.color}44">${esc(ev.title)}${ev.rough?'<span style="color:'+cat.color+';margin-left:2px">~</span>':''}</div>
      `;

      if (showThumbs && ev.items && ev.items.length) {
        const row = el('div');
        row.style.cssText = 'display:flex;gap:2px;margin-top:4px;justify-content:center;flex-wrap:wrap;pointer-events:none;';
        ev.items.slice(0,3).forEach(item => {
          const chip = el('div');
          chip.style.cssText = `width:${PT_THUMB}px;height:${PT_THUMB}px;border-radius:3px;overflow:hidden;flex-shrink:0;background:var(--surface3);display:flex;align-items:center;justify-content:center;font-size:.9rem;border:1px solid rgba(255,255,255,.12);pointer-events:auto;cursor:pointer;`;
          chip.title = item.title+(item.creator?' · '+item.creator:'');
          if (item.imageUrl) {
            const img = document.createElement('img');
            img.src = item.imageUrl;
            img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
            img.onerror = () => { img.remove(); chip.textContent = itypeOf(item.type).icon; };
            chip.appendChild(img);
          } else {
            chip.textContent = itypeOf(item.type).icon;
          }
          chip.addEventListener('click', e => { e.stopPropagation(); this.app.popover.show(ev.id, e); });
          row.appendChild(chip);
        });
        pt.appendChild(row);
      }

      pt.addEventListener('click', e => this.app.popover.show(ev.id, e));
      pt.addEventListener('contextmenu', e => {
        e.preventDefault(); e.stopPropagation(); this.app.popover.close();
        this.app.ctxMenu.show(this.app.modal.ctxItems(ev.id), e.clientX, e.clientY);
      });
      canvas.appendChild(pt);
    });

    canvas.style.width  = totalW + 'px';
    canvas.style.height = Math.max(axisY + maxPtDepth + 40, 340) + 'px';

    if (!vis.length) {
      const h = el('div','empty-hint'); h.style.top = (axisY+55)+'px';
      h.innerHTML = '<h3>No events yet</h3><p>Click "+ Add Event" to add your first memory</p>';
      canvas.appendChild(h);
    }
  }
}
