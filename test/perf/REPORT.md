# Deckle performance report · 29 December 2026

Baseline `43a771b` against `perf/opening`. The game was last changed in `896cd0d`. Apple M4 Pro, Claude desktop app's built-in browser, ANGLE Metal (a real GPU), 120 Hz. Work stopped at the owner's request before every planned comparison had run.

## Targets

| Target | Status | Evidence |
| --- | --- | --- |
| `startIsland()` 40% shorter | **Met**, unthrottled | 44.9% |
| Unthrottled ready 25% sooner | **Met** | 36.7% |
| No later cover | **Met** unthrottled, unresolved at 10 Mbps | No change beyond noise |
| No Begin regression | **Met** unthrottled, unresolved at 10 Mbps | Begin to control 14 ms faster |
| No new stall | **Unresolved** | One found and fixed. The first ten seconds of play were not timed |
| Beach frame time 15% lower | **Unresolved** | No valid A/B. Frames are pinned to 120 Hz |

## Opening, unthrottled

Median ms [Q1–Q3], 12 valid alternating pairs. The interval is the 95% bootstrap CI of the paired saving.

| | `43a771b` | Branch before the last fix | Saving, 95% CI |
| --- | --- | --- | --- |
| Cover | 74.9 [71.3–81.9] | 77.4 [72.8–82.5] | −6.7 to 6.9, within noise |
| Ready | 908.3 [811.3–916.4] | 575.4 [482.1–584.3] | 322.8 to 357.5 |
| `startIsland()` | 507.6 [485.1–517.4] | 279.7 [263.2–281.2] | 223.6 to 249.9 |
| Longest task | 507.5 [484.5–517.3] | 279 [262.5–281.3] | 223.5 to 250 |
| Begin to control | 221.1 [218.4–222.6] | 208.5 [199.5–213.7] | 4.4 to 20.9 |
| First direct frame | 77.0 [76.2–79.9] | **166.6** [165.8–168.3] | −90.7 to −86.5, slower |

The last row is a frame drawn straight to the canvas, as in a conversation, the ferry, a duel or the lowest automatic quality step. `149dfa7` had left its shaders to be linked in play. `896cd0d` links them in idle time after the title.

| Fix against its parent, 12 pairs | Before | After | Saving, 95% CI |
| --- | --- | --- | --- |
| First direct frame | 168.3 [166.7–169.3] | 79.0 [78.2–79.9] | 87.1 to 91.1 |
| Ready, title only | 582.4 [577.2–590.6] | 588.5 [582.6–596.4] | −19.6 to 6.5, within noise |
| `startIsland()`, title only | 285.6 [281.6–289.1] | 290.1 [283.5–295.6] | −21.3 to 2.7, within noise |

The final build was not timed directly against `43a771b`. The shader warmup before the title is 4.3 ms longer than in `43a771b`. Up to the title, tasks over 50 ms occurred only in parsing, `startIsland()` and graphics setup, all with baseline counterparts.

## Flyleaf Beach, 688 × 600, fixed Detail

Five valid profile runs of the branch before the last fix, not an A/B: frame 8.32 ms median and about 10 ms p95, CPU 2.38 ms, 199 calls, 576,553 triangles. Frame time is pinned to the refresh rate, so it can't show a 15% gain. CPU and GPU time must decide. The only A/B is from the previous session, without the load gate: CPU 2.7 to 2.5 ms, GPU 4.01 to 4.11 ms (inconclusive), calls 201 to 199, triangles 626,214 to 576,551. That doesn't suggest the target would be met.

Fresh profile, median ms (passes overlap): `tickFrame` CPU 2.37, of which drawing 2.06, shadow pass 0.27 and world matrices 0.19. GPU world 4.35, air 1.81, filter 1.09, print 0.96. World matrices are 8% of the CPU frame, which caps what `visible-roots.patch` could save. A safe 5% is therefore not ruled out.

## Checks

- **Identical to `43a771b`:** 18 desktop, phone and narrow images, world data for fine and coarse pointers, and 600-frame flights with reduced motion on and off. The final build matches the branch before the fix on the same set.
- **Tests:** `npm test` passes on the final build. `index.html` and `dist/index.html` are byte-identical (`8c80a39c…`).
- **Parity:** the final build matches `43a771b` over 144,000 steps on each of three dates, plus a saved ticket, six postcards, the film and the duel.

## Limitations

- Not timed: 10 Mbps, `#bellwater`, `#press`, `#thread`, ten seconds of play, the full introduction, and each earlier optimization against its parent.
- Other projects kept the Mac busy for hours. 17 attempts were discarded on the load log alone (7 and 2 in the comparisons, 1 and 7 in the profiles).
- The browser's long-task log missed tasks after Begin, such as the 167 ms direct frame and the 90 ms Begin click (93.1 ms in the baseline, 91.3 ms on the branch). Stalls in play must be judged from the frame timings.
- One `43a771b` direct frame took 181.8 ms. It is included.
- The Safari and Firefox paths of the fix were checked with a simulated graphics layer only. Opening the file offline was not tested in a browser. The harness saw no network requests from the game.

## Bugs, skipped ideas and duplicates

- **Fixed:** the direct-frame stall above. Review of the fix also found and removed a long task in browsers without idle callbacks and a blocking read in those without parallel linking.
- **Existing:** five route-fuzz trials hardly move, also in the baseline.
- **`visible-roots.patch`:** still inactive. Pixels, tests and parity match, but its A/B never ran.
- **Partial uploads of the wild-ink sheet:** 74% less data sent at the beach with identical pixels. Untimed, so not included.
- **Skipping unlit lamps and shadows on faces turned from the sun:** rejected. One pixel in 2.8 million changed by 1/255.
- **Duplicated code:** sky mail in `68_festival` and `76_minute_lens`, squad rows in `83_company_carbonmap` and `83_company_guide`.
- **Conflicts with the handoff:** it compares the patch with `346f114` and runs `all 10` without a load gate. The task's rules were followed instead.

## Reproduce

Start `node test/perf/server.mjs`, keep http://127.0.0.1:8872/ visible, then run these one at a time. [Every valid run](final-reports.txt) is listed separately.

```sh
node test/perf/server.mjs run opening direct 12 8c0372c 43a771b
node test/perf/server.mjs run fix direct,load 12 896cd0d 8c0372c
node test/perf/server.mjs run remaining open,slow,natural,natural-slow,bellwater,press,thread,bellwater-slow,press-slow,thread-slow,beach 12 896cd0d 43a771b
node test/perf/server.mjs run shore beach-profile 5 dist/index.html -
node test/perf/server.mjs run proof shots,hash,flight 1 896cd0d 43a771b
node test/perf/report.mjs opening
node test/perf/parity.mjs 43a771b 144000 && npm test
```
