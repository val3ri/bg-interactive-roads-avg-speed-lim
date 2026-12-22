// Diagram view: one straight line per road with its sections in order, generated from the section coordinates.
// Section lengths are to scale (short ones are widened so they can be read and tapped); everything between them is not.
(function () {
// Road ends are only labels and the direction in which the sections are ordered: [name bg, name en, lat, lng]
const ROADS = [
  { match: /^АМ Тракия/, code: 'A1', from: ['София', 'Sofia', 42.65, 23.4], to: ['Бургас', 'Burgas', 42.52, 27.4] },
  { match: /^АМ Хемус/, code: 'A2', from: ['София', 'Sofia', 42.7, 23.4], to: ['Варна', 'Varna', 43.22, 27.85] },
  { match: /^АМ Струма/, code: 'A3', from: ['София', 'Sofia', 42.7, 23.25], to: ['Кулата', 'Kulata', 41.39, 23.36] },
  { match: /^АМ Марица/, code: 'A4', from: ['Оризово', 'Orizovo', 42.21, 25.17], to: ['Капитан Андреево', 'Kapitan Andreevo', 41.72, 26.32] },
  { match: /^АМ Европа/, code: 'A6', from: ['Калотина', 'Kalotina', 43.0, 22.87], to: ['София', 'Sofia', 42.71, 23.42] },
  { match: /^I-1 /, code: 'I-1', from: ['Видин', 'Vidin', 43.99, 22.87], to: ['Кулата', 'Kulata', 41.39, 23.36] },
  { match: /^I-2 /, code: 'I-2', from: ['Русе', 'Ruse', 43.85, 25.97], to: ['Варна', 'Varna', 43.21, 27.91] },
  { match: /^I-3 /, code: 'I-3', from: ['Бяла', 'Byala', 43.47, 25.74], to: ['Ботевград', 'Botevgrad', 42.9, 23.79] },
  { match: /^I-4 /, code: 'I-4', from: ['Ябланица', 'Yablanitsa', 43.03, 24.1], to: ['Шумен', 'Shumen', 43.27, 26.92] },
  { match: /^I-5 /, code: 'I-5', from: ['Русе', 'Ruse', 43.85, 25.97], to: ['Маказа', 'Makaza', 41.27, 25.42] },
  { match: /^I-8 /, code: 'I-8', from: ['Калотина', 'Kalotina', 43.0, 22.87], to: ['Капитан Андреево', 'Kapitan Andreevo', 41.72, 26.32] },
  { match: /^II-55 /, code: 'II-55', from: ['Дебелец', 'Debelets', 43.04, 25.62], to: ['Свиленград', 'Svilengrad', 41.77, 26.2] },
];
const MIN_SECTION = 52; // px, enough for the length and a finger
const GAP = 40; // px, the same for every stretch between sections, because it is not to scale

const SAME_PLACE_KM = 0.6;
function distanceKm([lat1, lng1], [lat2, lng2]) {
  const k = Math.cos((lat1 + lat2) / 2 * Math.PI / 180);
  return Math.hypot(lat2 - lat1, (lng2 - lng1) * k) * 111.2;
}

// Groups the sections by road and puts them in driving order from the first to the second end
function buildLines(roads) {
  const groups = new Map();
  roads.forEach(r => {
    const known = ROADS.findIndex(d => d.match.test(r.name));
    const key = known >= 0 ? known : r.road;
    if (!groups.has(key)) groups.set(key, { ...(ROADS[known] || { code: r.road }), order: known >= 0 ? known : ROADS.length, name: r.road, sections: [] });
    groups.get(key).sections.push(r);
  });
  return [...groups.values()].sort((a, b) => a.order - b.order).map(line => {
    const from = line.from ? line.from.slice(2) : [0, 0], to = line.to ? line.to.slice(2) : [0, 1]; // unknown road: west to east
    const along = ([lat, lng]) => (lat - from[0]) * (to[0] - from[0]) + (lng - from[1]) * (to[1] - from[1]) * .53; // .53 = cos²(43°)
    const sections = line.sections.map(road => {
      const points = [road.startPoint, road.endPoint].sort((a, b) => along(a.coordinates) - along(b.coordinates));
      return { road, first: points[0], last: points[1] };
    }).sort((a, b) => along(a.first.coordinates) + along(a.last.coordinates) - along(b.first.coordinates) - along(b.last.coordinates));
    sections.forEach((s, i) => { s.joined = i > 0 && distanceKm(sections[i - 1].last.coordinates, s.first.coordinates) < SAME_PLACE_KM; });
    return { ...line, sections };
  });
}

window.createRoadSchema = function ({ root, total, jump, roads, t, english, pointName, badge, fmtKm, onSelect, onHover }) {
  const lines = buildLines(roads);
  const count = (key, n) => t(`schema.${key}${n === 1 ? 'One' : 'Many'}`, { n });
  const code = line => (english ? line.code : line.code.replace('A', 'А')); // Cyrillic А on Bulgarian signs
  const codeClass = line => `s-code s-${/^A/.test(line.code) ? 'highway' : 'main'}`;
  const end = e => (e ? e[english ? 1 : 0] : '');

  root.innerHTML = lines.map((line, i) => {
    const limits = [...new Set(line.sections.map(s => s.road.speedLimit))];
    const node = p => `<span class="s-node"><span>${pointName(p)}</span></span>`;
    const gap = '<span class="s-gap" aria-hidden="true"></span>';
    const section = ({ road: r, first, last }) => `<button type="button" class="s-section${r.pending ? ' s-pending' : ''}" data-id="${r.id}" style="--km:${r.distance};--color:var(${r.color})"
        aria-label="${line.name}, ${pointName(first)} - ${pointName(last)}, ${fmtKm(r.distance)} ${t('units.km')}, ${r.speedLimit} ${t('units.speed')}${r.pending ? `, ${t('legend.pending')}` : r.isNew ? `, ${t('legend.fresh')}` : ''}">
        <span class="s-info"><b>${fmtKm(r.distance)} <small>${t('units.km')}</small></b>${limits.length > 1 ? `<small>${r.speedLimit} ${t('units.speed')}</small>` : ''}${badge(r)}</span></button>`;
    // The name without the code: "АМ Тракия", "Trakia Motorway"; first-class roads have only a code
    const name = line.name === line.code ? '' : line.name.replace(`${line.code} `, '');
    return `
    <section class="s-road" data-line="${i}" tabindex="-1" aria-label="${line.name}">
      <header>
        <span class="${codeClass(line)}">${code(line)}</span>
        <span class="s-title">${name ? `<b>${name}</b>` : ''}<span>${line.from ? `${end(line.from)} → ${end(line.to)} · ` : ''}<span class="s-count"></span></span></span>
        ${limits.length === 1 ? `<span class="s-limit" role="img" aria-label="${limits[0]} ${t('units.speed')}">${limits[0]}</span>` : ''}
      </header>
      <div class="s-track">
        <span class="s-end" aria-hidden="true"><span>${end(line.from)}</span></span>
        ${line.sections.map((s, n) => (s.joined ? '' : (n ? gap : '') + node(s.first)) + section(s) + node(s.last)).join('')}
        <span class="s-end s-end-last" aria-hidden="true"><span>${end(line.to)}</span></span>
      </div>
    </section>`;
  }).join('');

  jump.setAttribute('aria-label', t('schema.jump'));
  jump.innerHTML = lines.map((line, i) => `<button type="button" data-line="${i}" aria-label="${t('schema.jump')} ${line.name}"><span class="${codeClass(line)}">${code(line)}</span></button>`).join('');
  const cards = [...root.querySelectorAll('.s-road')];
  jump.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const card = cards[b.dataset.line];
    card.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    card.focus({ preventScroll: true });
  });

  const buttons = new Map([...root.querySelectorAll('.s-section')].map(b => [b.dataset.id, b]));
  root.addEventListener('click', e => { const b = e.target.closest('.s-section'); if (b) onSelect(b.dataset.id); });
  ['mouseover', 'mouseout'].forEach(type => root.addEventListener(type, e => {
    const b = e.target.closest('.s-section');
    if (b) onHover(b.dataset.id, type === 'mouseover');
  }));

  const tracks = [...root.querySelectorAll('.s-track')];
  // Wide screens: horizontal lines, all with the scale at which the longest road fits. Otherwise vertical lines.
  function layout() {
    const width = root.clientWidth;
    if (!width) return;
    const horizontal = width >= 720;
    root.classList.toggle('s-horizontal', horizontal);
    root.classList.toggle('s-vertical', !horizontal);
    if (!horizontal) { root.style.setProperty('--scale', 2.2); tracks.forEach(el => { el.style.marginRight = ''; }); return; }
    const fits = scale => [...root.querySelectorAll('.s-road')].every((el, i) => {
      if (el.hidden) return true;
      const { sections } = lines[i];
      const ends = [...el.querySelectorAll('.s-end')].reduce((sum, e) => sum + e.offsetWidth, 0);
      const gaps = sections.slice(1).filter(s => !s.joined).length * GAP;
      return ends + gaps + sections.reduce((sum, s) => sum + Math.max(MIN_SECTION, s.road.distance * scale), 0) <= width - 40;
    });
    let scale = 4;
    while (scale > 1 && !fits(scale)) scale -= .05;
    root.style.setProperty('--scale', scale.toFixed(2));
    tracks.forEach(el => { // room for a long slanted name at the end of the line
      const names = el.querySelectorAll('.s-node > span'), width = names[names.length - 1].offsetWidth;
      el.style.marginRight = `${Math.max(0, Math.round(width * .85 + 8 - el.lastElementChild.offsetWidth))}px`;
    });
  }

  return {
    layout,
    // Roads without a match disappear, other sections of the remaining roads stay as faint context
    update({ matches, selectedId }) {
      cards.forEach((el, i) => {
        const all = lines[i].sections.length, shown = lines[i].sections.filter(s => matches(s.road)).length;
        el.hidden = jump.children[i].hidden = !shown;
        el.querySelector('.s-count').textContent = shown === all ? count('section', all) : t('schema.shown', { n: shown, sections: count('section', all) });
      });
      const found = roads.filter(matches), pending = found.filter(r => r.pending).length, active = found.length - pending;
      const parts = { active: count('active', active), pending: count('pending', pending) };
      const text = !found.length ? t('panel.noResults')
        : t('schema.total', { sections: count('section', found.length), roads: count('road', cards.filter(el => !el.hidden).length) })
          + (pending ? ` · ${active ? t('schema.split', parts) : parts.pending}` : '');
      if (total.textContent !== text) total.textContent = text;
      roads.forEach(r => {
        const b = buttons.get(r.id), on = matches(r);
        b.classList.toggle('s-off', !on);
        b.disabled = !on;
        b.classList.toggle('s-selected', r.id === selectedId);
        b.setAttribute('aria-pressed', r.id === selectedId);
      });
      root.classList.toggle('s-has-selection', Boolean(selectedId));
    },
    highlight(id, on) { buttons.get(id).classList.toggle('s-hover', on); },
    reveal(id) {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      buttons.get(id).scrollIntoView({ block: 'center', inline: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    },
    focus(id) { buttons.get(id).focus({ preventScroll: true }); },
  };
};
})();
