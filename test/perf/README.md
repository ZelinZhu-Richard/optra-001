# Deckle performance checks

Use Node and a visible in-app browser tab. Keep other benchmarks and CPU-heavy tests idle while measuring. No packages are needed. [REPORT.md](REPORT.md) has the latest results. Run these commands in the worktree and use a fresh run name each time.

```sh
node build.mjs
node test/perf/server.mjs
```

Open http://127.0.0.1:8872/ in the side panel. Keep the tab visible and leave the game alone during a run. The page reports the WebGL renderer first. In a second terminal run

```sh
node test/perf/server.mjs run comparison all 10
```

After the tab says “Completed comparison”, run

```sh
node test/perf/report.mjs comparison
node test/perf/parity.mjs 43a771b 144000
node test/perf/kernels.mjs 10 work 43a771b fine
node test/perf/kernels.mjs 10 work 43a771b touch
node test/perf/lantern.mjs
node test/perf/views.mjs
node test/perf/woodland.mjs
node --test test/perf/daybreak.mjs test/perf/matrices.mjs
npm test
node build.mjs && cp dist/index.html index.html && cmp index.html dist/index.html
```

The server binds only to loopback. Stop it with Ctrl+C. Its only output files go into the ignored `test/out/perf` directory. The generated game has no benchmark hooks.

## Comparing revisions

`run NAME SUITE COUNT [B] [A]` compares the committed single file in A (default `43a771b`) against B (default `dist/index.html`). Give either as a Git revision, a path ending in `.html`, or `-` to omit that version. Use a comma-separated subset of the cases in `server.mjs` for shorter runs. Each timed pair waits for five quiet seconds: no other process at half a core, the rest of the machine below 1.5 cores together and below 2.5 cores in total. The Claude app, the window compositor and this server count as the test's own. Load is logged every second to `load.jsonl`. If anything heavy starts during a pair, both halves are thrown out and repeated on the strength of that log alone. The panel must also draw at a steady display rate just before and after each sample. The report counts discarded pairs and lists every valid range. Its 95% interval is a percentile bootstrap of the median paired difference (10,000 draws, fixed seed); a change counts only when zero is outside. `node --test test/perf/gate.mjs` checks these rules. Finish one run before starting the next. For instance, these are three separate experiments.

```sh
node test/perf/server.mjs run grass load,hash 10 HEAD HEAD^
node test/perf/server.mjs run setup profile 5 dist/index.html -
node test/perf/server.mjs run costs beach-profile 5 dist/index.html -
```

Profiles add timers to the current source boundaries or wrap draw functions. Use a build made from the current sources for the file timings. The rendering profile includes shadow draws, scene graph updates and timer queries for individual passes. The passes can overlap or share a driver timer interval. Their medians do not sum to a frame. Keep them separate from timing comparisons. The report gives run medians, interquartile ranges, paired differences and how often B took less time. The raw JSON Lines log includes interruptions. The driver repeats a sample if the game pauses on blur or its tab becomes hidden. A second visible panel can resume from the last completed observation. Keep one tab visible to avoid interrupts. An error or incomplete run fails the report.

## What is timed

- Each case alternates A and B in new same-origin frames, and the version that goes first alternates from pair to pair. The page is cross-origin isolated, which gives a 5 µs clock. Each navigation has a unique URL, no-store headers and fresh, isolated save keys. After each timing sample the harness releases the audio and graphics contexts, reloads its own panel and waits for animation callbacks before beginning another navigation. This excludes HTTP cache hits. The browser process, driver shader cache and loopback connection can stay warm.
- All builds are compressed once before navigation. `slow` sends gzip bytes over loopback at 1,250,000 bytes/s after a 40 ms wait. This models transfer time and one round trip for the single resource, excluding DNS, TLS, loss and congestion.
- Cover is the render time of the actual `#firstPrint` background from Element Timing or LCP. Ready is the first mutation removing `body.folding`. Init brackets the synchronous `startIsland()` call. Startup task is the longest observed task beginning before ready. `longest` includes the introduction and gameplay when present. The Long Tasks API has a 50 ms threshold and has missed tasks after Begin, so judge stalls in play from the frame timings. Every case also checks for HTTP subresources in the game frame.
- `open` and `slow` click the real start button, press Space at the next animation frame to skip the introduction, and time through the first play frame with a nonzero simulation clock. `natural` and `natural-slow` let the introduction finish. All four record ten seconds of play. `quick` shortens that window for diagnosis. `load` and its shaped variant `load-slow` end at the title. `bellwater`, `press` and `thread` check their destinations at both rates. A `-slow` suffix selects the shaped transfer.
- `beach` fixes the weather date at 16:00 UTC on 25 December 2026 and requests Detail, with a 688 × 600 CSS viewport and native pixel density. The camera stays at spawn. After 1.5 seconds of warmup it samples five seconds of animation-frame intervals, CPU frame work and the game's draw statistics. WebGL timer queries cover one frame in four. GPU timings exclude disjoint queries. The separate `bench` diagnostic measures throughput in batches of 25 fixed steps with a one-pixel readback after each batch. It does not measure displayed frames. Software renderers report only CPU, calls and triangles.
- `direct` plays for four seconds, then switches to the lowest quality step, which draws straight to the canvas as a conversation, the ferry or a duel can. It records the longest CPU frame of the three after the switch, the longest gap between frames around it and the number of linked shader programs before and after.
- `hash` checks raw typed array bytes, ordinary numeric arrays as float64, ordered collision bins and scene attributes for fine and coarse pointers. It also compares the resolved images for both cover orientations, three film posters and two portrait sheets. It does not read instance matrices or counts, draw ranges or canvas textures; `shots` and `flight` cover those through the pixels. `shots` compares the WebGL buffer and an in-browser raster of the game's HTML layers at 60 fixed ticks after opening each scene. It uses the same date, a repeatable random seed, a fixed CSS animation phase and a 1280 × 720 desktop, an 844 × 390 landscape phone and a narrow 390 × 844 window. The phone uses a JavaScript coarse-pointer media query override. The narrow window uses the native pointer so the comparison covers the portrait layout, including its separate cover image. This captures the game layers inside the browser. Physical devices and OS compositing are outside the check.
- `kernels.mjs [pairs] [B] [A] [fine|touch]` runs the core test fixture and the actual terrain, meadow and landmark builders, alternating fresh Node processes. Use `work` or Git revisions. The script checks array bytes and prints timing distributions for individual setup stages. It omits canvas gradients, graphics drivers and most runtime code. Use it only to isolate CPU changes.
- `parity.mjs [revision] [steps]` exercises the current engine against the original engine over three dates with the same input sequences. It checks the player's raw numeric bytes on each fixed tick and the simulation grids and dynamic objects at regular intervals. It also sends the old engine’s ticket, six postcards, film and duel through the picture and movie readers in the new build and compares their replays or recorded times. Existing file replay, save and input tests still run under `npm test`.
- `daybreak.mjs` checks renderer targets and error recovery during warmup. `matrices.mjs` exercises 1,000 changes to the scene, including hidden props returning to view and transitions between rendering modes. `views.mjs` checks the sea draw range and collapsed blades against Three’s projection matrices and the real instance positions.
- `lantern.mjs [B] [A]` and `woodland.mjs [B] [A]` compare geometry against the old engine by default. They exercise the moving Lantern Line and visibility changes in the canopy, terrain and shadows. The woodland script checks the contents of the buffers and that every change requests an upload. These CPU probes use the same vendored Three.js as the browser.
- `flight` uses the real input handlers, 600 fixed frames, a full camera turn and the saved reduced-motion option on and off. It compares raw WebGL pixels and the player pose every 15 frames.
