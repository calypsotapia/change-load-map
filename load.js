/* The rules behind Change Load Map. No page code here, so every rule can be tested on its own.
   Dates are whole-day numbers (days since 1 Jan 1970), which keeps time zones out of the math. */
(function (root) {
  const toDay = s => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s).trim());
    if (!m) return NaN;
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    return new Date(t).toISOString().slice(0, 10) === m[0] ? t / 864e5 : NaN;
  };
  const toISO = d => new Date(d * 864e5).toISOString().slice(0, 10);
  const isWeekend = d => [0, 6].includes(new Date(d * 864e5).getUTCDay());
  const DEFAULTS = { limit: 2, window: 30, buffer: 14 };

  /* ---------- Reading and writing plans ---------- */
  const HEADER = ['type', 'name', 'date', 'end', 'audiences'];
  const MAX_ROWS = 300;

  function cells(text) {
    const rows = []; let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
      else if (c === '"' && !cell.trim()) { cell = ''; quoted = true; }
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c !== '\r') cell += c;
    }
    row.push(cell); rows.push(row);
    return rows.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
  }

  function parseCSV(text) {
    const rows = cells(String(text).replace(/^\uFEFF/, ''));
    if (!rows.length) throw new Error('There is nothing to read yet.');
    const head = rows.shift().map(h => h.toLowerCase());
    const at = n => head.indexOf(n);
    for (const n of ['type', 'name', 'date', 'audiences']) if (at(n) < 0) throw new Error(`The first line needs a column called "${n}".`);
    if (rows.length > MAX_ROWS) throw new Error(`This tool reads up to ${MAX_ROWS} lines.`);
    return check(rows.map((r, i) => ({
      line: i + 2, type: (r[at('type')] || '').toLowerCase(), name: r[at('name')] || '', date: r[at('date')] || '',
      end: at('end') < 0 ? '' : r[at('end')] || '', audiences: (r[at('audiences')] || '').split(';').map(a => a.trim()).filter(Boolean),
    })));
  }

  function check(rows) {
    const items = rows.map((r, i) => {
      const where = `Line ${r.line || i + 2}`;
      if (!['change', 'deadline', 'closed'].includes(r.type)) throw new Error(`${where}: type should be change, deadline or closed.`);
      if (!r.name) throw new Error(`${where}: this one needs a name.`);
      const day = toDay(r.date), end = r.end ? toDay(r.end) : day;
      if (Number.isNaN(day) || Number.isNaN(end)) throw new Error(`${where}: write dates like 2027-03-15.`);
      if (end < day) throw new Error(`${where}: the end date comes before the start.`);
      if (r.type !== 'closed' && !r.audiences.length) throw new Error(`${where}: add at least one audience.`);
      return { id: i, type: r.type, name: String(r.name).slice(0, 120), day, end, was: day, audiences: [...new Set(r.audiences.map(a => String(a).slice(0, 80)))] };
    });
    if (!items.some(x => x.type === 'change')) throw new Error('Add at least one line with the type "change".');
    const days = items.flatMap(x => [x.day, x.end]);
    if (Math.max(...days) - Math.min(...days) > 1100) throw new Error('This tool shows up to three years at a time.');
    return items;
  }

  const quote = s => /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  const toCSV = items => [HEADER.join(','), ...items.map(x =>
    [x.type, x.name, toISO(x.day), x.end !== x.day ? toISO(x.end) : '', x.audiences.join('; ')].map(quote).join(','))].join('\n');

  /* A shared link carries the plan after the # sign. Browsers never send that part to a server. */
  function encode(title, items) {
    const json = JSON.stringify([title, ...items.map(x => [x.type === 'closed' ? 'x' : x.type[0], x.name, toISO(x.was), x.end !== x.was && x.type === 'closed' ? toISO(x.end) : '', x.audiences])]);
    let bin = ''; for (const b of new TextEncoder().encode(json)) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(code) {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const [title, ...rows] = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    if (rows.length > MAX_ROWS) throw new Error('Too many lines.');
    const kind = { c: 'change', d: 'deadline', x: 'closed' };
    return { title: String(title).slice(0, 120), items: check(rows.map(([t, name, date, end, a], i) => ({ line: i + 1, type: kind[t] || t, name, date, end, audiences: a.map(String) }))) };
  }

  /* ---------- The rules ---------- */
  const audiencesOf = items => [...new Set(items.filter(x => x.type === 'change').flatMap(x => x.audiences))];
  const changesFor = (items, a) => items.filter(x => x.type === 'change' && x.audiences.includes(a)).sort((p, q) => p.day - q.day || p.id - q.id);

  /* How many changes an audience is still getting used to on a given day. */
  const loadOn = (items, a, day, rules) => changesFor(items, a).filter(x => x.day <= day && day - x.day < rules.window).length;

  function warnings(items, rules = DEFAULTS) {
    const out = [];
    for (const a of audiencesOf(items)) {
      const list = changesFor(items, a);
      /* Rule 1: more changes than the limit inside one stretch. Report the busiest stretch once. */
      let worst = null;
      list.forEach((x, i) => {
        const group = list.slice(0, i + 1).filter(y => x.day - y.day < rules.window);
        if (group.length > rules.limit && (!worst || group.length > worst.length)) worst = group;
      });
      if (worst) out.push({ rule: 'crowded', audience: a, ids: worst.map(x => x.id), count: worst.length, days: worst[worst.length - 1].day - worst[0].day + 1 });
      /* Rule 2: a change that lands too close before one of this audience's deadlines. */
      for (const d of items.filter(x => x.type === 'deadline' && x.audiences.includes(a)))
        for (const x of list) if (x.day <= d.day && d.day - x.day < rules.buffer)
          out.push({ rule: 'deadline', audience: a, ids: [x.id], deadline: d.name, gap: d.day - x.day });
    }
    /* Rule 3: a change on a day when the organization is closed. */
    for (const x of items.filter(x => x.type === 'change')) for (const c of items.filter(c => c.type === 'closed'))
      if (x.day >= c.day && x.day <= c.end) out.push({ rule: 'closed', audience: null, ids: [x.id], closure: c.name });
    return out;
  }

  /* The nearest weekday that clears every warning for one change without adding a warning anywhere else. */
  function calmerDate(items, id, rules = DEFAULTS, reach = 120) {
    const me = items.find(x => x.id === id), before = warnings(items, rules);
    if (!before.some(w => w.ids.includes(id))) return null;
    for (let step = 1; step <= reach; step++) for (const day of [me.day + step, me.day - step]) {
      if (isWeekend(day)) continue;
      const after = warnings(items.map(x => x.id === id ? { ...x, day, end: day } : x), rules);
      if (!after.some(w => w.ids.includes(id)) && after.length < before.length) return day;
    }
    return null;
  }

  /* The single move that clears the most warnings in the whole plan. Ties go to the smaller shift. */
  function bestMove(items, rules = DEFAULTS) {
    const before = warnings(items, rules); let best = null;
    for (const id of new Set(before.flatMap(w => w.ids))) {
      const day = calmerDate(items, id, rules); if (day === null) continue;
      const clears = before.length - warnings(items.map(x => x.id === id ? { ...x, day, end: day } : x), rules).length;
      const shift = Math.abs(day - items.find(x => x.id === id).day);
      if (!best || clears > best.clears || (clears === best.clears && shift < best.shift)) best = { id, day, clears, shift };
    }
    return best;
  }

  const api = { DEFAULTS, toDay, toISO, isWeekend, parseCSV, toCSV, encode, decode, audiencesOf, changesFor, loadOn, warnings, calmerDate, bestMove };
  if (typeof module !== 'undefined') module.exports = api; else root.Load = api;
})(this);
