// Writes snapshot.html: the page with the sample project filled in, for a static screenshot.
const fs = require('fs');
const path = require('path');
const C = require('../calc.js');
const R = require('../render.js');
const sample = require('../sample-project.js');
const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const rows = sample.groups.map(g => '<tr><td>' + g.name + '</td><td>' + g.count + '</td><td>' + g.resolution + '</td><td>' + g.codec + '</td><td>' + g.fps +
  '</td><td>' + g.scene + '</td><td>' + g.hoursPerDay + '</td><td>' + g.recordPct + '</td><td>' + g.poeWatts + '</td></tr>').join('');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css} @page { size: 1200px 900px; margin: 0; }</style></head><body>
<header><h1>CCTV Storage and Bandwidth Calculator</h1><p>Size NVR storage, RAID disks, network uplink and PoE budget for a camera project.</p></header>
<main><section><h2>Project settings</h2><p style="font-size:13px">Retention <b>${sample.retentionDays} days</b> &nbsp; Disk <b>${sample.diskTB} TB</b> &nbsp; <b>${sample.raid}</b> &nbsp; Switch PoE budget <b>${sample.switchPoeBudgetW} W</b></p></section>
<section><h2>Camera groups</h2><table><thead><tr><th>Name</th><th>Qty</th><th>Resolution</th><th>Codec</th><th>FPS</th><th>Scene</th><th>Hours/day</th><th>Record %</th><th>PoE W each</th></tr></thead><tbody>${rows}</tbody></table></section>
<section><h2>Results</h2>${R.results(C.calculate(sample))}</section></main></body></html>`;
fs.writeFileSync(path.join(root, 'snapshot.html'), html);
console.log('wrote snapshot.html');
