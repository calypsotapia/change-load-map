const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const L = require('../load.js');
const plan = L.parseCSV(fs.readFileSync(path.join(__dirname, '../sample.csv'), 'utf8'));
const csv = (...l) => L.parseCSV(['type,name,date,end,audiences', ...l].join('\n'));

test('the sample shows one crowded audience and its deadline', () => {
  const w = L.warnings(plan);
  assert.deepEqual(w.filter(x => x.rule === 'crowded').map(x => [x.audience, x.count, x.days]), [['Department admins', 3, 22]]);
  assert.deepEqual(w.filter(x => x.rule === 'deadline').map(x => [x.audience, x.gap]).sort(), [['Budget managers', 10], ['Department admins', 10]]);
});
test('the limit itself is allowed, one more is not', () => {
  const two = csv('change,A,2027-01-04,,Staff', 'change,B,2027-01-04,,Staff');
  assert.equal(L.warnings(two).length, 0);
  assert.equal(L.warnings([...two, { ...two[0], id: 9 }]).length, 1);
});
test('a change stops counting when the window ends', () => {
  const p = csv('change,A,2027-01-01,,Staff');
  assert.equal(L.loadOn(p, 'Staff', L.toDay('2027-01-30'), L.DEFAULTS), 1);
  assert.equal(L.loadOn(p, 'Staff', L.toDay('2027-01-31'), L.DEFAULTS), 0);
});
test('deadlines only count for the audiences they belong to, and only beforehand', () => {
  const d = 'deadline,Close,2027-02-15,,Staff';
  assert.equal(L.warnings(csv('change,A,2027-02-08,,Faculty', d)).length, 0);
  assert.equal(L.warnings(csv('change,A,2027-02-16,,Staff', d)).length, 0);
  assert.equal(L.warnings(csv('change,A,2027-02-15,,Staff', d)).length, 1);
  assert.equal(L.warnings(csv('change,A,2027-02-01,,Staff', d)).length, 0);
});
test('a calmer date clears the warnings, adds none and lands on a weekday', () => {
  const id = plan.find(x => x.name === 'Budget report redesign').id, day = L.calmerDate(plan, id);
  const after = L.warnings(plan.map(x => x.id === id ? { ...x, day } : x));
  assert.ok(!L.isWeekend(day)); assert.equal(after.length, 0);
});
test('the best move clears the most, and ignores unrelated changes', () => {
  const best = L.bestMove(plan), other = plan.find(x => x.name === 'Mobile approvals').id;
  assert.equal(plan.find(x => x.id === best.id).name, 'Budget report redesign'); assert.equal(best.clears, 3);
  assert.deepEqual(L.bestMove(plan.map(x => x.id === other ? { ...x, day: x.day + 2 } : x)), best);
  assert.equal(L.bestMove(plan.map(x => x.id === best.id ? { ...x, day: best.day } : x)), null);
});
test('a change with no warning gets no suggestion', () => assert.equal(L.calmerDate(plan, plan[0].id), null));
test('a change on a closed day is flagged', () => {
  const w = L.warnings(csv('change,A,2027-04-06,,Staff', 'closed,Break,2027-04-05,2027-04-09,'));
  assert.equal(w[0].rule, 'closed');
});
test('files survive a round trip, including commas and quotes', () => {
  const p = csv('change,"Forms, ""new"" ones",2027-01-04,,Staff; Faculty', 'closed,Break,2027-02-01,2027-02-05,');
  assert.equal(L.toCSV(L.parseCSV(L.toCSV(p))), L.toCSV(p)); assert.equal(p[0].name, 'Forms, "new" ones');
});
test('links survive a round trip, including accents', () => {
  const p = csv('change,Año nuevo,2027-01-04,,Equipo', 'deadline,Cierre,2027-01-20,,Equipo', 'closed,Break,2027-02-01,2027-02-05,');
  const back = L.decode(L.encode('Título', p));
  assert.equal(back.title, 'Título'); assert.equal(L.toCSV(back.items), L.toCSV(p));
});
test('mistakes get a plain explanation', () => {
  assert.throws(() => csv('change,A,03/15/2027,,Staff'), /Line 2: write dates like/);
  assert.throws(() => csv('change,A,2027-02-30,,Staff'), /write dates like/);
  assert.throws(() => csv('chnage,A,2027-01-04,,Staff'), /type should be/);
  assert.throws(() => csv('change,A,2027-01-04,,'), /at least one audience/);
  assert.throws(() => L.parseCSV('name,date\nA,2027-01-04'), /column called "type"/);
});
