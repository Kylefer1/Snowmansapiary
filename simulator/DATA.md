# Save and simulation data dictionary

Schema 2. The static client owns one game object per slot. Numeric currency is integer US cents. Weights are ounces unless a field below specifies otherwise. Time in the world is measured in whole simulated days. All rates, bounds and prices in this file describe the game. [Evidence and tuning](SOURCES.md) separates observations from assumptions.

## Identity, isolation and replay

| Key | Meaning and invariant |
| --- | --- |
| `version`, `seed`, `serial` | Schema ID, integer seed 1–2,147,483,646 and last allocated local ID. A record's durable key includes its slot. |
| `lab`, `infinite`, `weather`, `weatherUntil`, `dryUntil` | A developer file belongs only in `developer`. Campaigns reject developer funds, active weather overrides and the test flag. Spend offsets are separate developer entries. |
| `started`, `retired`, `strict`, `sideTrade` | Career lifecycle, no-credit pledge and permission for repair and equipment work. `endowment` records a new venture's opening capital after a buyout. |
| `day`, `founded`, `clock` | Day zero is April 1, 2027 UTC. Optional `founded` offsets a seasonal handover without earning prior experience. `clock` is an epoch millisecond watermark. Career limit is day 36,524. |
| `mode`, `paused`, `returnNote` | Season waits between actions. Real time accumulates complete 24-hour periods, preserves fractional time and stops after at most 45 days, a new swarm or a loss. Excess elapsed time is consumed, with a summary, so a reload cannot apply it again. Vacation and switching modes move the watermark forward. A device clock correction cannot move it backward. |
| `difficulty`, `custom`, `settings` | Profile independent of time. Optional risk, swarm window and recovery overrides. Per-slot graphics, guidance, effects, ambient audio, motion and playback speed. The light/dark/system preference is device-wide under the simulator prefix. |

`core.noise` is a repeatable game sampler. Weather uses the seed, day or multiday weather period, and named-by-number stream. Hive rolls add the stable hive ID and event stream. A camera move, a new frame render, opening the calendar or replaying a spider catch cannot advance any process. `transition` clones, runs the action and returns a proposed state. The caller validates and commits before replacing the current save. The bulk worker has no storage access or notification duties. If unavailable, its caller runs the same uncommitted operation locally.

Ledger rows, hives, swarms, lots, letters, reviews and accepted orders have incrementing IDs. Journal references reuse their original ID, as do registry records referring to a letter. Periodic duties use a source and due day, such as a loan ID with its next installment day, hive ID with a review date, or business with a 30-day pay period. The calendar constructs derived keys without adding jobs. Daily stepping processes one day at a time, updates the source's deadline, delivered state or removal, and saves that together with the day. A one-time event cannot be delivered again from that revision. Day-specific sales also check `lastMarket`, `directDay` or `shop.last`.

## Yard, cohorts and food

| State | Internal representation | Player observation |
| --- | --- | --- |
| `sites`, `location`, `selected` | Unique property keys, improvements and installation days, nuisance, arrears and value. An occupied stand is unique by site and plot. Maximum of 4 + 24 + 96 + 1,200 stands. | Survey, capacity and costs, selected site, eight-stand yard pages and overview. |
| `stand`, `tilt`, `wear`, `weeds`, `barrier`, `leak` | Foundation material, degrees of settlement, remaining support condition, vegetation, physical barrier and gaps. Load in pounds combines woodware and stores. | Level reading, condition, visible grass, ants, water and available maintenance. |
| `parts`, `width`, `orders`, `spares` | Eight- or ten-frame sets. Slot type fixes depth. Board, deep, deep frame set and cover are required. Matching medium super, second deep, grid, guard and strap are optional. Components track condition, age, origin, paid cost and return window where applicable. | Supplier quote, fit errors, inspection, stock and return choices. A set represents compatible frames together. |
| `adult[5]`, `males` | Nurse, house, guard, forager and winter worker counts plus adult drones. Workers move among age/task groups. | Entrance activity, rounded frame coverage, or confidence interval from a monitor. |
| `eggs[21]`, `drones[24]` | Age queues for developing workers and drones, youngest first. The last index emerges. `superCells[21]`, when present, is a subset of `eggs` in the medium box. | Representative eggs, open larvae, capped patches, empty cells and protected mixed frames. |
| `queen`, `queenDue`, `queenAge`, `line`, `breakDays` | Laying, absent, raising or virgin. Mating depends on weather and can fail. Breeder parameters reflect maternal laying and delayed turnover of adult traits. | Queen or evidence of laying, empty cups, developing cells, replacement attempts and brood gaps. |
| `swarms`, `pending`, `cells`, `swarmRisk` | A moving group takes the old queen, worker cohorts and some food. Location, reachability, catch attempt, expiry and possible later departure live in state. | A cluster, clues on the comb and a game-day action window. |
| `honey`, `crop`, `nectar`, `pollen`, `feed` | Ripened floral honey, sale-eligible subset, incoming nectar, pollen index and non-saleable supplemental food. The nectar pool is an ounce-equivalent abstraction with a ceiling. | Recent frame check enables weighing. Limited harvest after holds, reserve and protected frames. Feed stock remains separate. |
| `snow`, `damp`, `vent`, `insulated`, `starved` | Snow obstruction, moisture burden, standard/upper/quilt airflow, insulation and accumulated shortage. | Entrance, moisture cues, food, forecast and winter log. |
| `mites`, `viral`, `beetles`, `moth`, `ants`, `rob` | Latent pressure measures. Mites use a modeled per-100 index. Other indices have no real diagnostic unit. | Symptoms, pests and a separate simulated sample of 300 adult bees. |
| `sample`, `course`, `lastMethod`, `repeats`, `hold`, `review` | Dated count and use flag, active method, repeats, harvest hold and fictional inspector case. | Prerequisites, limits, follow-up date, movement hold and potentially irreversible loss. |
| `spider`, `prey`, `lastHunt` | Presence, dated fly/bee events and one-event-per-day guard. `spiderBees` and `spiderFlies` are cumulative. | Last 30 days of observations, today's replay, relocation and removal. |

**Accounting for living bees.** Each transfer floors its share by cohort and leaves the remainder at home. For an interval, ending adult strength equals opening strength plus emergence and incoming adults, less deaths and outgoing adults. Drones are included in `born` and `lost`. The queen is a separate state. Eggs enter queues once. Development transfers out at emergence. Physical losses affect brood and worker labor. A replacement may use a young larva. Splits share deep brood and food. A swarm carries no brood. A capture moves the existing cluster into a prepared hive. Replayed animation never books prey. Developer population edits intentionally establish a new test condition.

**Food accounting.** Floral gathering enters nectar. Ripening is limited by comb space. Excess, spoiled or robbed food can leave the model. Feeding can support workers but cannot add to the floral crop. Consumption draws from supplemental food first. The saleable subset cannot exceed the ripened honey. Starting reserves are excluded. Extraction subtracts once from the hive and increases bulk stock. The optional grid limits new brood above it, and existing brood runs on the normal emergence queue. The game reserves two center frames while they contain brood.

**Inspection and skills.** `stress` depends on weather, handling, minutes, frame lifts, smoke, gear, skill and temperament. It decays on subsequent days. `confidence`, `stings`, `restUntil`, `helpUntil` and `skill` govern handling and recovery. Skill is capped at one careful visit gain per hive per game day. A recovery break can leave office tasks available. This represents confidence and available labor only.

**Evidence.** `reading` and the last twelve `history` items capture visit time, findings, coverage, face numbers, box layers and an optional 24 × 10 illustration encoded as cell categories 0–5. Outside-only visits do not confer central brood findings. `monitor.readout` includes date, estimated range, mass in pounds, °F, humidity and change. Battery and damage can leave stale readings. `notes`, `log` and `archive` preserve a bounded history and the reason for each recorded loss. A full state export contains the hidden quantities too.

## Business and products

| Record | Rules |
| --- | --- |
| `ledger`, `cash`, `income`, `expenses` | Signed cents by category. Operating sales increase income and operating expenses increase expenses. Asset transfers, capital, developer offsets and loan principal bypass operating surplus. Each balance must reconcile. Retain 850 recent rows, cash carried forward and compacted operating subtotals. Annual results close before January 1 activity. |
| `bulk`, `bulkCost`, `packs`, `batches` | Unbottled ounces, unallocated extraction cost, complete packaging sets and sealed lots. Each lot retains name, art, ink, optional 64-bit drawing string, size, quality, quantity and cost. The last jar absorbs any cents left by rounding. Older lots have a unit-cost fallback. |
| `harvested`, `soldOz`, `discarded`, `wax` | Harvested ounces must equal bulk plus all sealed weights plus sales and discards. Wax and the fractional cappings counter are separate. |
| `roll`, `prints`, `sheetStock`, `inkPrints` | Thermal and sheet supplies and service counters. A paid refill reduces cash once. Printing consumes the stock without charging for the same ink or roll again. |
| `price`, `receipt`, `autoMarket`, `webOrders` | Saturday stall receipt records fee, units, price, allocated cost and margin. A delegated stall reserves staff time or uses a shared seller in Real time. Web orders have IDs, quantities and deadlines. Shipment consumes actual inventory and postage. |
| `staff`, `routes`, `trip` | Trained worker count, task, pay arrears and used hours. Route quotes limit stops by hours, season and eligibility. A site's paid trip day prevents duplicate travel charges. A grower assignment diverts forage and pays only if the colony can complete it. |
| `shop.stock`, `shop.plans` | Prepaid lots include cost, price, quality, delivery day and remaining quantity. Sales respect delivery and demand. Defects can cost a unit. A repeat order checks paid transit, available stock, a maximum price and the reserve after purchase. No new order while the product is in transit. |
| `loan`, `annual`, `exitValue` | Secured note with balance, rate, term, next payment, missed count and restructuring flag. Interest rounds up to cents. A default can sell assets. A buyout considers operating history, condition, debts and reputation. Only a closed enterprise can fund a new career. |
| `mark`, `records`, `mail`, `web` | Local simulated registration, dates, basis, conflict, notice and status history. Fake fees affect the game ledger once. Registry documents are distinct from inbox claims. URLs and mailboxes in the simulated business use reserved .example names. |
| `hours`, `gear`, `fuel`, `side` | Owner has ten work hours per day. Tools and supplies persist. The neighbor job debits materials, sets a due date, pays at delivery, then clears and sets a cooldown. |

## Durability contract

IndexedDB `snowmans-apiary.simulator.v1` has a `slots` store. The database version and save schema are independent. A row contains revision, raw JSON and a small display index. `campaign-1` through `campaign-3` and `developer` share no balances. Suffixes `:previous`, `:backup`, `:safety` and `:damaged` distinguish snapshots. A single transaction reads the current revision, checks the caller's expected value, stores any snapshots and writes the new primary. BroadcastChannel is an early warning. The transactional check still works without it.

Version 1 imports fill preferences, legacy ledger and crop defaults on a copy. Future versions are refused. The save parser bounds sizes, nesting, numeric values and lists, checks types, options, spatial collisions, several cross-record references, transaction totals and inventory balance. It does not authenticate a file's author. Export size is bounded for import at 18 MiB. Keep a separate export for long careers. Device preference keys end in `.theme`, `.active` and `.campaign`. The game has no save synchronization endpoint.
