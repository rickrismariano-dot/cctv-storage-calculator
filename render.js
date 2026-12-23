/* Builds the results panel HTML. Shared by the page and by the snapshot script. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CCTVRender = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });

  function results(r) {
    if (!r.ok) return '<div class="error"><strong>Check these inputs:</strong><ul>' + r.errors.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul></div>';
    const poe = r.poeOk === null ? 'No switch budget given'
      : r.poeOk ? 'OK, ' + fmt(r.poeTotalW) + ' W of ' + fmt(r.poeBudgetW) + ' W'
      : 'Over 80% of budget: ' + fmt(r.poeTotalW) + ' W of ' + fmt(r.poeBudgetW) + ' W';
    const cards = [
      ['Cameras', fmt(r.cameras)],
      ['Total bitrate', fmt(r.totalMbps) + ' Mbps'],
      ['Storage needed', fmt(r.neededTB) + ' TB'],
      ['Disks (' + esc(r.raid) + ')', r.disks + ' x ' + fmt(r.rawTB / r.disks) + ' TB'],
    ].map(([k, v]) => '<div class="card"><div class="k">' + k + '</div><div class="v">' + v + '</div></div>').join('');
    const rows = r.groups.map(g => '<tr><td>' + esc(g.name) + '</td><td>' + g.count + '</td><td>' + fmt(g.mbpsPerCamera) + '</td><td>' + fmt(g.mbpsTotal) +
      '</td><td>' + fmt(g.gbPerDay) + '</td><td>' + fmt(g.tbRetention) + '</td><td>' + fmt(g.poeWatts) + '</td></tr>').join('');
    return '<div class="cards">' + cards + '</div>' +
      '<table><thead><tr><th>Group</th><th>Qty</th><th>Mbps each</th><th>Mbps total</th><th>GB / day</th><th>TB for retention</th><th>PoE W</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<ul class="notes"><li><strong>Usable after RAID:</strong> ' + fmt(r.usableTB) + ' TB (needs ' + fmt(r.neededTB) + ' TB including 5% file system overhead)</li>' +
      '<li><strong>Network:</strong> ' + esc(r.uplink) + '</li><li><strong>PoE:</strong> ' + esc(poe) + '</li>' +
      '<li><strong>Written per day:</strong> ' + fmt(r.gbPerDay) + ' GB</li></ul>';
  }
  return { results };
});
