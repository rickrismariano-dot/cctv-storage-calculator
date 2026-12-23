/* Made-up sample project: a 3-storey office with a parking area. */
(function (root, data) {
  if (typeof module === 'object' && module.exports) module.exports = data; else root.SAMPLE_PROJECT = data;
})(typeof self !== 'undefined' ? self : this, {
  retentionDays: 30, diskTB: 8, raid: 'RAID5', switchPoeBudgetW: 740,
  groups: [
    { name: 'Lobby and corridors', count: 24, resolution: '4MP', codec: 'H.265', fps: 15, scene: 'medium', hoursPerDay: 24, recordPct: 100, poeWatts: 6.5 },
    { name: 'Parking (LPR)', count: 4, resolution: '2MP', codec: 'H.264', fps: 25, scene: 'high', hoursPerDay: 24, recordPct: 100, poeWatts: 12 },
    { name: 'Perimeter 4K', count: 8, resolution: '8MP', codec: 'H.265', fps: 15, scene: 'low', hoursPerDay: 24, recordPct: 100, poeWatts: 9 },
    { name: 'Server room (motion)', count: 2, resolution: '4MP', codec: 'H.265', fps: 10, scene: 'low', hoursPerDay: 24, recordPct: 20, poeWatts: 6 },
  ],
});
