// Statistics page: table and growth charts, calculated from roads-data-cached.js. Pending sections are not counted.
// The two measures have separate charts with a shared time axis.
(function () {
  const { t, currentLanguage } = window.AppI18n;
  const km = t('units.km');
  const T = window.RoadData.ROAD_TRACKS;
  const byDate = {};
  [...T.highways, ...T.mainRoads, ...(T.secondaryRoads || [])].filter(r => r.status !== 'pending').forEach(r => {
    const k = r.active_since || 'Unknown';
    (byDate[k] = byDate[k] || { n: 0, km: 0 }).n++; byDate[k].km += r.distance;
  });
  const time = d => { const [y, m, day] = d.split('-').map(Number); return new Date(y, m - 1, day).getTime(); };
  const fmtDate = d => { if (d === 'Unknown') return d; const [y, m, day] = d.split('-').map(Number); return `${String(day).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`; };
  const fmt = (n, dec) => n.toLocaleString(currentLanguage === 'en' ? 'en-GB' : 'bg-BG', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: false });
  let n = 0, total = 0;
  const rows = Object.keys(byDate).sort((a, b) => a === 'Unknown' ? 1 : b === 'Unknown' ? -1 : time(a) - time(b))
    .map(d => { n += byDate[d].n; total += byDate[d].km; return { d, dn: byDate[d].n, dkm: byDate[d].km, n, km: total }; });
  document.getElementById('statistics-table-body').innerHTML = rows.map(r =>
    `<tr><td>${fmtDate(r.d)}</td><td>${r.dn}</td><td>${fmt(r.dkm, 2)}</td><td>${r.n}</td><td>${fmt(r.km, 2)}</td></tr>`).join('');

  const pts = rows.filter(r => r.d !== 'Unknown').map(r => ({ ...r, t: time(r.d) }));
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t;
  const charts = [
    { el: document.getElementById('chart-km'), key: 'km', name: 'pages.statistics.cumulativeKm', step: 100, val: v => `${fmt(v, 2)} ${km}`, end: v => fmt(v, 1) },
    { el: document.getElementById('chart-n'), key: 'n', name: 'pages.statistics.cumulativeSections', step: 10, val: v => String(v), end: v => String(v) },
  ];
  const H = 170, M = { l: 34, r: 44, t: 14, b: 22 };
  // Smooth monotone curve (Fritsch-Carlson): passes exactly through the points and never dips or overshoots between them
  function smooth(P) {
    const n = P.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) {
      if (i === 0 || i === n - 1) { m.push(d[i === 0 ? 0 : n - 2]); continue; }
      const h0 = P[i][0] - P[i - 1][0], h1 = P[i + 1][0] - P[i][0];
      m.push(d[i - 1] * d[i] <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d[i - 1] + (h1 + 2 * h0) / d[i]));
    }
    let s = `M${P[0][0]},${P[0][1]}`;
    for (let i = 0; i < n - 1; i++) {
      const h = (P[i + 1][0] - P[i][0]) / 3;
      s += `C${P[i][0] + h},${P[i][1] + m[i] * h} ${P[i + 1][0] - h},${P[i + 1][1] - m[i + 1] * h} ${P[i + 1][0]},${P[i + 1][1]}`;
    }
    return s;
  }
  function draw(c) {
    const W = c.el.clientWidth, max = Math.ceil(pts[pts.length - 1][c.key] / c.step) * c.step;
    const x = at => M.l + (at - t0) / (t1 - t0) * (W - M.l - M.r), y = v => H - M.b - v / max * (H - M.t - M.b);
    const line = smooth(pts.map(p => [x(p.t), y(p[c.key])]));
    const ticks = []; for (let v = 0; v <= max; v += c.step) ticks.push(v);
    const months = []; const d = new Date(t0); d.setDate(1); d.setMonth(d.getMonth() + 1);
    for (; d.getTime() <= t1; d.setMonth(d.getMonth() + 1)) months.push(new Date(d));
    const every = Math.ceil(months.length * 46 / (W - M.l - M.r));
    const last = pts[pts.length - 1];
    c.x = x;
    c.el.querySelector('svg')?.remove(); c.el.querySelector('.tip')?.remove();
    c.el.insertAdjacentHTML('beforeend', `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t(c.name)}: ${c.val(last[c.key])} ${t('pages.statistics.chartSummary', { date: fmtDate(last.d) })}">
      <defs><linearGradient id="fade-${c.key}" x1="0" y1="0" x2="0" y2="1"><stop class="fade-a" offset="0"/><stop class="fade-b" offset="1"/></linearGradient></defs>
      ${ticks.map(v => `<line class="grid" x1="${M.l}" x2="${W - M.r}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${M.l - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      ${months.filter((_, i) => i % every === 0).map(m => `<text class="axis" x="${x(m.getTime())}" y="${H - 5}" text-anchor="middle">${String(m.getMonth() + 1).padStart(2, '0')}.${String(m.getFullYear()).slice(2)}</text>`).join('')}
      <path class="area" fill="url(#fade-${c.key})" d="${line}V${y(0)}H${x(t0)}Z"/><path class="line" d="${line}"/><line class="cross" y1="${M.t}" y2="${H - M.b}"/>
      ${pts.map(p => `<circle class="dot" cx="${x(p.t)}" cy="${y(p[c.key])}" r="${W < 420 ? 3.5 : 4.5}"/>`).join('')}
      <text class="last" x="${x(t1) + 8}" y="${y(last[c.key]) + 4}">${c.end(last[c.key])}</text></svg><div class="tip"></div>`);
  }
  const hide = () => charts.forEach(c => { c.el.querySelector('.cross').style.visibility = c.el.querySelector('.tip').style.visibility = 'hidden'; });
  function show(src, e) {
    const mx = e.clientX - src.el.getBoundingClientRect().left;
    const p = pts.reduce((a, b) => Math.abs(src.x(b.t) - mx) < Math.abs(src.x(a.t) - mx) ? b : a);
    charts.forEach(c => { // one cursor for both charts
      const X = c.x(p.t), cr = c.el.querySelector('.cross'), tip = c.el.querySelector('.tip');
      cr.setAttribute('x1', X); cr.setAttribute('x2', X); cr.style.visibility = 'visible';
      tip.innerHTML = `<b>${c.val(p[c.key])}</b>${fmtDate(p.d)}`; tip.style.visibility = 'visible';
      tip.style.left = Math.max(0, Math.min(c.el.clientWidth - tip.offsetWidth, X > c.el.clientWidth / 2 ? X - tip.offsetWidth - 10 : X + 10)) + 'px';
      tip.style.top = (H - M.b - tip.offsetHeight - 6) + 'px';
    });
  }
  charts.forEach(c => {
    draw(c);
    c.el.addEventListener('pointermove', e => show(c, e)); c.el.addEventListener('pointerdown', e => show(c, e));
    c.el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
  });
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; charts.forEach(draw); } });
})();
