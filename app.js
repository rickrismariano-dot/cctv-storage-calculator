(function () {
  'use strict';
  const RES = Object.keys(CCTV.BASE_MBPS), CODECS = Object.keys(CCTV.CODEC_FACTOR), SCENES = Object.keys(CCTV.SCENE_FACTOR);
  const tbody = document.querySelector('#groups tbody');
  const opts = (list, sel) => list.map(v => '<option' + (v === sel ? ' selected' : '') + '>' + v + '</option>').join('');

  function addRow(g) {
    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td><input data-k="name" value="' + (g.name || '') + '" style="width:140px"></td>' +
      '<td><input data-k="count" type="number" min="1" value="' + g.count + '" style="width:60px"></td>' +
      '<td><select data-k="resolution">' + opts(RES, g.resolution) + '</select></td>' +
      '<td><select data-k="codec">' + opts(CODECS, g.codec) + '</select></td>' +
      '<td><input data-k="fps" type="number" min="1" max="60" value="' + g.fps + '" style="width:60px"></td>' +
      '<td><select data-k="scene">' + opts(SCENES, g.scene) + '</select></td>' +
      '<td><input data-k="hoursPerDay" type="number" min="1" max="24" value="' + g.hoursPerDay + '" style="width:60px"></td>' +
      '<td><input data-k="recordPct" type="number" min="1" max="100" value="' + g.recordPct + '" style="width:60px"></td>' +
      '<td><input data-k="poeWatts" type="number" min="0" step="0.5" value="' + g.poeWatts + '" style="width:60px"></td>' +
      '<td><button type="button" class="ghost" data-remove>Remove</button></td>';
    tbody.appendChild(tr);
  }

  function read() {
    const num = id => Number(document.getElementById(id).value);
    const groups = [...tbody.rows].map(tr => {
      const g = {};
      tr.querySelectorAll('[data-k]').forEach(el => {
        const k = el.dataset.k;
        g[k] = ['name', 'resolution', 'codec', 'scene'].includes(k) ? el.value : Number(el.value);
      });
      return g;
    });
    return { retentionDays: num('retentionDays'), diskTB: num('diskTB'), raid: document.getElementById('raid').value, switchPoeBudgetW: num('switchPoeBudgetW'), groups };
  }

  function update() { document.getElementById('results').innerHTML = CCTVRender.results(CCTV.calculate(read())); }

  document.addEventListener('input', update);
  document.addEventListener('click', e => {
    if (e.target.matches('[data-remove]')) { e.target.closest('tr').remove(); update(); }
    if (e.target.id === 'add') { addRow({ name: '', count: 1, resolution: '4MP', codec: 'H.265', fps: 15, scene: 'medium', hoursPerDay: 24, recordPct: 100, poeWatts: 6 }); update(); }
  });

  window.SAMPLE_PROJECT.groups.forEach(addRow);
  update();
})();
