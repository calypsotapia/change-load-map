/* The page. The rules it follows are in load.js. */
{
const $ = i => document.getElementById(i), L = window.Load;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const show = (d, year) => new Date(d * 864e5).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...(year && { year: 'numeric', weekday: 'long', month: 'long' }) });
const many = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

const SAMPLE = `type,name,date,end,audiences
change,New travel form,2027-01-25,,Travelers; Department admins
change,Mobile approvals,2027-02-08,,Approvers
change,New expense categories,2027-03-01,,Department admins
change,Card application,2027-03-08,,Travelers
change,Purchasing sign-in,2027-03-15,,Department admins; Approvers
change,Budget report redesign,2027-03-22,,Department admins; Budget managers
change,Fund balance view,2027-04-19,,Faculty; Budget managers
change,Visitor payments,2027-05-03,,Department admins
deadline,Grant reports due,2027-04-01,,Department admins; Budget managers
closed,Spring break,2027-04-05,2027-04-09,`;
const SAMPLE_TITLE = 'Sample plan for an invented college, spring 2027';

let items = [], title = '', picked = null, rules = { ...L.DEFAULTS }, order = [], span = [0, 1], startWarnings = 0;
const pct = d => (d - span[0]) / (span[1] - span[0]) * 100;

function load(newItems, newTitle) {
  items = newItems; title = newTitle;
  startWarnings = L.warnings(items, rules).length;
  /* Busiest audiences first. The order then stays put, so rows don't jump while you drag. */
  const peak = a => Math.max(...L.changesFor(items, a).map(x => L.loadOn(items, a, x.day, rules)));
  order = L.audiencesOf(items).sort((a, b) => peak(b) - peak(a) || L.changesFor(items, b).length - L.changesFor(items, a).length);
  const days = items.flatMap(x => [x.day, x.end]), first = new Date(Math.min(...days) * 864e5), last = new Date(Math.max(...days) * 864e5);
  span = [Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1) / 864e5, Date.UTC(last.getUTCFullYear(), last.getUTCMonth() + 1, 1) / 864e5];
  if (span[1] - span[0] < 85) span[1] = span[0] + 92;
  const w = L.warnings(items, rules)[0];
  picked = w ? w.ids[w.ids.length - 1] : items.find(x => x.type === 'change').id;
  $('csv').value = L.toCSV(items);
  draw();
  const dot = document.querySelector('.dot[aria-pressed=true]'), box = $('chart').parentElement;
  if (dot) box.scrollLeft = Math.max(0, dot.offsetLeft - 60);
}

const pen = document.createElement('canvas').getContext('2d');
function draw() {
  const warn = L.warnings(items, rules), hotIds = new Set(warn.flatMap(w => w.ids)), hotRows = new Set(warn.map(w => w.audience));
  const phone = innerWidth <= 760, width = Math.max($('chart').parentElement.clientWidth, phone ? 700 : 820) - (phone ? 116 : 176);
  pen.font = '700 15px "Alegreya Sans", Candara, sans-serif';
  const months = []; for (let d = new Date(span[0] * 864e5); d / 864e5 < span[1]; d.setUTCMonth(d.getUTCMonth() + 1)) months.push(d / 864e5);
  const every = Math.ceil(months.length / 12);
  const closures = items.filter(x => x.type === 'closed');

  const rows = order.map(a => {
    const list = L.changesFor(items, a), due = items.filter(x => x.type === 'deadline' && x.audiences.includes(a));
    /* Shading: the count only changes when a change arrives or its window ends. */
    const cuts = [...new Set([span[0], span[1], ...list.flatMap(x => [x.day, x.day + rules.window])])].filter(d => d >= span[0] && d <= span[1]).sort((p, q) => p - q);
    const shade = cuts.slice(0, -1).map((d, i) => { const n = L.loadOn(items, a, d, rules); return n ? `<i class="${n > rules.limit ? 'l3' : n > 1 ? 'l2' : 'l1'}" style="left:${pct(d)}%;width:${pct(cuts[i + 1]) - pct(d)}%"></i>` : ''; }).join('');
    /* Lanes keep labels from covering each other. Up to six changes, each keeps its own line, so nothing jumps while you drag. */
    const lanes = [], home = [...list].sort((p, q) => p.was - q.was || p.id - q.id);
    const dots = list.map(x => {
      const px = pct(x.day) / 100 * width, w = pen.measureText(x.name).width + 42, flip = px + w > width && px > w, from = flip ? px + 12 - w : px - 12, to = from + w;
      let lane = list.length <= 6 ? home.indexOf(x) : lanes.findIndex(l => l.every(([s, e]) => to < s || from > e)); if (lane < 0) lane = lanes.length; while (lanes.length <= lane) lanes.push([]); lanes[lane].push([from, to]);
      const top = 8 + lane * 34, pos = flip ? `right:calc(${100 - pct(x.day)}% - 12px)` : `left:calc(${pct(x.day)}% - 12px)`;
      return (x.day !== x.was ? `<span class="ghost" style="left:calc(${pct(x.was)}% - 8px);top:${top + 9}px"></span>` : '')
        + `<button type="button" class="dot${flip ? ' left' : ''}${hotIds.has(x.id) ? ' warn' : ''}" data-id="${x.id}" data-a="${esc(a)}" aria-pressed="${x.id === picked}" aria-label="${esc(`${x.name}, ${show(x.day)}${hotIds.has(x.id) ? ', needs a second look' : ''}`)}" style="top:${top}px;${pos}">${esc(x.name)}</button>`;
    }).join('');
    const lines = due.map(d => `<i class="due" style="left:${pct(d.day)}%"></i><span class="dname" style="${pct(d.day) > 65 ? `right:calc(${100 - pct(d.day)}% + 7px)` : `left:calc(${pct(d.day)}% + 8px)`}">${esc(d.name)}, ${show(d.day)}</span>`).join('');
    const mine = warn.find(w => w.audience === a && w.rule === 'crowded'), late = warn.find(w => w.audience === a && w.rule === 'deadline');
    const sub = mine ? `${many(mine.count, 'change')} in ${many(mine.days, 'day')}` : late ? 'Close to a deadline' : many(list.length, 'change');
    return `<div class="row${hotRows.has(a) ? ' hot' : ''}"><h3>${esc(a)}<small>${sub}</small></h3><div class="track" data-track style="min-height:${Math.max(1, lanes.length) * 34 + 16 + (due.length ? 20 : 0)}px">${shade}${closures.map(c => `<i class="shut" title="${esc(c.name)}" style="left:${pct(c.day)}%;width:${pct(c.end + 1) - pct(c.day)}%"></i>`).join('')}${months.map(m => `<i class="mon" style="left:${pct(m)}%"></i>`).join('')}${lines}${dots}</div></div>`;
  }).join('');
  $('chart').innerHTML = `<div class="months"><b></b><div>${months.map((m, i) => i % every ? '' : `<span style="left:${pct(m)}%">${new Date(m * 864e5).toLocaleDateString('en-US', { timeZone: 'UTC', month: months.length > 8 ? 'short' : 'long' })}</span>`).join('')}</div></div>${rows}`;

  const top = warn.filter(w => w.rule === 'crowded').sort((a, b) => b.count - a.count)[0], moved = items.filter(x => x.day !== x.was);
  $('finding').textContent = top ? `${top.audience}: ${many(top.count, 'change')} in ${many(top.days, 'day')}` : warn.length ? 'Every group is within its limit, but some dates need a second look' : 'Every group is within the limit you set';
  $('plan').textContent = title;
  $('count').textContent = warn.length ? `${warn.length} timing ${warn.length === 1 ? 'warning' : 'warnings'}${moved.length ? `, ${startWarnings} at the start` : ''}` : `No timing warnings${moved.length && startWarnings ? `, down from ${startWarnings}` : ''}`;
  $('reset').disabled = !moved.length;
  const best = L.bestMove(items, rules), it = best && items.find(x => x.id === best.id);
  $('calm').hidden = !best && !startWarnings; $('calm').classList.toggle('done', !best); /* keep its space so the chart doesn't jump */
  if (best) { $('calm').textContent = `Try ${it.name} on ${show(best.day)}`; $('calm').dataset.day = best.day; $('calm').dataset.id = best.id; }
  $('overkey').textContent = `More than ${rules.limit}`;
  detail(warn);
}

const say = w => w.rule === 'crowded' ? `${w.audience}: ${many(w.count, 'change')} in ${many(w.days, 'day')}.`
  : w.rule === 'deadline' ? (w.gap ? `It lands ${many(w.gap, 'day')} before "${w.deadline}" for ${w.audience}.` : `It lands on the day of "${w.deadline}" for ${w.audience}.`)
  : `It lands during "${w.closure}."`;

function detail(warn) {
  const x = items.find(i => i.id === picked), mine = warn.filter(w => w.ids.includes(x.id)), moved = x.day - x.was;
  const calm = mine.length ? L.calmerDate(items, x.id, rules) : null;
  const focus = document.activeElement?.id;
  $('detail').innerHTML = `<h2>${esc(x.name)}</h2>
    <p class="when">${show(x.day, true)}${moved ? `, ${many(Math.abs(moved), 'day')} ${moved > 0 ? 'later' : 'earlier'} than planned` : ''}</p>
    <p>Who it affects: ${esc(x.audiences.join(', '))}</p>
    ${mine.length ? `<ul>${mine.map(w => `<li>${esc(say(w))}</li>`).join('')}</ul>` : '<p>This date works within the limits you set.</p>'}
    ${mine.length ? (calm === null ? '<p>Moving this change won\'t resolve every warning by itself. Take a look at the others around the same time.</p>' : `<p>The closest weekday that resolves this without creating a new warning is ${show(calm)}.</p><div class="acts"><button type="button" id="use" data-day="${calm}">Use ${show(calm)}</button></div>`) : ''}
    <label for="when">Pick a date<input type="date" id="when" value="${L.toISO(x.day)}" min="${L.toISO(span[0])}" max="${L.toISO(span[1] - 1)}"></label>`;
  if (focus === 'when') $('when').focus({ preventScroll: true });
}

function move(id, day) {
  const x = items.find(i => i.id === id); if (!x || Number.isNaN(day)) return;
  if (day >= span[1] && day < span[1] + 60) { const e = new Date(day * 864e5); span[1] = Date.UTC(e.getUTCFullYear(), e.getUTCMonth() + 1, 1) / 864e5; }
  x.day = x.end = Math.min(span[1] - 1, Math.max(span[0], day)); draw(); $('csv').value = L.toCSV(items);
}
const refocus = (id, a) => [...document.querySelectorAll('.dot')].find(d => +d.dataset.id === id && d.dataset.a === a)?.focus({ preventScroll: true });

/* Moving a dot */
let drag = null;
$('chart').addEventListener('pointerdown', e => {
  const dot = e.target.closest('.dot'); if (!dot || e.button) return;
  const id = +dot.dataset.id, x = items.find(i => i.id === id);
  drag = { id, a: dot.dataset.a, x: e.clientX, day: x.day, scale: (span[1] - span[0]) / dot.closest('[data-track]').clientWidth };
  if (picked !== id) { picked = id; draw(); }
});
addEventListener('pointermove', e => { if (!drag) return; const day = drag.day + Math.round((e.clientX - drag.x) * drag.scale); if (day !== items.find(i => i.id === drag.id).day) move(drag.id, day); });
const drop = () => { if (drag) { const d = drag; drag = null; refocus(d.id, d.a); } };
addEventListener('pointerup', drop); addEventListener('pointercancel', () => drag = null);
$('chart').addEventListener('click', e => { const d = e.target.closest('.dot'); if (d && picked !== +d.dataset.id) { const a = d.dataset.a; picked = +d.dataset.id; draw(); refocus(picked, a); } });
$('chart').addEventListener('keydown', e => {
  const d = e.target.closest('.dot'), by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || !by) return;
  e.preventDefault(); const id = +d.dataset.id, a = d.dataset.a; picked = id; move(id, items.find(i => i.id === id).day + by * (e.shiftKey ? 7 : 1)); refocus(id, a);
});
$('calm').addEventListener('click', e => { const { id, day } = e.currentTarget.dataset; picked = +id; move(picked, +day); $('reset').focus({ preventScroll: true }); });
$('detail').addEventListener('click', e => { if (e.target.id === 'use') { move(picked, +e.target.dataset.day); $('when').focus({ preventScroll: true }); } });
$('detail').addEventListener('change', e => { if (e.target.id === 'when') move(picked, L.toDay(e.target.value)); });
$('reset').addEventListener('click', () => { items.forEach(x => { x.day = x.was; if (x.type === 'change') x.end = x.was; }); draw(); $('csv').value = L.toCSV(items); });

/* The rules */
for (const k of ['limit', 'window', 'buffer']) { $(k).value = rules[k]; $(k).addEventListener('input', () => {
  const n = Math.round(+$(k).value); if ($(k).value === '' || n < +$(k).min || n > +$(k).max) return;
  rules[k] = n; startWarnings = L.warnings(items.map(x => x.type === 'change' ? { ...x, day: x.was, end: x.was } : x), rules).length; draw(); }); }
$('rules').addEventListener('submit', e => e.preventDefault());

/* Your own plan */
const tell = t => $('msg').textContent = t;
const read = (text, name) => { try { load(L.parseCSV(text), name); tell('Your plan is on the map.'); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } catch (e) { tell(e.message); } };
$('apply').addEventListener('click', () => read($('csv').value, 'Your plan'));
$('file').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 2e5) tell('That file is too large for this tool.'); else read(await f.text(), f.name.replace(/\.csv$/i, '')); e.target.value = ''; });
const copy = async (text, done) => { try { await navigator.clipboard.writeText(text); tell(done); } catch { tell('Your browser blocked copying. Select the list and copy it by hand.'); } };
$('copycsv').addEventListener('click', () => copy(L.toCSV(items), 'The list is copied, with your new dates.'));
$('copylink').addEventListener('click', () => copy(`${location.href.split('#')[0]}#${L.encode(title, items.map(x => ({ ...x, was: x.day })))}`, 'Link copied. It contains this whole plan.'));

const open = () => {
  const code = location.hash.slice(1);
  if (code) try { const p = L.decode(code); return load(p.items, p.title); } catch { tell("That link didn't hold a plan this tool could read, so here's the sample."); }
  load(window.PRELOAD ? L.parseCSV(window.PRELOAD.csv) : L.parseCSV(SAMPLE), window.PRELOAD ? window.PRELOAD.title : SAMPLE_TITLE);
};
addEventListener('hashchange', open);
let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; draw(); } });
open(); document.fonts?.ready.then(draw);
}
