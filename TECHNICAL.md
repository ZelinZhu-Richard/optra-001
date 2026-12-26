# Inside Deckle

## The picture you can play

Open [the sample postcard](postcard.png) as an ordinary image. It shows a courier with a letter for a wing. Now download the original PNG, open **Postcards** in the game and drop the file on the scene. It's paused at tick 1,347, with a rise of 48 m. Rewind to the beginning. Take over before the match, leave it in the box and try the same jump.

### What travelled with the picture

The PNG carries **84 bytes of controls**. The game [prints a fresh frame](src/87_print.js) and appends a private, ancillary `deCk` chunk immediately before `IEND`. The [tape](src/58_tape.js) names a scene, edition, duration and shutter tick. A control word has two signed stick axes and three button flags. Holds use run lengths. Changing inputs use literal packets. A CRC checks the tape in both a file and a link.

The reader checks the edition, scene duration, packet bounds, checksum, stick ranges, reserved bits and final sample count. It reads at most 16 MiB of file data, scans at most 4,096 chunks and caps the tape at 4,608 bytes. It never decompresses the supplied pixels. The sender supplies neither positions nor player progress. The recipient can make a different jump, photograph that flight and send it back.

### What stayed on the island

Each [short flight](src/58_postcards.js) starts from the same staging and forecast in every copy of this edition. The ordinary [world tick](src/55_step.js) runs the courier at 120 Hz, loose paper at 60 Hz and the fire grid at 10 Hz. At each half second a [local rewind point](src/58_impression.js) keeps the mutable world. It preserves object identity on ropes and parcels, shares unchanged wind shadows, records altered fire cells and rebuilds the hot-air index without adding a tick of buoyancy.

Revisiting a played interval requires at most 59 new steps after restoring a frame. Entering an unplayed interval simulates the missing stretch. Taking over saves the old path for comparison, cuts later snapshots and records the new controls. The camera follows the current geometry. Press **T** for [an ink layer](src/76_card_lens.js) projected through that same lens. It marks the nearest point on a moving trapezoid, samples the local airflow or traces the wave surface. Scenery effects such as individual falling leaves can vary. The simulation owns the score.

### Reproduce the difference

Run `npm run test:cards` and `npm run test:rewind`. The latter makes 120 flights, changes direction or timing at 360 forks, then plays the new tapes linearly in a second copy of the island. The test compares 1,680 states, including fire fuel, heat, plume reach, the folded skiff and which wing caught a flock. The three built-in demonstrations occupy 60, 84 and 78 bytes respectively.

## The Unsent

**The floor you walk on takes flight.** Try **M → Map → Pale Finch** from steady ground in Adventure. Raise the jade wing while standing on its seal. On the red wing, time your jump to leave the paper at its fastest. Once the three letters come together, let the bird take you up. Press **E** in flight and walk out over the ocean on those same wings.

### How to fly a piece of terrain

The [body](src/19_heron.js) consists of fourteen rigid trapezoids. Each has an origin, a span direction, a normal and a crease direction. The renderer puts [the print and feathers](src/63_heron_art.js) in this frame. Two collision triangles per sheet use the same corners. At the pier, the tail supports the body. At takeoff, the breast becomes the root and the tail solver runs backwards to keep the seams closed. The collision surfaces retain their identities.

At each 1/120 s step the game [finds a rider’s coordinates](src/53_heron_motion.js) on the old sheet. It advances the hinge, then evaluates the same point on the new sheet. The displacement divided by the step gives the local velocity. The outer edge moves faster than the shoulder. Jumping picks up motion from the contact point, and the velocity normal to the sheet also pushes air into the letter glider. The airflow is a local approximation that fades with height and distance from the edge.

In [free flight](src/53_migration.js), banking turns the bird. Dives build speed. Strokes travel from shoulder to wrist to tip, with extra amplitude after a boost. A look ahead over the ridges gives the bird room to pull out of a dive. An outward speed estimate, including wind, starts a [turn](src/53_migration.js) before a fast bird reaches the map edge. The [helm](src/54_migration.js) hands steering to a circling pilot when you go for a walk. Reload during the lift and the game rebuilds that exact stage of the stroke. Once aloft it restores the flight state.

### Try to break it

- `npm run test:heron` plays [the seal puzzle](test/wing-course.mjs) from the beach using movement and action inputs, rotating through the six possible orders over 365 days. It reloads at intermediate stages and checks the original route on return.
- `node --test test/heron.mjs test/migration.mjs` checks contact, jump timing, takeoff, walking on a moving bird and save recovery.
- `node test/air-range.mjs 365` starts [a separate stress test](test/air-range.mjs) directly in flight after setting up a solved bird. The pilot uses fixed random seeds, changes course, boosts and saves then reloads eighteen times per run. It samples the corners of every sheet against terrain or sea level every nine steps.

In the 2.16 flight test, 365 three-minute flights ran for 7,884,000 steps. The smallest sampled clearance was 62.73 m. No run reached the 456 m limit at the centre of the bird. The largest change in helm position across a save and reload was 0 m. These results describe the tested inputs and sampled points. They do not bound every possible manoeuvre.

## The Reply

![A heron made from 432 swifts mirrors the folded wings above the sea](reply.jpg)

**The heron draws a second bird in the sky.** In flight, pin one of three flocks. Get the nearest wing close and time a wingbeat. With every catch, 144 swifts leave their spiral to follow the heron. Once the three flocks fly together, cross the deck and open the envelope.

### Two clocks in the same sky

- **Catching a flock.** At 120 Hz the game [measures the gap](src/53_return.js) between a lead swift and six wing panels. Bounds reject distant panels. For a close one, project onto its plane, test the tapered chord, then find the nearest point on each edge if the projection lies outside. The first tick of a stroke uses the shape you saw before the flex. A catch can still happen later in the stroke. The optional pilot estimates an intercept with wind and turn time and supplies bank and pitch inputs. A manual turn disengages it.
- **Drawing a bird in flight.** Each swift [steers to its own station](src/53_swarm.js) while adjusting to its neighbours. A spatial hash bins birds in seven-metre cells. The solver visits a pair once and applies opposite impulses. A full pass over 432 birds would check 93,096 pairs. In the reveal, each station is a point on one of the fourteen moving sheets, translated and scaled into the second bird. The two herons can beat their wings together even in a turn.
- **Light.** An [instanced mesh](src/63_swifts.js) renders the flock in one draw. A second draw uses a [short history of positions](src/63_afterglow.js) for the luminous trails. The [sea shader](src/60_gloaming.js) anchors the stars in world space. The marks stay with the sea as the camera sweeps over them. The visual simulation runs at the display rate, independently of the catch test.
- **Coming home.** [Pip](src/65_pip.js) can fly ahead toward a lost letter. The [search](src/54_pip.js) checks a fan of rays against world geometry. Flight, the reply, the companion setting and the safe return point survive a save. The bird never collects the mail for you.

Run `npm run test:reply` to repeat [365 trips](test/return-route.mjs) starting after the seals. Each uses a different forecast and one of the six possible orders. The pilot steers. The test waits between 0.20 and 0.82 seconds in range before asking for a stroke, walks to the tail and reloads on the way. In 2.17 all 365 returned home, with a median of 77 simulated seconds from just after takeoff to the end of the reply. These are automated timings. They exclude the puzzle and the takeoff sequence.

Run `node --test test/reply.mjs` for the [manual wingtip catch and formation checks](test/reply.mjs). A separate test counts every close pair to check the hash. The 15 and 60 Hz runs check the same flight record, a mean station error under one metre and a peak under four metres during the settled part of the shot.

## One Match

**A short experiment in Deckle · The Last Light**

Run `npm run test:match` in this checkout with Node.js 20 or newer. The [replay test](test/one-match.mjs) needs no network connection or third-party packages. It records a set of control inputs and replays them from a fresh beach with the same forecast. The table below shows the results recorded for the short film.

### What to look for

There is no launch pad in the north ravine. The courier throws a burning match onto a patch of loose paper. A few seconds later the same flight controls that barely lift a glider from the ground carry it above the cliffs.

Both runs begin on Flyleaf Beach under the December 25 forecast. A navigation test records the controls once. The comparison plays those controls twice, withholding the strike and throw in one run. The camera follows the courier. All movement, heat and wind come from the game.

| From the jump to the first landing | No match | One match |
| --- | ---: | ---: |
| Height gained | 1.50 m | 85.55 m |
| Time in the air | 0.94 s | 15.38 s |
| Peak upward airflow from fire at the letter | 0.00 m/s | 12.45 m/s |

The takeoff height was 13.4064 m in both runs. The table uses unrounded heights to calculate each difference. This measures one route in one forecast. Steering, timing, rain or another day’s wind can change the outcome.

### Inside the game

1. **Throw.** The match is a loose object with drag and a burn time. The dotted aim guide projects a flight without steering the throw. See [match projection](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/51_match.js) and [loose objects](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/40_things.js).
2. **Spread.** The island has a 150 × 150 grid. Every tenth of a second, burning paper passes heat to its neighbours. Rain soaks exposed cells. Moisture, fuel, wind, slope and terrain shelter all affect ignition. Nearby flames contribute to the height of a plume. The narrow ravine helps hold it together. See [weather](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/20_weather.js) and [fire and airflow](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/30_sim.js).
3. **Fly.** At 120 physics steps per second, the letter samples air at the courier. Hills redirect the wind. Hot air lifts the wing and charges its edges. Holding Shift spends that charge to cross the gap. See [the glider](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/50_player.js) and [simulation clocks](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/55_step.js).
4. **Remember.** Positions from the journey become ink on the wing, a postcard and a moving route across the 3D island. The route skips gaps caused by a rescue. See [the map](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/75_map.js) and [the route film](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/69_route_film.js).

### How the film was made

The shots use Deckle’s WebGL renderer, a recorded control sequence, directed cameras, slow motion and time cuts. The two jumps are shown together, followed by a replay of the rising air. The colour overlay on the ground samples the heat grid. Each gold thread follows the local air velocity around the wing, using a midpoint integration step. The spark close-up previews the next build’s animated matchstick. The grid, air threads, labels and split screen are explanatory additions to this film. Version 1 has the underlying flight, fire and wind simulation. The audio uses Deckle’s synthesized instruments and effects.

The test recorded 31,495 steps including the last few ticks after ignition. The summit lamp lit at 262.408 seconds. In one browser run the greatest position difference from the reference at 524 half-second samples was under half a millimetre. Exact rounding can vary across machines.

### Try the current version

While playing, press **T**, use **LT** or tap the compass. In [wind sight](src/81_wind_sight.js), the wing and the visible ribbons sample the same function. A fixed lattice follows the player and adds samples around narrow chimneys and active fires. Each [streamline](src/32_streamlines.js) follows the local velocity field at one instant. Changes in the forecast, your steering and the inertia of the wing will alter your flight.

A [single reusable mesh](src/63_weather_glass.js) draws the ribbons. Each vertex carries a tangent, a time along the curve and the local mix of heat and lift. The vertex shader keeps thin ribbons legible across the screen. The fragment shader moves the highlights in flow time. Slower devices use a smaller radius and fewer samples. Reduced motion holds the highlights still.

Each edition can be played from its own `index.html`. The source links above the film notes refer to Version 1. The test in this branch uses the current simulation, including [raised matchbook surfaces](src/61_matchbooks.js) shared with the browser. A new route or changes to physics may change the measurements.
