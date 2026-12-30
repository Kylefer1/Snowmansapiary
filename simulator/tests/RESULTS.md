# Beekeeping Simulator verification

## Beta 1.1 • December 30, 2026

All 43 deterministic model checks passed in Node 24. There were no failures or skips. All nine browser scripts below passed through the Games entry in isolated Chrome 159 profiles. The original [Beta 1 release](https://github.com/Kylefer1/Snowmansapiary/commit/0ffb24964f637221b033abf11beb8943f4b49c9a) was also exercised on the public site after [Pages deployment](https://github.com/Kylefer1/Snowmansapiary/actions/runs/52677988150). All 29 original runtime files, including Games, matched the deployed commit and their expected response types. Its five browser suites passed there.

| Additional check | Observed behavior |
| --- | --- |
| `handling.cjs` | Selected bars with mouse and touch. An incomplete lift returned to the box without changing the save. Dragged up, rotated the raised frame, set it back and closed once. The journal recorded the visit and smoke. Keyboard and illustrated alternatives passed. |
| `monitoring.cjs` | Advanced 30 days after jumping to 2127 and back. Reviewed all five plots on desktop and touch, used arrow keys and the daily list, forced an outage, and verified the gap survived service and reload. A disconnected calendar jump clearly marked the old reading. |
| `recovery.cjs` | Started an earned eight-frame yard with seed 4 and $35 left after a spare hive and carrier. Watch paused on day 29. The arriving group transferred once, and the second colony and custom hive name persisted. In a separate test slot, canceled a consolidation, accepted it for $14 and four work hours, read the archive, and restored the pre-transfer copy. The campaign stayed identical. |
| `upgrades.cjs` | Used the original public Git commit to create a real campaign file and a developer file in a synthetic profile. Both loaded without rewriting on upgrade. The dark setting persisted, first readings started a new series and both prior exports reimported to the right slots. The previous test remained available as a safety copy. Tab notifications were disabled deliberately. |

The model also checked a visiting swarm that lacked its queen, a missed swarm, an onward flight after capture, a full workshop with pending deliveries, and a failed colony without a working sensor. An exploratory set of 144 field-kit runs across the three difficulties used seeds 1–48, initial inspection, optional neighborhood reports, one sample opportunity around day 100, a conditional treatment and later provisioning when affordable. Runs ended at the first loss or day 365. All final states validated. These cases included zero surplus, worker decline and starvation. Many crowded single deeps swarmed in this limited-care run. The sample is useful for balance testing only.

## Original Beta 1 checks

Local release checks on December 30, 2026. Windows, Node 24 and headless Chrome 159 with independent Playwright contexts. The test scripts are in this directory. See [how to run them](../README.md). All money, brands and contacts in these scenarios are simulated. Screenshots are written outside the site so a deployment does not carry private browser data or test captures.

## Earned campaigns

Thirty-seven Node tests passed with no failures, skips or pending tests. The three budget examples below use ordinary actions. Targeted tests also use developer scenarios and controlled fixtures.

| Standard field kit, seed 713 | Cash movement | Balance |
| --- | ---: | ---: |
| Opening funds | +$400.00 | $400.00 |
| Used equipment, bees and tools | −$315.00 | $85.00 |
| Reclaimed blocks | −$6.00 | $79.00 |
| Extract ten pounds through the club | −$7.80 | $71.20 |
| Buy ten jars with lids and labels | −$9.20 | $62.00 |
| Saturday market | −$15.00 | $47.00 |
| Sell eight one-pound jars at $12 | +$96.00 | $143.00 |
| Monitoring, management and provisioning | −$76.00 | $67.00 |

Day 100 produced eight sales and two leftover jars. The stall receipt allocated $13.60 for eight jars and honey and deducted the $15 fee, leaving $67.40 margin. The full cash gain across extraction, packaging and market was $64, with $3.40 of cost still in stock. Day 365 retained 32,291 adult workers and 799 ounces of floral stores in the regression state. Hidden counts here verify the model. The player sees observations. Different seeds, visits, timing and reserves change outcomes.

Other paths in `model.test.mjs` include the following.

- A strict yard with paid side work disabled reached day 440 with a living colony, zero income, no crop and $6.16. The same yard without further feeding after day 329 lost the colony.
- A normal $400 career bought the worn kit and opened a counter. By day 185 it sold 874 supply units, paid staff, carried $144.25 of debt and had $1,752.98 on hand. A buyout enabled a new enterprise with $6,307.97 of capital. No honey sale or developer credit funded that run.
- Seeded outcomes include incompatible equipment, delayed supplies, exposed and protected feeding, maintenance and tilt, ants, rough and careful inspections, recovery, old and damaged monitors, loss, safe swarm capture, a missed swarm, split resources, requeening, feeding separation, alternate winter configurations and mixed brood.
- Accounting covers quantity and cents through a final jar, payroll, interest and principal, restructuring, default, annual boundaries, ledger compaction, sale and reinvestment. Paperwork covers a conflict, opposition, intent to use, fraudulent demand, renewal and fulfillment.
- A 1,001-hive, 30-day model run took 558 ms in one local run, with 1,715,177 JSON characters. Timing depends on hardware and workload. Its checkpoint was parsed and compared through replay.

## Browser acceptance

| Script | Observed behavior |
| --- | --- |
| `site.cjs` | Followed the Games entry. Read five unique game links, preview dimensions, legacy titles, the simulator, Inside the Hive and return navigation. In-game notices made no external requests. Existing game keys were unchanged. |
| `play.cjs` | Ran the first sale and next spring through the interface in 1440 × 940 desktop and 390 × 844 touch contexts. Export, fresh-slot import, reload, invalid file refusal, time adjustment, vacation, two-tab conflict, enlarged specimens, developer copy, cancellation and separate campaign passed. |
| `regression.cjs` | Checked damaged-primary rescue, original bytes, manual snapshot, a deliberately unavailable WebGL context, face selection, projected camera return, no diagnosis from a sighting, narrow and landscape layouts, 14 widths from 320 to 1440, and blocked storage with an explicit export. |
| `regression.cjs` | Selected an individual hive in a 1,001-colony yard, dispatched 12 paid visits, checked worker-backed advancement, fitted a second deep, revisited box evidence, tracked protected brood in a super, used the calendar and replayed two spider prey events without further losses. |
| `enterprise.cjs` | Checked Kansas winter handover, a week of elapsed time, reload, a self-financed counter, cost ceiling, staff, restocking, payroll, lease, one fraudulent charge, registry verification, publication, simulated shipment, custom label art, half-pound lots, printer stock and preserved labels. |
| `appearance.cjs` | Checked first paint, keyboard and touch selection, persistent dark and light display, device color changes, field notes and storage isolation in both viewport classes. |

The local site's pre-existing root icon request can return 404. The fallback test intentionally prevents WebGL creation. Neither condition blocks the simulator entry. The checks use independent profiles and never modify another player's live session.

## Boundaries

These are deterministic scenarios and browser interaction tests. They do not establish real biological rates, financial projections or regulatory compliance. No physical phone, Safari, Firefox or prolonged always-open real season was exercised. Time changes were driven with controlled dates. Legacy compatibility checks cover links, startup and storage boundaries, without replaying every level of the other games. A full campaign with every possible combination of property, climate, action order and browser fault is beyond this test set.
