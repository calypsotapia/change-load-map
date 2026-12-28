const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
test('sample.csv and the sample inside the page are the same', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.equal(/const SAMPLE = `([^`]+)`/.exec(read('app.js'))[1].trim(), read('sample.csv').trim());
});
