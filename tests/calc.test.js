const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../calc.js');
const sample = require('../sample-project.js');

const cam = o => Object.assign({ count: 1, resolution: '2MP', codec: 'H.264', fps: 30, scene: 'medium', hoursPerDay: 24, recordPct: 100, poeWatts: 5 }, o);

test('base bitrate at 30 fps, H.264, medium scene', () => {
  assert.equal(C.cameraBitrate(cam({})), 4);
});

test('H.265 lowers the bitrate', () => {
  assert.ok(C.cameraBitrate(cam({ codec: 'H.265' })) < C.cameraBitrate(cam({})));
});

test('halving fps does not halve the bitrate', () => {
  const full = C.cameraBitrate(cam({})), half = C.cameraBitrate(cam({ fps: 15 }));
  assert.ok(half > full / 2 && half < full);
});

test('4 Mbps for 24 hours is 43.2 GB per day', () => {
  assert.equal(Math.round(C.gbPerDay(4, 24, 100) * 10) / 10, 43.2);
});

test('usable disks per RAID level', () => {
  assert.equal(C.usableDisks('RAID5', 4), 3);
  assert.equal(C.usableDisks('RAID6', 6), 4);
  assert.equal(C.usableDisks('RAID10', 6), 3);
  assert.equal(C.usableDisks('RAID5', 2), 0);
});

test('disksNeeded respects RAID minimums and capacity', () => {
  const r = C.disksNeeded(1, 8, 'RAID6');
  assert.equal(r.disks, 4);
  const big = C.disksNeeded(30, 8, 'RAID5');
  assert.ok(big.usableTB >= 30);
  assert.ok(C.disksNeeded(30, 8, 'RAID5').disks < C.disksNeeded(30, 8, 'RAID10').disks);
});

test('RAID10 always uses an even number of disks', () => {
  for (const tb of [1, 9, 20, 33]) assert.equal(C.disksNeeded(tb, 4, 'RAID10').disks % 2, 0);
});

test('sample project sums its groups', () => {
  const r = C.calculate(sample);
  assert.equal(r.ok, true);
  assert.equal(r.cameras, 38);
  const sum = r.groups.reduce((s, g) => s + g.mbpsTotal, 0);
  assert.ok(Math.abs(sum - r.totalMbps) < 0.05);
  assert.ok(r.usableTB >= r.neededTB);
});

test('PoE check flags a switch that is too small', () => {
  const r = C.calculate(Object.assign({}, sample, { switchPoeBudgetW: 300 }));
  assert.equal(r.poeOk, false);
});

test('bad inputs return readable errors, not a crash', () => {
  const r = C.calculate({ retentionDays: 0, diskTB: 8, raid: 'RAID7', groups: [cam({ count: 0, resolution: '3MP' })] });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some(e => e.includes('retention')));
  assert.ok(r.errors.some(e => e.includes('RAID7')));
  assert.ok(r.errors.some(e => e.includes('group 1: count')));
  assert.ok(r.errors.some(e => e.includes('3MP')));
});

test('uplink advice scales with bitrate', () => {
  assert.match(C.uplinkAdvice(300), /1 GbE/);
  assert.match(C.uplinkAdvice(1200), /2 x 1 GbE/);
  assert.match(C.uplinkAdvice(5000), /10 GbE/);
});
