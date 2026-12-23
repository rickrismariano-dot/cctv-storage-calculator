# CCTV Storage and Bandwidth Calculator

**Type:** Web tool (HTML, CSS, JavaScript, no libraries) with automated tests

**Problem:** Early CCTV quotes often go out with storage sized by rule of thumb. Too few disks means footage is overwritten before the retention period ends; too many makes the quote lose. Network uplinks and PoE budgets get checked late, after the switch is already on the bill of materials.

**What I built:** A one-page calculator that takes camera groups (resolution, codec, fps, scene activity, recording hours, motion recording) and works out bitrate, GB per day, TB for the retention period, the smallest RAID disk count that fits, the uplink size and whether the PoE switch has enough budget. The math lives in pure functions with 13 automated tests run by GitHub Actions, and the page needs no server, so it works from GitHub Pages on a phone during a site survey.

**Result on the sample project:** 38 cameras for 30 days comes to 86 Mbps, 915 GB per day and 28.8 TB, which fits on 5 x 8 TB in RAID5 (29.1 TB usable), on a 1 GbE uplink, with PoE at 288 W of a 740 W switch.

**Skills shown:** CCTV system design, storage and RAID sizing, network and PoE planning, JavaScript, unit testing, CI.

All data is made up.
