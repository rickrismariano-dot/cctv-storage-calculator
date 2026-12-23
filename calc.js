/*
 * CCTV storage, bandwidth and PoE calculator.
 * Pure functions, no dependencies. Works in the browser (window.CCTV) and in Node (require).
 * The bitrate figures are planning estimates, not vendor guarantees. Always check the
 * camera maker's own bitrate calculator before you order disks.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CCTV = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Typical H.264 bitrate (Mbps) at 30 fps for a medium-activity scene.
  const BASE_MBPS = { '1MP': 2, '2MP': 4, '4MP': 6, '5MP': 8, '8MP': 12, '12MP': 16 };
  const CODEC_FACTOR = { 'H.264': 1.0, 'H.265': 0.55, 'H.265+': 0.35 };
  const SCENE_FACTOR = { low: 0.6, medium: 1.0, high: 1.5 };
  // A marketed 8 TB disk shows about 7.28 TiB once formatted.
  const FORMATTED_FACTOR = 0.9095;
  const FILESYSTEM_OVERHEAD = 0.05;

  function round(n, d = 2) { const p = 10 ** d; return Math.round(n * p) / p; }

  function validateGroup(g) {
    const errors = [];
    if (!Number.isInteger(g.count) || g.count < 1) errors.push('count must be a whole number of 1 or more');
    if (!(g.resolution in BASE_MBPS)) errors.push('unknown resolution ' + g.resolution);
    if (!(g.codec in CODEC_FACTOR)) errors.push('unknown codec ' + g.codec);
    if (!(g.scene in SCENE_FACTOR)) errors.push('unknown scene ' + g.scene);
    if (!(g.fps >= 1 && g.fps <= 60)) errors.push('fps must be between 1 and 60');
    if (!(g.hoursPerDay > 0 && g.hoursPerDay <= 24)) errors.push('hours per day must be above 0 and at most 24');
    if (!(g.recordPct > 0 && g.recordPct <= 100)) errors.push('record % must be above 0 and at most 100');
    if (g.poeWatts !== undefined && !(g.poeWatts >= 0)) errors.push('PoE watts cannot be negative');
    return errors;
  }

  /** Estimated stream bitrate for one camera in Mbps. */
  function cameraBitrate(g) {
    const fpsFactor = Math.pow(g.fps / 30, 0.8); // I-frames keep low-fps streams from shrinking linearly
    return BASE_MBPS[g.resolution] * CODEC_FACTOR[g.codec] * SCENE_FACTOR[g.scene] * fpsFactor;
  }

  /** GB (decimal) written per camera per day. */
  function gbPerDay(mbps, hoursPerDay, recordPct) {
    return (mbps * 3600 * hoursPerDay * (recordPct / 100)) / 8 / 1000;
  }

  function usableDisks(raid, disks) {
    switch (raid) {
      case 'None': return disks;
      case 'RAID1': return disks >= 2 ? disks / 2 : 0;
      case 'RAID5': return disks >= 3 ? disks - 1 : 0;
      case 'RAID6': return disks >= 4 ? disks - 2 : 0;
      case 'RAID10': return disks >= 4 && disks % 2 === 0 ? disks / 2 : 0;
      default: throw new Error('unknown RAID level ' + raid);
    }
  }

  const RAID_MIN = { None: 1, RAID1: 2, RAID5: 3, RAID6: 4, RAID10: 4 };

  /** Smallest number of disks that gives at least `neededTB` usable after RAID and formatting. */
  function disksNeeded(neededTB, diskTB, raid) {
    const perDisk = diskTB * FORMATTED_FACTOR;
    let n = RAID_MIN[raid];
    if (n === undefined) throw new Error('unknown RAID level ' + raid);
    while (usableDisks(raid, n) * perDisk < neededTB) {
      n += raid === 'RAID10' || raid === 'RAID1' ? 2 : 1;
      if (n > 500) throw new Error('more than 500 disks needed, check the inputs');
    }
    return { disks: n, usableTB: round(usableDisks(raid, n) * perDisk), rawTB: n * diskTB };
  }

  function uplinkAdvice(totalMbps) {
    const withHeadroom = totalMbps * 1.3; // keep 30% spare for live viewing and bursts
    if (withHeadroom <= 1000) return '1 GbE uplink is enough';
    if (withHeadroom <= 2000) return '2 x 1 GbE (LACP) or a 10 GbE uplink';
    if (withHeadroom <= 10000) return '10 GbE uplink';
    return 'Split across several recorders or use 25 GbE';
  }

  /**
   * project = { retentionDays, diskTB, raid, switchPoeBudgetW, groups: [ {name,count,resolution,codec,fps,scene,hoursPerDay,recordPct,poeWatts} ] }
   */
  function calculate(project) {
    const errors = [];
    if (!(project.retentionDays >= 1 && project.retentionDays <= 3650)) errors.push('retention must be 1 to 3650 days');
    if (!(project.diskTB > 0)) errors.push('disk size must be above 0');
    if (!(project.raid in RAID_MIN)) errors.push('unknown RAID level ' + project.raid);
    if (!Array.isArray(project.groups) || project.groups.length === 0) errors.push('add at least one camera group');
    (project.groups || []).forEach((g, i) => validateGroup(g).forEach(e => errors.push('group ' + (i + 1) + ': ' + e)));
    if (errors.length) return { ok: false, errors };

    const groups = project.groups.map(g => {
      const mbps = cameraBitrate(g);
      const perCamDay = gbPerDay(mbps, g.hoursPerDay, g.recordPct);
      return {
        name: g.name || g.resolution + ' cameras',
        count: g.count,
        mbpsPerCamera: round(mbps),
        mbpsTotal: round(mbps * g.count),
        gbPerDay: round(perCamDay * g.count),
        tbRetention: round((perCamDay * g.count * project.retentionDays) / 1000),
        poeWatts: round((g.poeWatts || 0) * g.count, 1),
      };
    });

    const cameras = groups.reduce((s, g) => s + g.count, 0);
    const totalMbps = groups.reduce((s, g) => s + g.mbpsTotal, 0);
    const gbDay = groups.reduce((s, g) => s + g.gbPerDay, 0);
    const neededTB = (gbDay * project.retentionDays / 1000) * (1 + FILESYSTEM_OVERHEAD);
    const disk = disksNeeded(neededTB, project.diskTB, project.raid);
    const poeTotal = groups.reduce((s, g) => s + g.poeWatts, 0);
    const poeBudget = project.switchPoeBudgetW || 0;

    return {
      ok: true,
      cameras,
      groups,
      totalMbps: round(totalMbps),
      gbPerDay: round(gbDay),
      neededTB: round(neededTB),
      disks: disk.disks,
      rawTB: disk.rawTB,
      usableTB: disk.usableTB,
      raid: project.raid,
      uplink: uplinkAdvice(totalMbps),
      poeTotalW: round(poeTotal, 1),
      poeBudgetW: poeBudget,
      poeOk: poeBudget ? poeTotal <= poeBudget * 0.8 : null, // stay under 80% of the switch budget
    };
  }

  return { calculate, cameraBitrate, gbPerDay, usableDisks, disksNeeded, uplinkAdvice, BASE_MBPS, CODEC_FACTOR, SCENE_FACTOR };
});
