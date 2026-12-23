# CCTV Storage and Bandwidth Calculator

A browser tool for sizing a CCTV project: NVR storage, RAID disks, network uplink and PoE budget. It runs as a static page with no server and no libraries, so it can be hosted on GitHub Pages and opened on a phone during a site survey.

![Screenshot](screenshot.png)

## What it does
- Takes camera groups (quantity, resolution, codec, fps, scene activity, recording hours and motion recording %).
- Estimates the bitrate per camera and per group, GB written per day and TB needed for the retention period.
- Picks the smallest disk count that covers the need after RAID (None, RAID1, RAID5, RAID6, RAID10), formatting loss and 5% file system overhead.
- Suggests an uplink size with 30% headroom for live viewing.
- Checks the PoE total against the switch budget and warns above 80%.
- Shows clear errors for bad inputs instead of wrong numbers.

## How the estimate works
`bitrate = base Mbps for the resolution x codec factor x scene factor x (fps / 30)^0.8`

| Resolution | Base (H.264, 30 fps, medium scene) |
|---|---|
| 1MP | 2 Mbps |
| 2MP | 4 Mbps |
| 4MP | 6 Mbps |
| 5MP | 8 Mbps |
| 8MP (4K) | 12 Mbps |
| 12MP | 16 Mbps |

Codec factors: H.264 1.0, H.265 0.55, H.265+ (smart codec) 0.35. Scene factors: low 0.6, medium 1.0, high 1.5. The fps curve is not linear because key frames keep low-fps streams from shrinking in proportion.

These are planning figures for early design and quotes. Real bitrates depend on the camera, lens, lighting and the scene, so confirm with the maker's own calculator before ordering.

## Run it
Open `index.html` in a browser. No build step.

## Tests
```
npm test
```
13 tests cover the bitrate model, GB per day, RAID capacity rules (minimum disks, even counts for RAID10), the sample project totals, the PoE warning, the uplink advice, input validation and HTML escaping. GitHub Actions runs them on every push (`.github/workflows/ci.yml`).

## Files
| File | Purpose |
|---|---|
| `calc.js` | All the math, as pure functions (works in the browser and Node) |
| `render.js` | Builds the results panel |
| `app.js` | Page wiring: camera group rows, live recalculation |
| `sample-project.js` | Made-up sample: a 3-storey office with parking, 38 cameras |
| `scripts/snapshot.js` | Writes a static copy of the page for screenshots |
| `tests/` | Node test runner tests |

All data in this repo is made up.

Author: Rickris Mariano. License: MIT.
