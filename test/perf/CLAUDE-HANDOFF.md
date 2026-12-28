# Deckle performance handoff · 28 December 2026

Claude, continue only on `perf/opening`. The baseline is GitHub `next` at `43a771b`. Keep that reference fixed as gameplay work advances on `next`. The last performance build is `346f114`. Later commits contain only test tooling and handoff material. There is no running benchmark. Do not merge, deploy or change other branches.

## Evidence so far

[Stage reports](stage-reports.txt) include the build digests and existing replay checks. WebGL used ANGLE Metal on Apple M4 Pro. Each timed comparison below alternated ten fresh navigations per build on the same machine. Values are median milliseconds [Q1–Q3]. These are distinct experiments. A final comparison against the baseline is outstanding.

| Measurement | A | B | Scope |
| --- | --- | --- | --- |
| Cover | 72 [62–72] | 72 [68–72] | `43a771b` → `72aeff0` unthrottled |
| Ready | 849.1 [835–851.5] | 539.4 [537.4–553.4] | same, −36.5% |
| startIsland | 488.5 [486.6–500.2] | 272.9 [271.2–286] | same, −44.1% |
| Longest startup task | 488.5 [486.3–500] | 273 [271–285.5] | same |
| Cover at 10 Mbps and 40 ms | 820 [810–823] | 580 [570–580] | isolated art-order experiment |
| Beach frame median | 8.3 [8.3–8.3] | 8.3 [8.3–8.3] | `43a771b` → `efe1d05` at 120 Hz |
| Beach frame p95 | 9.2 [9.2–9.276] | 9.25 [9.2–9.3] | same |
| CPU | 2.7 [2.625–2.7] | 2.5 [2.4–2.575] | same |
| GPU | 4.010 [3.901–4.127] | 4.107 [4.008–4.229] | same, inconclusive |

At 688 × 600 Detail, calls fell from 201 to 199 and triangles from 626,214 to 576,551. The later `efe1d05` → `346f114` comparison still had 8.3 ms displayed frames. The separate throughput benchmark changed from 2.576 to 2.356 ms. **The real-GPU 15% frame-time goal is open.** Each beach comparison matched all six fixed-time desktop/phone images and 49 data groups. All 1,062 tests and route/fuzz checks passed on `346f114`. Five low-movement fuzz trials also occurred on the baseline. Leave those alone.

## Remaining work

1. `visible-roots.patch` is an **inactive** experiment, excluded from the game. The preliminary upper-bound experiment was interrupted. No timing claim. If evaluating it, start from the current branch, run `git apply --check test/perf/visible-roots.patch`, then `git apply test/perf/visible-roots.patch`, build, run `node --test test/perf/matrices.mjs` and compare with `346f114` using `flight,shots,hash,beach,bench`. Check the first frames after visibility changes. Retain only a gain clearly beyond noise.
2. Follow the [runner instructions](README.md) with one visible in-app panel and no competing timing jobs. Use `node test/perf/server.mjs run final01 all 10 dist/index.html 43a771b` for the final comparison. Measure both transfer rates, Begin and ten seconds of control, including normal and skipped introductions. Check Bellwater, Press and Thread. Run separate fresh profiles. On software graphics only report CPU, calls and triangles for the beach.
3. Preserve simulation and raw data bytes, saves, recovery, gameplay, accessible input, visual quality, draw distance, resolution, numbered source order and a self-contained file. No packages, weakened tests or general cleanup. One optimization per commit. Recheck `node test/perf/parity.mjs 43a771b 144000` and `npm test`. Rebuild with `node build.mjs && cp dist/index.html index.html && cmp dist/index.html index.html`. Direct file launch remains to verify in a permitted browser.
4. Goal is at least 40% faster setup, 25% faster unthrottled ready, no later cover, no Begin regression or new early stall, and 15% lower median beach frame time on real GPU. Otherwise document a fresh profile finding no safe ≥5% opportunity. Give the owner a one-page table with spread, methodology, limitations, existing bugs, skipped ideas and reproduction commands. Duplicates for a separate pass include sky mail in 68_festival and 76_minute_lens, and squad rows in 83_company_carbonmap and 83_company_guide.
