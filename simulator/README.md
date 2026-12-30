# Snowman's Apiary • Beekeeping Simulator beta

[Play the game](https://snowmansapiary.com/simulator/) · [Games](https://snowmansapiary.com/games.html) · [Field notes](https://snowmansapiary.com/simulator/field-guide.html)

A static, single-player browser game. Begin in a Kansas backyard, pay Mae for a used hive and colony from $400, then live on what the enterprise earns. Choose a self-funded pledge to rule out future borrowing. You can also turn off paid equipment work. No account, ad, telemetry service, server process on a player's computer, purchase or real contact is involved.

## Start a career

1. Choose Season to play at your pace or Real time to follow elapsed 24-hour periods. Either works with Easy, Standard or Realistic. Real time offers a start in the current Kansas season. The default first spring begins April 1, 2027 on the game calendar. Pause for vacation at any time.
2. Compare offers, select a site and stand, then inspect the entrance. Open gently, loosen the bars with the tool, select a number and lift a central frame. Drag up on the gold grip in 3D or press **Lift**. A partial drag settles back. Rotate by dragging or use arrows. Pinch, scroll or use the zoom buttons. F flips a frame, R resets the camera, and Escape steps back. Tap an insect or choose its name, then return to the same frame. Check the journal after closing.
3. Follow the outlook and open **Season calendar** for appointments. Food, mating weather, available comb, stress and pests affect the next visit. A colony can survive with no saleable crop. The field notes include a worked first-year budget.
4. Weigh a surplus in **Honey house**. Preserve a reserve. Proof a label, buy sets, bottle and sell at a game Saturday market. Compare the stall receipt with the full cash ledger. Reinvest, specialize or stay small.
5. Try **Workshop → Equipment shop** to set prices, order stock, assemble frames and arrange repeat purchases. Check cash after freight, rent, payroll and losses. The Business desk has land, staffing, credit, a fictional registry, an inbox and a private simulated storefront.

### A second hive

In **Apiary → All stands** on the home lot, you can turn on **Neighborhood swarm reports**. A visiting cluster may pass through in spring. Your own swarms are tracked separately. A simulated catch needs room, time, a carrier and an empty kit. A queen can be missing or the cluster can leave again. There is no obligation to catch one.

For a struggling queenless colony, select the stronger hive and open **Health → Consolidate a weak colony**. Review the conditions for both hives. The receiving hive keeps its queen and the incoming honey stays with the bees. The action takes a safety copy before retirement of the second stand.

A monitor becomes available after three gentle inspection days or a market sale. Use **Monitor** to review the last 31 days with the slider, arrow keys or daily list. Choose a measure to see what changed. Gaps in readings are preserved.

Use the header sun or moon, or choose **Saves & settings → Match device**. The palette applies immediately across slots in this browser. Playback speed, graphics, sound, motion and guidance are saved per slot. The illustrated mode uses the same frame evidence. Audio is off initially and requires an interaction. No background music plays.

## Save safety

- Three campaigns and one developer save live in IndexedDB on the current browser origin. Old Snowman's games have their own state. The simulator never enumerates, clears or imports their slots.
- Export before moving between the local preview, production, another device, browser or private window. Open an empty campaign at the destination before importing a campaign file. A developer file always targets the developer slot. Replacements require confirmation. Use fictional names and notes, since an export includes them.
- The previous action, a manual backup and a pre-change copy are separate. A damaged primary remains available for download. Recover through **Saves & settings → Restore a local snapshot**. If another tab saved first, load its revision before making changes. With blocked browser storage, play in memory and export before leaving.
- No account or cloud recovery exists. Clearing site data removes the local slots. A local JSON file is editable by its owner. The separation between play and testing is for avoiding accidents, with no claim of tamper resistance or competitive scores.

## Developer Options • beta testing controls

Choose **Copy to Developer Options** or a seeded scenario. A persistent banner identifies the developer save. Export a long-running test before replacing it. A reset requires confirmation. **Return to campaign** reopens the last normal slot, with no transfer of test money, milestones or inventory.

- Change cash exactly, add funds or offset every cost with a developer credit. Sales and expenses remain visible. Adjust weather and drought, pause, step days or jump to a season or date. Stepping runs payroll, growth and other daily effects. A date jump repositions deadlines without simulating skipped days. Jumping backward can clear stale observations. Use Step to test the economy.
- Set colony cohorts, stores, queen, pest pressure and movement hold. Force a reachable swarm, robbing, ants, spider prey, a sting, a rough visit, a failed sensor or a loss. Resolve events, add gear, alter inventory, add land or populate a ranch. Simulate a market, filing, opposition or fraudulent demand.
- Use the pest preset and trigger a single catch, then open the lid in 3D. Follow the rim or replay the event. The catch is booked once, independently of the animation. Use the commercial preset to compare individually selected hives and crew routes. The ninth preset, **Weak queenless neighbor**, is ready for a trial consolidation. Use **Restore pre-change copy** to revisit the decision.

## Run locally

Serve the **repository root** over HTTP so the same-origin hive modules and game page are both present. A local server is only a development convenience.

```sh
python -m http.server 8020 --bind 127.0.0.1
```

Open `http://127.0.0.1:8020/games.html` and choose **Beekeeping Simulator • Beta**. Opening a file directly from disk will not load the modules in typical browsers. No install or build is needed for players.

Run the checks from the repository root. Use a current Node release with the built-in test runner. The browser scripts expect Playwright on Node's package path and installed Chrome. Use an isolated development environment for those dependencies.

```sh
node --test --test-isolation=none --test-reporter=spec simulator/tests/model.test.mjs
node simulator/tests/site.cjs
node simulator/tests/play.cjs
node simulator/tests/regression.cjs
node simulator/tests/enterprise.cjs
node simulator/tests/appearance.cjs
node simulator/tests/monitoring.cjs
node simulator/tests/handling.cjs
node simulator/tests/recovery.cjs
node simulator/tests/upgrades.cjs
```

The optional `upgrades.cjs` replay needs the initial public commit `0ffb24964f637221b033abf11beb8943f4b49c9a` in local Git history. It serves that commit in a temporary profile, creates synthetic saves through Games, then reloads the current build. It reads no personal save files.

Each browser script starts a loopback server by default, uses fresh headless contexts, and writes visual evidence in a sibling `simulator-evidence` directory outside the site. `SIM_BROWSER` chooses a Chromium channel. `SIM_CASE` selects one named case in the play, enterprise, handling or regression suite. `SIM_PUBLIC=1` exercises the deployed site. `SIM_PREVIEW=1` targets the author's loopback preview on port 48473. Never set both. The public checks use local browser state and read-only site requests. They perform no external transactions.

## Structure and development

| Area | Responsibility |
| --- | --- |
| `data.js`, `core.js` | Tables, units, campaign profiles, deterministic event streams, weather, dates, IDs and cash |
| `engine.js`, `colony.js`, `apiary.js`, `recovery.js` | Transaction boundaries, time, daily colony cohorts, inspection consequences, gear, sites and transfers |
| `honey.js`, `business.js`, `operations.js` | Product inventory, sales, employment, routes, orders, credit, paperwork and ownership |
| `vault.js`, `runner.js`, `simulation-worker.js` | Validated local snapshots, conflict protection and aggregate calculations away from the UI |
| `app.js`, `ui.js`, `*-ui.js`, `labels.js`, `calendar.js`, `trends.js` | Input, accessible controls, calendar projections, pricing and label artwork |
| `yard.js`, `inspect.js`, `observations.js`, `view3d.js`, `lift-control.js` | Original landscape, visit state machine, representative comb and specimen views |
| `theme.js`, `game.css`, `theme.css` | Responsive layout, reduced motion, device palette and dark theme |

The website supplies its own local Three.js distribution, hive bees, macro bee, materials, brood, comb art and pest modules. This game imports them without editing the guide. Its yard, marks, stamp editor, jumping spider and fly are original to this simulator. The Games thumbnail comes from the game scene.

Add an action to the relevant model and route it through `engine.js`. Use cents and ounces. Validate before committing, test a refused transaction and a round trip, and expose the action in the appropriate view. Rendering must never collect income, draw biological event rolls from a shared mutable RNG, or advance time. Any new saved field needs a safe default or explicit schema migration. Test the shared viewer whenever the site updates its materials or model exports.

See [data dictionary](DATA.md), [evidence and tuning](SOURCES.md), [verification](tests/RESULTS.md) and [changelog](CHANGELOG.md). Beta limits include one regional profile, bounded stand positions, representative comb and cohorts, a simplified keeper and workforce, a limited collection of sale channels and a local fictional registry. This is a playable first campaign with room to extend its science and careers.

## Release and rollback

Include `simulator/` and the added card in `games.html` only. Compare the card against the latest main and verify that removing it gives the original page byte for byte. Recheck the shared viewer imports and old Games routes. Revert the latest simulator update to return to its predecessor. For complete removal, revert simulator-only updates newest first, then revert [the original entry and files](https://github.com/Kylefer1/Snowmansapiary/commit/0ffb24964f637221b033abf11beb8943f4b49c9a). If another site change has touched the same page, keep its edits and remove only the simulator card. Do not delete browser storage or reset branch history. Recheck Games and prior game links after a rollback.
