const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../calc.js');
const R = require('../render.js');
const sample = require('../sample-project.js');

test('results panel lists every group', () => {
  const html = R.results(C.calculate(sample));
  for (const g of sample.groups) assert.ok(html.includes(g.name.replace('(', '(')));
});

test('group names are escaped', () => {
  const p = JSON.parse(JSON.stringify(sample));
  p.groups[0].name = '<script>x</script>';
  assert.ok(!R.results(C.calculate(p)).includes('<script>x'));
});
