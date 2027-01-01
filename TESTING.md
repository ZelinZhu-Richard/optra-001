# Testing Deckle

## Reproduce the playable file

Use Node.js 20 or newer. All dependencies used by the game are in this repository. A clean checkout needs no package install.

```sh
node build.mjs
node test/offline.mjs
node --input-type=module -e "import fs from 'node:fs'; if (!fs.readFileSync('index.html').equals(fs.readFileSync('dist/index.html'))) process.exit(1)"
```

The last command exits successfully if the rebuilt game and the published file agree byte for byte. The offline test checks the inline scripts, element IDs, two loading views, embedded portrait sheets, font faces and license notices. A social card in the head of the page gives link crawlers an image address. Playing the game requires no network calls.

## Automated play

| Command | Coverage |
| --- | --- |
| `npm run test:vesper` | Swing, roll, release, reload, check the two coats and wing joints, then play the first four attacks using only the prompts |
| `npm run test:light` | Checks both opening routes, the launch, three guardians, Blackfin, the summit, all 4,896 lantern orders and the clerk’s handoff. |
| `node --test test/crew-afterimage.mjs` | Tests the live fork on either side of a block, practice isolation, playable prints on all difficulties, malformed data, echo rig disposal, all three challenges and controller shortcuts. |
| `npm run test:study` | Compare movement tick by tick across 365 daily skies. Check the blue and gold timings, the wing, all six examples and the untouched journey. |
| `npm run test:noon` | Check the six attacks, challenge media, save recovery and Sunstep, then walk from spawn to victory and back through an archive on 365 dates. |
| `npm run test:wing` | Exercises the landing, saved flight, chart and race packet, then flies 365 ordinary and 365 three-star rescues. |
| `npm run test:solo` | Loads a Version 1 Rookery journey, exercises both wingbeats, walks on the flying heron and checks the original island systems. |
| `npm run test:second-sky` | Replays the moving crane, jumps across scenes, changes the outcome and imports DI2 photographs and movie headers. |
| `npm run test:sky-year` | For 365 dates at departure and again in rain, rebuilds each demonstration on a different day, then wins with an attack and loses by waiting. |
| `npm run test:crane` | Checks the moving wing, the letter ending, Storm Relay, nine fighters, both parasols, the clock and 3D replay. |
| `npm test` | Builds the page. Exercises traversal, fire, weather, saved journeys, duels, sea events, route replay, rendering decisions and controller input. Also runs movement and collision stress cases. |
| `node --test test/swoop.mjs test/canopy.mjs test/vortex.mjs` | Exercises dive and release, persistence, pins, seam bounds, wet wings, opposed jets and the moving wake. |
| `node --test test/crew-beasts.mjs test/crew-foldsmith.mjs test/crew-ninth.mjs test/crew-lessons.mjs` | Checks the eight weapons, both skies, all benches, co-op attacks, earned abilities, finale cameras and practice. |
| `npm run test:post` | Plays all eight film challenges and verifies handoffs, cameras, score and movie timing. |
| `npm run test:sound` | Flies the sea passage both ways, changes pilots and checks the camera against the live skeleton. |
| `npm run test:pleat` | Checks the folding streets, requests, glider powers, saves, camera, combat and both rescues. |
| `npm run test:seals` | Flies the beach course at three launch times on 365 dates with a precise pilot and a delayed eight-way stick. |
| `npm run test:sea` | Checks the reflection, the wave at Blackfin's ribs, the swimmer, the wing tips and the sound of the swell. Then sails the four-post route. |
| `npm run test:folio` | Checks page motion, redirects, print data, save isolation and all nine miniature scenes on a real terrain grid. |
| `npm run test:crew` | Verifies melee contacts, projectile guard timing, poses, switching, all lesson goals and story clears. Runs a further 365 seeded fights. |
| `npm run test:ticket` | Compares contact against the full island, visits every master frame in shuffled order and solves missed attacks on 104 branches. Checks exact reloads and malformed data. |
| `npm run test:lantern` | Tests couplings, contact triangles, 749 boarding positions, rescues, the fan, charge windows, ticket rejection and exact reloads. Rides a complete lap on each of 365 forecasts and walks all nine roofs. |
| `npm run test:night` | Uses ordinary inputs on all 365 dates at both difficulties. Checks every spark, both kinds of lateral attack, the low thread, a save in each run, damage, rescues and both personal bests. |
| `npm run test:firefly` | Launches from standing, a gliding turn and a moving train. Changes the carriage and position around the circuit. Saves during the opening, reloads, unfolds and measures the resulting climb. |
| `npm run test:minute` | Checks timing, retakes, credit, binary readers and stereo event times. Tries all 493 possible input times in each of eight shots and checks the two automatic choices. |
| `npm run test:yesterday` | Solves nine clockwork pages alone and in pairs at 66 input cadences per page per mode. Tests the reversible courier across 365 weather forecasts. |
| `npm run test:wild` | Runs 17 focused checks, then attempts all three rescues on 365 dates from the start of the day and again in the first shower. |
| `npm run test:dens` | Walks from Flyleaf to all three dens on six dates with three save round trips each day. Use `node test/wild-walk.mjs 365` for a full year. |
| `npm run test:pages` | Checks swept crossings, camera projection, nested crops, spark trajectories, saves and the unlocked route. Plays all three Facing Pages trials on 365 dates. |
| `npm run test:swoop` | Tries a fixed bearing at a time, seeking three successive gold catches from the starting beach on 365 dates. |
| `node --test test/endless.mjs` | Checks the double cover, derivatives, gate intersections, flight recorder, media envelopes, lens path, 39-joint koi and saved rivals. |
| `npm run test:endless` | Simulates both difficulties on 365 courses. Checks mirrored offsets, airspeed, clearance and the exact final state of 730 recordings. |
| `node --test test/resonance.mjs test/aperture.mjs test/reverse.mjs test/press.mjs test/bellstep.mjs` | Checks arrival times, sound shadows, shoals, depth of field, the cable and guide, camera clearance, arm geometry, attack windows and the return of a wave on land. |
| `npm run test:deep` | Sends 365 pilots through all three districts and six echoes, rotating the order. Checks clearance, the tow and each objective. |
| `npm run test:reef` | Tests 1,095 races over 365 currents, the lead-in and splits, and the precision of the fastest lap recording. |
| `npm run test:press` | Engages the Typesetter 365 times, alternating counter and evasion strategies and testing 37 deliberate losses before a rematch. |
| `npm run test:dive-saves` | Compares an uninterrupted voyage with its restored copy at each tick over six voyages, including the active wave, winch, battle and ending. |
| `node --test test/cinema.mjs test/film-print.mjs` | Regenerates the original flight. Checks every byte against the title film, nine camera rigs, undo and redo, invalid inputs, a full 21,600-tick movie, MP4 offsets, audio alignment and stereo levels. |
| `npm run test:cinema` | Simulates 365 wins, 365 losses and 365 branches, plus 365 short clips. Re-encodes and seeks the films and compares control words, cameras and state. |
| `npm run test:storm` | Flies 365 fights using only the planner and ordinary controls. Replays every result, then checks steering and collisions for ten patterns from 365 starting states. |
| `npm run test:ray` | Samples the freed ray over twelve laps, testing the body, wingtips and every tail ribbon against the island. |
| `npm run test:villages` | Simulates 365 days of weather samples, 25 fires per forecast and repeated mid-stride saves. Checks 24,090,000 positions against terrain, surfaces, water and other residents. |
| `npm run test:rain` | Travels on foot from the beach to Kit and the three recipients over 12 forecasts. Reloads after each conversation. Use `node test/rain-round.mjs 365` for a year. |
| `node --test test/villages.mjs test/rainmail.mjs test/tinboat.mjs` | Exercises 300 routes, reversed edges, corrupted saves, all six delivery orders, scarf grip in a storm and the light, kite and bells in the tin. |
| `npm run test:silk` | Tests all three launches on 365 dates. Checks the cable length and speed cap, saves, then glides each restored route without steering. |
| `npm run test:cards` | Plays all six postcards, checks swing estimates at 16 moments and control hints at every tick, compares scrubbed and straight-line states, checks a deliberately failed route and rejects malformed or damaged input tapes. |
| `npm run test:rewind` | Changes direction or timing three times on each of 160 flights and checks the resulting tape against a second simulation. |
| `npm run test:reply` | Starts with the heron solved. Tests the three moving flock encounters in all six orders across 365 forecasts. Checks flight, walking, the reply, mid-scene reloads and the return home. |
| `node --test test/reply.mjs` | Checks the wingtip, manual override, companion search and saving. Compares a spatial hash with exhaustive pair counts and a 15 Hz formation with 60 Hz. |
| `npm run test:heron` | Reaches Pale Finch from the beach by map. Solves the three seals in rotating orders over 365 consecutive days. Checks saves on moving paper and during takeoff, then returns to the starting point. |
| `npm run test:sky` | Stress tests three minutes of free flight on 12 dates, measuring wing clearance and position across 18 save round trips per run. `node test/air-range.mjs 365` covers a year. |
| `node --test test/heron.mjs test/migration.mjs` | Tests individual creases, moving surfaces, footwork, controls, saves and recovery. |
| `npm run test:match` | Replays one ascent twice. Compares the same jump with and without fire, then checks the recorded path to the lamp. Read [One Match](TECHNICAL.md). |
| `npm run test:weather` | Compares four ascent strategies and a fifth guided by the swallow across eleven forecasts. |
| `npm run test:flight` | Repeats the launch-grate tutorial with 365 daily winds. Follows the flight prompt from eight camera headings with delayed steering and checks that each flight reaches a seal. Checks that the camera keeps its bearing, the wing rises and forward input gains ground. |
| `npm run test:odyssey` | Plays the six orders of the three sea challenges. Delivers all six letters, lights the summit, sails the route, unlocks the northern story and restores a save five times in each run. |
| `npm run test:year` | Exercises five ways up the mountain over a year of weather. This is a long test. |
| `node test/year.mjs 2026-12-25 7 guide,walk` | Runs just the first week on two routes. |

The Node tests run the game’s fixed-step simulation. They supply steering and action inputs. Some focused tests place the player or hazards at a specific point. The six full expeditions start at the beach. No GPU, browser, audio device or real controller is involved in those runs.

## Catch the Light

1. On a fresh adventure, try each turn after unfolding. Fly once without hitting the final beat and once with a clean catch. Pause on the approach, switch away and come back. Land, light the grate and jump twice. Check that the letter rises and a single match is spent.
2. Return through **Continue**, reduced motion, **More → Film studio** and `#firstlight`. The recording and save belong to the adventure. A studio flight should leave them alone. Check the old opening under **The Dispatch**.
3. In **Duels**, let each guardian's rush cross Tuck. Check the brief print through the nearest wing, roll, counter, defeat replay, retry, victory and return. Try **Practise this dodge** on a defeat while holding Attack. Pause on the arrow. Dodge, follow any counter, try again at speed, miss the cue, then land the same dodge. The original loss and the island save should stay intact. Once Vesper is free, fly against Blackfin. Lose, retry, cut the last knot and return to the same place. Check for a visitor at sea.
4. Return one letter and check the postmark. Light the lamp. From **Home flight** select three memories, take off, pause and leave before giving the lantern. Check the record again. Deliver it, read the reply, reload, and check the stamp order on the bag. Repeat with another order, then put the lantern away.
5. Repeat on a narrow phone viewport and with a controller. Check focus after leaving a sheet, turning sound back on, changing motion preferences and disconnecting the controller.

### Light the way

Run `node --test test/packet.mjs test/first-thread.mjs test/morrow-flight.mjs`. The model check covers 2,688 poses across eight screen shapes, three wrist angles and 1,152 arrivals at the six wax seals. The flight check projects 154,015 views including the two banked turns and the companion roll.

In 864 paired scripted trials, tap too briefly to catch the fork. Follow only the text cues with 17 to 45 ticks of response delay at 15, 30 or 60 input samples per second. Compare the previous cue intervals against the added recovery intervals on the same flight. The totals were 3,122 and 4,245 stars. The script caught all five available stars in 789 trials with the extra cues. This measures what a prompt follower can recover. Player testing is still needed for discoverability.

In the in-app browser, press as the island opens and turn it. Pause, restart and let the letter go. Wait for automatic opening, skip to shore and try both banks. Repeat on a phone layout, including short landscape. Open **The Dispatch** and a race separately to check the original shots.

### Under the Brim

Run `node --test test/first-dive.mjs test/first-thread.mjs test/first-lace.mjs`. The dive tests project the corners of the moving wings through the freefall and turn. They also check the glove, the light under the hat and a second look at a pose after seeking back.

* Watch the swallow at full upstroke during the first second of freefall. Unfold early and late in portrait and landscape, with a hard turn either way. Check that the threads still leave from the tips and the stars are reachable.
* Catch the light on either side, then miss and wait for Vesper. In the close shot check the red compass, the reflection when Tuck opens his eyes and the ink on the bright side of the hat. Repeat with the old coat and Calm camera.
* Skip, finish and restart. Play The Dispatch or follow the original trail guide and check that its gold wings are plain again.

### Edda’s Breath

Run `node --test test/first-edda.mjs test/first-edda-rig.mjs`. The checks include delayed beats after manual and automatic unfolds, the tower and fin clearances, portrait framing, book crossings, silenced seeks and a reverse read through the original card codec.

1. In `#firstlight` open immediately and beat early. Try again on silver. Watch for eight rooms, then fifteen. Let the game open the next letter. Check that the first star is in view as silver arrives.
2. Pause before the call, after it and on a hard bank. Check keyboard, touch and controller prompts. Stay wide long enough for the release cue, then come back through the ring.
3. Fly without answering, let a rival fly, and scrub across the opening backwards. Check that the library darkens in reverse and the moving light reaches its old scoring point. With Calm active the whale stays at sea.

### Follow the swallows

Run `node --test test/first-guide.mjs test/first-guide-rig.mjs`. The [release tests](test/first-guide.mjs) fly copies to the next star, then follow the visible cue with delayed keyboard, stick or touch input at four update rates. The [rig tests](test/first-guide-rig.mjs) rewind both flocks, look for discontinuities as the route locks, compare a perfect turn with a normal hit and measure clearance from the lens and pilot in a late reversal.

In the game, switch from A and D to the arrows midway through a bank. Check the key on the release cue. Fly both ways, then let the wing open by itself. With reduced motion, open the flight from the title and check that the choice still names a path.

### Wings in time

Run `npm run test:light`. [Unfolding](test/first-lace.mjs) covers crease and bridle clearance, the two gloves and all 117 attachment points. [Replay](test/first-reply.mjs) reads both sides in reverse and checks the old tape bytes. [Rig tests](test/first-reply-rig.mjs) check 39 ribs, the pivot and 60 combinations of steering, timing and aspect ratio.

1. Unfold when the swallow first pulls away, then again on a new flight after the fall begins. Also let the letter open itself. Watch the packet leave the raised hand and the far cords unroll.
2. Bank left for Lune or right for Marble. After the third star press E, Y or the wing button as the lights meet. Keep steering. Pause while inverted and resume. Check that the partner passes through the high star as it turns silver.
3. Try an early beat, a late beat and a miss. With reduced motion, try a studio flight. The response should leave the camera level and omit the roll.
4. In Race the Dawn, watch the flight and scrub over the call in both directions. Practise star four and try a different answer. Practise star five and check that the previous answer comes along. Return to the original score and adventure.

### Vesper’s feather

Run `node --test test/packet.mjs test/first-dive.mjs test/first-wakes.mjs test/first-plume.mjs test/morrow-flight.mjs` for the moving hands, camera cuts, rescue, feather, trails and recorded early presses.

1. Press Unfold while the letters are still in Tuck’s hands. Look for an immediate spark, then a single opening. Trace the swallow to his glove. On the other route, leave the silver circle alone and watch Vesper pass the swallow from her beak.
2. Follow the feather across both camera cuts. Pause as Tuck lifts it, resume, then light the grate on the very first prompt. Check the camera and the match count.
3. Open **Photo** on both coats. Look for the red edges of the feather. Return to **Duels**, free Vesper, return to the beach and check the blue feather. Save, quit, continue, glide and use Tailwind. Check the glow again with reduced motion on.
4. Skip a new opening before the catch. The hat should be bare. Repeat with a studio flight over an existing adventure and verify the saved hat still matches the original flight.

### Under Her Wing

Run `node --test test/brass.mjs test/first-lace.mjs test/hill-print.mjs` to check both grips, the four rivets, the wax border, focus timing and both arcs of light.

* Follow the unfolding glider for at least a few frames before judging the cords. The line thickens as the page takes the weight. At the catch, look for two cords pulling on opposite ends of the grip and a darker palm under the glowing swallow.
* Compare both sides on the full renderer and in Speed. The full renderer should keep both faces sharp while the far shore softens. Both should hold the bird in the hand.
* A fresh adventure in Calm should start on the beach. A Calm rehearsal should open paused. The new fittings and lens treatment stay out of Calm and the classic coat.

Run `node --test test/first-dive.mjs test/iris.mjs`. The rig sends rays from the lens to both of Tuck’s eyes, checks Vesper’s beak against the moving swallow and rewinds the lights. It covers both routes, all three outcomes and banks in either direction.

* Catch on silver, catch early and wait for Vesper. On an assist, watch the swallow go from beak to glove as the courier turns to look.
* Try a narrow phone. Follow the hawk’s amber eye around the departing swallow. Wait for the feather to fall.
* Replay backwards over the handoff, then fly with Calm camera. The original forward flight should hold.

### The Star Thief

`node --test test/magpie.mjs test/magpie-rig.mjs test/morrow-flight.mjs` checks the two locks, presses on cooldown, a spectator landing, the catch hold and both flocks. It compares decoded input tapes with the original flight, replays a mixed-rate flight, measures actual stamp positions and checks the two pursuers on four screen shapes.

For the short route, start a fresh adventure with motion on. Press **Space** during the model island shot. Leave the steering alone. Press **E** as the companion rolls, again at the high star and once as the last circle closes, each on silver. Expect one gold centre and five blue diamonds at Flyleaf Beach. Dive to Vesper with **X**. Restart before landing for a fresh score, or use Film studio to check that a rehearsal carries no extra stars home.

### Borrowed Light

Run `node --test test/blackfin.mjs test/duel-snare.mjs test/first-dive.mjs`. Check both banks, the high star with and without a beat, a late catch, assistance, each freed wing, a rewind and the return to the island.

In a new adventure open the letter with **Space**. Choose either flock. Above the high star, press **E** as the feather lands on the paper. Look for seven silver feathers on each half of the glider. Follow the spark past the dark edge of the cloud and beat again at Blackfin’s claws. Repeat in Calm camera and let both beats pass. The controls and sight should stay readable in portrait and landscape. The sky over the beach should clear on both runs.

### A Match for the Sky

Run `node --test test/match-flight.mjs test/match-wings.mjs test/match-course.mjs`. The test flies the keyboard, a simulated pad and a pointer through eight frame schedules from 18 to 144 Hz. Each run has a second copy of the island using the two old jump presses. Compare positions, counters, course and packed save. Check early releases, a competing jump, a second finger, a pause, a disconnected pad, alternate journeys and a muted or interrupted sound context. Check the wing geometry in portrait and landscape, clearance above the moving ground and separation between departing birds.

For a longer comparison run `DECKLE_COMPASS=1 node --test test/match-course.mjs`. The scripted pilot reads only the eight-way hint at intervals of 100 to 300 ms. It follows frames delayed by 4 to 64 simulation ticks. The comparison uses the previous compass on the same 43 weather dates, with both moving and fixed cameras. Count five-seal flights, flights with at least three shared seals, all arrow changes and changes less than 38 ticks apart.

To check the link to Pale Finch run `DECKLE_COMPASS_YEAR=1 node --test test/match-course.mjs`. This flies 365 successive days starting December 30, 2026, with the actual inland hint, normalized stick directions, three delays, two cameras and the check for an available invitation. The test logs each group separately. These runs describe scripted input, with no estimate of how many people will finish.

Start a new adventure. On the last orbit over the beach, pause and check both takeoff options. Resume and hold **F**, **X** on a pad or the **Hold to fly** button on a phone. Let go just after the jump. Check that one match is gone, the letter opens, the wings part and the inland arrow stays readable. Try a short tap, a manual double jump and a pause during the hold. Repeat from a standing start with reduced motion. On a touch screen at 280, 320, 360 and 390 pixels wide, drag upward from the lower left. Check the hint fits between the bag and **Shut** even as **Cast** appears. Help Vesper, leave the grate or start a trial and check that jumping still takes a separate press.

### Catch the Lantern Line

Run `node --test test/lantern-transfer.mjs test/transfer-fare.mjs`. Check the two seals, touchdown, the through ticket, an optional turn, the run to Orra and the first shift on keyboard, touch and controller. The refusal case compares the full stored journey, inputs, weather, roof and flight with an unassisted run. The two late arrivals and the flight through the last seal protect the release cue. The graphics tests exercise 720 camera poses and 400 steps on the moving train.

For a longer check run `DECKLE_TRANSFER=1 node --test test/lantern-transfer.mjs`. This repeats 90 weather dates, five reaction delays and two camera settings. Count absent offers and replies after expiry separately from attempts made while the ticket is still visible. These are scripted pilots.

On the beach, light the grate and follow the compass. When the sky train appears, first ignore it. Check the five seals and the invitation to Pale Finch. Try again with **Shift**, **RT** or **Dive**. Release on the cue, stop, look back toward Orra and run under the lights. At the first lamp send Mallow’s gold spark back. Check the controller with reduced motion and the touch controls at 280 and 320 pixels wide and in landscape.

### Wingmates

Run `node --test test/wingmates.mjs test/wingmates-rig.mjs`. Check the course endpoints and tangent on both sides in sixteen flights across the seasons, both edges of the 24-tick window, missed and repeated crossings, a stopped finish clock, the opening frame at six aspect ratios, the flock in a photograph, and identical saves and motion with and without the companion.

In an adventure, take the two different turns at dawn on separate runs. Light the grate and open the letter. Turn away with the camera or fold midway up the thermal. On another launch, follow the companion’s turns. Each shared seal gains a silver diamond and a bird. At three, look for the roll. During a glide open **V**, enter the Wind Table with **T**, then return with **T** and **V**. Check the flock size, seal count and remaining stamina. Finish the course, glide beyond the result, then fold. Repeat with reduced motion and check for an ordinary takeoff and the same gold seals.

### Under the Whiskers

Run `node --test test/flyleaf-fire.mjs test/saffron.mjs test/silk.mjs test/silk-route.mjs test/star-path.mjs test/star-flight.mjs test/star-rig.mjs test/star-route.mjs`.

- Compare 1,905 views at three drawing cadences with an independent copy of the island. The lens must leave the simulation and inputs identical. Check 3,168 views past the folded corner and 13,694 fish and wake samples. A gold release brings one giant fish and 66 small ones.
- Save just before X, after X and after delivery. Reopen each. The letter goes in the bag once and gives the same 12.5 stamina as a direct pickup. The open string, cut string, obstructed view, queued input, occupied hands, colliding kite and non-Adventure cases exercise the boundary. The render test follows a moving wrist through 148 samples and skips past the end to check the note.
- In a fresh adventure, fly the opening, walk past the unlit grate, catch all three Saffron kites and glide on gold. Try letting Vermilion pass on either side. Cast again on the Star prompt. Turn toward the lanterns and give the letter to the maker while diving. Repeat on foot, then leave the letter alone and fly past the arch. A bound Carmine stays at his post. Try the regular Vesper ride on a later visit and repeat with reduced motion.

### The Other Wing

Run `node --test test/other-wing.mjs test/other-wing-rig.mjs test/wingmates.mjs test/heron.mjs test/wingbeat.mjs`. Check both score boundaries, successive flaps, the train arriving as the paired course ends, sixteen full approaches, the return after a save with two seals, and the projected wingtips and courier on six screen shapes.

On a new adventure with full motion, light the grate on landing, jump twice and fly through three gold seals beside your companion. Let the invitation pass once. Accept on the next run, alternate directions and beat on silver. Check both colors, all six words and the golden flock. Repeat without beating. Pause, take a photo, switch to reduced motion, land early and try Fly back directly. Check the landing fold and the normal return. On a previous save, **Map → Pale Finch** on stable ground should still take the established route.

### Vesper’s Thread

1. Start a new Adventure with full motion. Choose **Help Vesper** just as the beach comes into view. Repeat after landing while still by the unlit grate. Check **F**, **E**, **X** and **Y** on their respective devices and both touch buttons. Verify the match route still launches and that walking away leaves you free.
2. Press **Space** early, on silver, or let the wave pass. Watch the thread meet both coats correctly. On a separate run, let go above the sand with **Q**. Continue a saved swing, then try opening and cancelling a duel from the paused map.
3. Follow the diamonds into the dive. Dodge in place, hold Cut on the counter, release and try the next attack. Pause, resume and retry at a different difficulty. Watch one wing go blue at the phase change and the other on the final hit. Lose once and check the last three seconds, practice and retry.
4. Follow Vesper to the orange kites, land at the second post and deliver the parcel. Confirm the blue feathers on the flight and after reloading. Check reduced motion, daily play and Race the Dawn separately.

### Star Dive

Run `node --test test/star-dive.mjs test/star-dive-rig.mjs`. The tests cover a queued flight, a trailing projectile, phase changes, the edges of gold, both strikes and an empty landing, a real guard break and a finishing blow. They run moving fights at all three difficulties and replay the poses backward. They check both hands against the grip, the blade against the hit, the animal under the boots, zero to six dawn stars, both coats and camera tracking through a rush at different screen shapes.

Take the red thread after dawn. Roll on silver, call **Ride** while turning, pause on the way up and resume. Wait for gold and press **Cut**. Try **Heavy** against a nearly full seal and cut again once it opens. Check **Wing** and **Cut** on a short phone and D-pad up and **Y** on a controller. Try a ground counter, an ordinary Twin Cut, a rematch, the guided loss replay and Calm camera. Return to the same point on the island.

### Twin Cut

Run `npm run test:duet`. The tests include missed and connected swings, early and late calls, timing through a perfect fold, live quills, interrupted openings, a phase change, a final hit, copies of a flight in progress and both companion rigs.

1. Take either fork of Catch the Light. Help Vesper on arrival. Roll on silver. Hold Cut to counter. During recovery, press **X** when the ring at your shoulder turns gold. Repeat on the other fork and check that the companion changes.
2. Try **Wing** on a phone, then **D-pad up** and the right stick on a controller. The prompt should yield to a dodge and leave both shoulders free for normal combat. Pause during a pass, resume, and miss one invitation. Confirm a single hit per successful call.
3. Try a heavy hit against Carmine, then a Gust against Palimpsest. A gold pass can knock quills out of the air. Open a seal and finish it with a normal cut. Lose a round and practice the final dodge. The Wing action should stay out of the lesson.
4. Check the short and tall phone layouts in both orientations, plus Calm camera. Leaving a victory, a loss or a lesson must return the courier and the island clock to the original point.

### A Bell for Three

Run `node --test test/sable.mjs test/sable-rig.mjs test/night-boat.mjs test/night-boat-rig.mjs test/other-wing.mjs test/heron.mjs`. Check every order, 64 initial headings, the ten-second ring buffer, slow sticks, early presses, cliff recovery, skipping and repeating, and saves during a take, rewind, wait, answer or flight. The rig suite checks actual echo bone matrices, grip points, flight framing at five aspect ratios, and approach sight lines through the terrain.

Post all three lights on the boat. Let one crossing finish normally. On the next, choose Isle near the end of the invitation. Hold back to trigger the red thread, ring without stars and check that the echo waits for a slower player. Open the chart, restart and take the stars. Check the bell ropes, paper double, clock, three flocks and the return to Pale Finch. Repeat using Duels, a phone, a controller, the classic coat and Calm camera. Fly back to the original post.

### The Night Boat

Run `node --test test/night-boat.mjs test/night-boat-rig.mjs test/other-wing.mjs test/other-wing-rig.mjs test/heron.mjs`. Tests vary the phase of the sea, stick travel, jump direction, camera aspect, bank and flap cadence. The rig fixture compares the animated rib matrices, deck inputs and the actual contact positions. Save checks include a partially sealed wing and prior Bellwater trips.

After rescuing Blackfin, use the new Duels entry, walk to Vesper’s post and try the boat, ordinary rematch and kite independently. Miss a jump twice. Keep moving. Look for the swallow’s thread and the assisted jump. Check early landing before the bell, the pause chart, reloading a crossing and Fly back after the bell. On a phone verify Boat, Jump, Bell and Land. Repeat with Calm camera, then ensure the original Pale Finch visit still works.

### Side by Side

Run `node --test test/crew-outing.mjs test/crew-tandem.mjs test/crew-clock.mjs test/crew-island.mjs`. The tests exercise the eight couriers, five wings, eighteen walking routes, twenty approaches in the air, 1,200 portrait frames in crosswinds and six reloads through the existing journey format. The first patrol runs with and without the companion view at different display rates. Timed exchanges include live edges, late calls, misses, walls, tight ceilings and 224 responses at seven display rates. The patrol sweep runs all eight leads on three difficulties at fourteen sites. It checks both the initial step and a player doubling back through the exit.

On a fresh island, call a guest in an island duel. Win, then check that Back to the island still has focus. Choose Travel with and follow the guest to the party’s opening scene. Go solo after a jump and check the position and inventory. Repeat from Vesper’s post after the opening swing. Try this on a phone and with Calm camera.

Walk toward First impression and hold Attack at close range. Check the handoff hint with the keyboard, active portrait and D-pad. Pause while it is lit. Resume and press the indicated control. A successful attack should light one of four crests. Try a ranged handoff from too far away and verify that a miss has no crest. Disable hints and repeat. The action must remain available at the normal rate.

### Special Delivery

Run `node --test test/partner.mjs test/partner-rig.mjs`. The fixtures exercise 324 combinations of reach, timing, difficulty, courier and guardian. Another 27 runs earn the meter from ordinary opening positions. The rig checks both costumes, two-hand contact, the nock, both knife tips, reverse playback and the camera through six aspect ratios.

On the island, open a guardian duel, earn a full Gust and release Cut. Press Q, click the left stick or tap Call. Check that the court is still. Cancel once and spend the same Gust on a courier. A second press on gold should make the delivery stronger. Try a phone in both orientations, including 568 × 320. Pause before choosing and during a strike. Try a stagger, a final hit, a loss and a last-three-seconds review. In reduced motion the camera stays on your side of the fight. Check that R still clears incoming ink without opening a portrait.

### Return to Sender

Run `node --test test/return-ink*.mjs`. Cover fans and rings in every court at each difficulty, bad angles, a full ink pot, double impressions, hit stops, copied frames, stagger, phase changes and the last point of health. Check both grips, the launch point, the end of the curve and both characters in frame on six screen shapes.

Release Cut before a volley. Check **X**, **D-pad up**, **right stick click** and the touch **Return** button. Try a light return, silver, rolling instead and taking the hit. Pause after planting. Resume, then leave the court. Try both courier models and calm camera. Return both rings in Double impression with two presses.

### Break the Fall

Run `node --test test/first-swoop*.mjs`. Check both folds at five aspect ratios, the first and last possible calls, incoming speed, camera continuity, both collision probes, silver roll boundaries, immediate release, and 1,152 save and next-step comparisons. Try a bogus dive flag or a displaced start and keep the rest of the save.

Start a fresh adventure and open by hand. Look for the gold cut and a little red bird. Over the beach pause before accepting the thread, resume and press X, RB or Dive to Vesper. Flip on silver or let Vesper catch the blade. Drop at the very start, during the turn and at height. Try again without diving. Test fire, the ground thread and walking. Wait for automatic unfold, or use a rehearsal or reduced motion, and check that the shortcut stays out of the way.

### The Red Wake

Run `node --test test/red-star.mjs test/red-star-rig.mjs`. The suites cover both wingmates, missed and early responses, trick inputs, glide exits, mid-counter saves, invalid scores, launch clearance, 39 lateral paths, grip, footing and projection at four screen shapes with both motion settings.

From a new dawn, reach the Star on Saffron, deliver it, ride the maker’s lantern, then free Carmine. Exit the result. Check that **J** rides and **E** still rematches. Wait for silver, press **J**, then wait for gold and press **X**. Check for a rescued bird and a gold mark. Pause, resume and finish the ride. Check the birds at the beach, the return of the Cut button on touch and **E** to challenge Vesper. Repeat with a miss and a glide exit.

### A Light for Carmine

Run `node --test test/wish.mjs test/wish-rig.mjs`. The first suite checks 1,209 launch positions, 25 swing angles, all eight sets of catches from both sides, restoring the bridle between physics steps, a victory from the map, jumping out and damaged tapes. The second projects the actual meshes through the flight and duel cameras. It checks steering the wrong way on a 320-pixel phone, sound placement across pauses, stamp visibility, reduced motion and practice.

In the game, finish dawn and take the three Saffron kites to the Star before freeing Carmine. Deliver the letter, wait for the little crab to wave and ride it. Catch all three lights, pause, resume and walk up to the guardian. Look for both silver stamps beneath the move name as he raises his claws. Try a second run with no catches and a third with an early glide. The ordinary updraft, the hawk’s thread and Pale Finch should all remain available on their own routes.

### The Golden Thread

Run `node --test test/foresight.mjs test/duel-reel.mjs test/return-ink-rig.mjs test/duel-patch.mjs`. Check a single tap on the earliest gold frame after a heavy hit, roll, dive or partner stroke. Repeat with Heavy held. Check a queued dodge, a stale tap, hit stop, a last-tick cut, both coats, a backward seek and Calm camera. Unmuting or returning to range must leave a spent sound silent.

In the game, use a heavy hit to break the guard. Tap Cut once on gold, then try holding Heavy through the entire opening. Look for the two halves to fly apart in both cases. During a volley, try an early Return and a silver Return. Between phases, try one Mend with two patches and less than a quarter of your health. The prompt should clear when the patch starts.

### Crosscut

Run `node --test test/duel-coat.mjs test/duel-reel.mjs test/duel-room.mjs test/duel-snare.mjs test/twin-cut.mjs test/twin-rig.mjs test/star-dive-rig.mjs test/north-rig.mjs`.

- The quill tests check the raised vein at 493 stationary hits in each coat and 1,482 moving hits in 45 fights. The guardian test seeks through 2,928 poses forward and backward, including the folded floor contact.
- Test both shoulders, three guardians, near and far strokes, five aspect ratios and three frame rates. The whole gold ring must fit with both fighters. Check an early call, a gold call, a late call and no call at all. The click must sound once on a visible invitation and stay quiet when muted. Only a successful gold pass makes birds. Reduced motion keeps the prompt and hit.
- In Adventure, take Vesper’s thread. Roll on silver, ride, cut on gold, call the wing, then use a heavy dive on the second pass. When the seal opens, finish and call the wing again. Try **Gust** after the two halves meet. Repeat on the other fork, pause during a call and check the court exit against the position and time you left behind.

### On Silver

Run `node --test test/breath.mjs test/guardian-ground.mjs test/duel-room.mjs test/duel-snare.mjs test/silver.mjs`. The reaction tests delay scripted responses at 18, 24, 30, 60 and 120 Hz and compare combat and review frames with an independent copy fed the same steps. The rig tests measure vertices above each translated court, plant the loaded feet, check interrupted attacks on all difficulties and seek back through a freed wing, glints and falling scraps.

1. From a fresh book, take the red thread at the beach. Roll on silver with the stick at rest. Hold Cut to counter and release it before the next sweep. Let the next dive hit you. Check the difference between an early roll, a perfect roll and waiting too long.
2. Pause during a windup. Try Full speed, Story and Tempest. Check the pause menu, loss review, practice and retry. The longer pause on silver belongs to this rescue. A rematch from the journal runs at normal speed.
3. Repeat with touch, controller and Calm camera. Check the boots, the rim of the wing, the released blue feathers and the first turn after the dive. Follow Vesper to Blackfin or return to the same island.

### The Rooftop Express

Run `node --test test/roofs.mjs test/roofs-rig.mjs`. Walk from Flyleaf, strike a match on Mount Quire, take every page in gold and beat all four original instruments before riding home. Check partial charts, the return trip, protected modes, a fall, restart, a different date on reload, both limits of the silver window and every available ribbon jump. The rendering tests use real spire vertices, boot and shadow placement, the four shrine exits and sightlines during approach and release.

In Adventure, light the lamp, follow **Find Edda** and leave the shrine using forward alone. Turn the camera by hand to cancel the guide. Board, jump, beat and miss a book. Try the ribbon. Photograph the whole library from pause, resume on the same page, then land on all three shining books by hand on a fresh ride. Watch Blot follow the letter to South Bell. On the long leg from Glasswake try a crossing with and without silver beats. Repeat with reduced motion, the stick and a narrow touch display.

### The Dragon Stair

Run `npm run test:stair`. The rig tests project each hairpin at wide and tall aspect ratios, check moving vertices against the ground and player, and cover both rescue animals, the old coat, lamp prompts and the returning lights. The route test runs 365 dates. It supplies the three duel results as fixtures and drives the island legs, two reloads per date and the final match.

1. Return all six words to Palimpsest and win the duel. Use **Find the stair to Mount Quire**. Check the rematch prompt by the shrine and the climb prompt on the gold scale. If a loose sheet is there, try both the sheet and the indicated rim.
2. Stop near the first tear. Back up, jump and let a lantern go by. Fall through twice. Cross the bridge and save in midair. Continue, then use **Q** on a turn. Check the wing, the usual controls and the clock.
3. Cross with each friend. Light the lamp with a match and watch the clapper. Check the route on the finish map. Save and reload, then replay the reply twice from **M → Duels**. Skip once. Check position, time, deliveries, lamp record and matches before moving again.
4. Repeat with Calm camera, touch and a controller. Check a book which lit the lamp first, a book with no prologue, a daily time trial and a normal finish on foot.

### The Sky Courts

Run `node --test test/sky-courts.mjs`. The tests cover moving cable ends, flight paths, rigid and skinned transforms, all 64 word patterns, paused time, the response to a recorded strike and returning to each court.

1. Open a duel at the beach, the Dog-Ear and the Back Pages in the same book. Return in reverse order. Look for a single horizon, a clean edge around the warnings and the same island time and position after each exit.
2. Ride from the lantern maker twice. Miss a word on the first ride and a different one on the second. Check the moons against both rides. Try the final duel before and after lighting the lamp.
3. Watch a loss, then practice the timing. Pause, change to Calm and watch the background during a change of phase. The fleet, cables and stars should stay still. On a short screen, try the difficulty buttons, rematch and the flight from the hawk’s post.

### The Three Seals

Run `node --test test/duel-coat.mjs test/duel-reel.mjs test/duel-wind.mjs test/duel-patch.mjs test/duel-room.mjs test/duel-practice.mjs test/foresight.mjs` for the two outfits, grip, hit, camera, dispersal, healing, rewind and practice checks.

1. Draw the quill in both outfits. Skip each guardian’s salute early and late. Compare the first playable frame. With reduced motion, check the upright slip and the stationary finishing camera.
2. Roll through a strike, answer with a cut, then hold Cut. Watch the edge on all three strokes. Stagger the guardian, let one window expire, then break the next seal.
3. Sweep away a fan, then try a double wave. Listen for the second rim before and after clearing it. Take damage and use a patch. A hit before the heart closes should leave the patch in the bag.
4. Test a defeat and its guided replay, a victory, a rematch and a return to the island. After a reload the earned marks should appear on the next blade. Check a narrow touch screen with Gust ready and three patches.

### Hawk’s Eye

Run `node --test test/iris.mjs test/guardian-ground.mjs test/wake-rig.mjs`. The [eye and fold checks](test/iris.mjs) compare each panel to a separate CPU calculation, protect the corner order, and follow the final wing angles through asymmetric banks. The wake rig uses a plain breast without the imprint.

1. Circle Vesper’s post. Watch the pupils, the two gold folds above the red seal and the shadow below the beak. Approach again from the other side.
2. Dodge a windup, then watch a replay in reverse. The pupils stay on Tuck, the guard opens and the wings should cast the same shade at the same instant. Calm removes idle blinks.
3. Free the hawk and fly. Look for blue irises and clean sky feathers. Return to the court for a rematch. Check that the eye colour and folds are independent on the two birds.

### The Letter in the Grass

Run `node --test test/vesper.mjs test/vesper-guide.mjs test/vesper-rig.mjs`. The tests take the first dive through a win, launch from either approach, exercise an overhang, compare drops with a v2 save and steer using just the words on the HUD. They also check both chase lenses, the envelope, the score and the original six puzzles.

* Free Vesper. Look for **Fly free** after winning and **Fly with Vesper** in the Duels book. Check a low ceiling and an earlier save with her gift. Launch from Flyleaf Beach with a letter pinned, then try again after picking it up.
* Change the destination and beat over a different seal. The closer seal should count once. Catch the next in the middle. Look for a gold print and listen for an extra house voice. Pause, resume, and use the right stick or drag to look around.
* Bring six escorts to the chalk envelope. Check the letter in portrait and landscape. Look for the seal to reach the raised quill. In Calm camera the tip should warm as the seal fades in place. Fly again, then drop over a new seal. Look for the real letter’s puzzle and the old jump and grab controls. Reload a midair save and check the ordinary glider and unchanged bag.

### The Hawk and the Star

Run `npm run test:star`. It includes the physical rig, the ink tethers, air steering, cut and landing windows, interrupted saves, the crossing through the arch and all sixteen lantern combinations. The 365-day route starts on the beach, supplies the two duel results and plays the approach, casts, flight, walk, Quillcut, collection, delivery and reload. Each flight checks the courier against terrain, water and the solid world on every tick.

For the complete presentation, play a new adventure. Find the hawk above her post, win her duel and return to the island. Check that the clock, footing, matches and bag still agree. Use the Duels page shortcut, cast three times and choose Ride. Pause between lanterns, return to the title and continue. Try a jump over the sea, a flight with no cuts, an early cut and four on gold. Try the third kite with **Space** instead and keep gliding over the village.

Win Carmine’s duel on arrival. Wait for his shell to crack, follow him, cut the red cord and walk through the opening to the maker. Check the rescued lights at the handoff, the complete star on four lights, the current after the delivery and the letter after a reload. Repeat with touch, a controller and reduced motion. An existing save that already has the letter must retain it. The old route by match and the rematches must still work.

### The Dragon’s Letter

Run `npm run test:north` for the two aerial routes on 365 island dates. The first two victories are fixtures. The bot plays the three kites, the coastal flight, cutting and posting the parcel, climbing and diving for the six returns, ringing the bell and landing within reach of the third seal. It saves and reloads at a different tick on each crossing. The shorter `node --test test/leave-one-light.mjs test/north-rig.mjs` also runs under `npm test`.

For a visual check, complete the Dog-Ear delivery after freeing the hawk and warden. Find the dawn companion at the column of rising lanterns. Check both choices and an adventure with no dawn. Press **E** to board. Steer by key, stick or touch, answer on the ring, then answer on the returning light. Miss the next pair. Pause, close the game and continue midflight. Check the crossing below the train at the falls, the end of the aurora, the six words, the bell marks and the actual dragon prompt on landing. Repeat with Calm, leave early with **Space** and try the ordinary updraft without boarding.

### Race the Dawn

Run `node --test test/morrow.mjs test/morrow-flight.mjs test/morrow-rig.mjs` to check the input loop, both flight paths, the local rack, rewinds, holds, media and the foil glider. The closest pair differs by one tick. Both times round to 23.43 seconds, so the results should use three decimal places.

1. Start a new adventure, reach the beach and return to the title. In **Film studio → Race the Dawn**, go back one rival to **Your flight** on a fresh tab. Compare the path, six marks and rescue with the opening. Try both built-in rivals and change course at the fork. Check the score when the other pilot goes out of view.
2. On a result, rewind **Replay** and jump to every star, then the spark. Change speed, use a drag and tap **Try star**. Let go at the countdown. Repeat with reduced motion and with a controller. The score from the full run should survive. Blur the tab, check playback has paused, then go back through the results to the title.
3. Print a result PNG and a frame from replay. Drop each original on the title screen. Verify both play against **Guest** and **See frame** on the second reaches the selected tick. Test a copied race link on a hosted copy, close it, then try a truncated fragment. Confirm the title can still resume the same adventure and that importing did not set a personal best.
4. On a phone, check the buttons over the fork, the countdown, the replay slider and the edges of the result in both orientations. A desktop keyboard should reach each active control with Tab.

### Sun print

Run `node --test test/sunprint.mjs test/aperture.mjs test/morrow*.mjs test/hill-print.mjs`. Check the camera and the handoff in a browser too.

1. Open `#under-her-wing`. Verify the viewer is paused at 31.45 seconds on the catch. Choose **Photo**, then try the left eye and Vesper’s brow. At the wide shot they should be at different distances. Switch between the lenses, move the crop with the pointer or a stick, reset, and cancel halfway through a print.
2. Print again. At desktop size inspect the clean 3,840 × 2,160 image without any UI. Check the rotated portrait and HD cases. The frame corners should match the saved edges. Return to the same paused tick, then choose **Try catch**. Miss one and catch the next on silver. Practice should leave Tuck’s flight intact.
3. Open the original PNG at the title. Tuck’s exact take should show **Under Her Wing**, 14 points and 25.84 seconds. Step one tick earlier with Shift and the left arrow, print again and reopen. The second print should show **Guest** and recall the earlier tick.
4. Repeat at a small phone size and with reduced motion. Check the clear fallback without the sky pass. Resize and leave the viewer during encoding. Confirm an old job cannot save a photo over a different replay.

### Your catch

Run `node --test test/morrow-take.mjs test/morrow.mjs test/sunprint.mjs`.

1. From `#under-her-wing`, try the catch with a bank. Beat early, late, on silver and on a fresh try let Vesper catch it. Confirm the picture holds your attempt. Check the timing hint against the ring and the actual input.
2. Press **Your beat** or **Silver**. Play to the last frame. Scrub, change speed, choose **Original** and then **Your take**. Confirm the same time, pitch, speed and steering. Try the pad and reduced motion.
3. Use **Photo** in both views. Only the original should open as a race. Skip a retry, practise a different star, leave the viewer and check both the original and the race results again.

### Silver Feather

Run `node --test test/first-mail.mjs test/silver-feather.mjs test/morrow-rescue.mjs`. The first test group compares flight all the way to the beach at 12, 24, 30, 60, 90 and 144 Hz with the same inputs on the unbroken 120 Hz clock.

1. Open `#silver-feather` at desktop, portrait and narrow landscape sizes. Check the lettering, both faces and the swallow. Let the camera settle. Try **See flight**, change stars and return to the catch. Check that the photo, print and practice controls remain available.
2. Choose **Play rescue** directly and from a replay. Pause before the catch, retry, bank as you reach for the spark and finish without a stop. Check **Your catch** against the approach. Try the other wing and repeat with no catch.
3. While the island is loading, choose **Rescue Vesper**. Cancel and try again. Back out with **Esc** or **B** and check focus returns to the hawk. From **More**, check the same shortcut, **Beat the wings** and the trailer on a short landscape screen.
4. Try touch, keyboard and a controller. In Calm the cover should hold still, the flight should still accept a beat and the duel should start without the swing. **Game menu** should remove the link and leave the saved journey intact.

### The Living Sea

Run `node --test test/sea-glass.mjs test/sailing.mjs test/wingbeat.mjs test/blackfin.mjs test/wake-rig.mjs test/sunprint.mjs`. Check the following with WebGL as well.

1. Look south at Flyleaf Beach, then walk down to the foam. Check continuity at the wet edge. Swim out with either coat and watch each glove reach the surface. Check that inland ponds have no salt wake.
2. After lighting the summit, sail offshore. Look at the sail and the line below the lantern at dusk. Turn across the swell and listen to the bow. Leap, unfurl and bank near the surface. Check both the ordinary wing and the Glass gift.
3. Open `#twin-lights` and scrub in both directions across each dive. The wave should meet the same rib on each visit. Compare the spray in Calm and Speed. Open a dawn Sun print at the breach, crop off centre and compare the water in the preview and exported photograph.
4. Alternate builds in the same browser. Record the GPU, viewport, pixel ratio, quality, frame intervals, CPU submission time, GPU timer samples when available, calls and triangles. Check touch layouts in both orientations. Record physical phone results separately.

### Twin Lights

Run `node --test test/wake-*.mjs test/blackwater.mjs test/wick-swallow.mjs test/morrow-rescue.mjs`. The flight comparison checks both bearings and all three difficulties on every fixed step. The input cases exercise the handlers with a locked journal and an existing Vesper win. The rig cases follow the companion through the launch, the reflected quill and the bell stroke.

1. From **Rescue Vesper**, play to a win. Open **Chase Blackfin**. Pause, resume, return to the result and try the chase again. Confirm that both **Last cut** and **Your catch** still show the original take. Check the adventure slots before and after.
2. Try a held guard, a tap on silver, then release and tap again at the seal. Verify the extra charge, a full-bank dive and the cut. Win with the silver wing, three silver answers at different knots, three silver cuts and no wounds. Check the second bird appears on the first bell and **Twin Lights** appears on the result. Repeat with a missed catch.
3. On Tempest, let the first three attacks connect. Switch difficulty and fly again. Check the first seal and both counters reset. Exit to **Game menu**. Repeat on a narrow screen, in Calm and with a controller. Play the adventure version to confirm the usual record and Night Boat are still available there.

#### Fly the crossing

1. Open `#twin-lights` with no saved flight. Choose **Watch & play**. Seek backwards and forwards through the three seals and the final reveal. Blur the viewer. It should stay paused when you return.
2. Step in just before the first parry and wait, including holding Y on a controller. The clock should stand still. Use T, RB or **Tap to resume**. Check a live press can replace a pilot tap and skip the rest of the recording. An entry after the last cut starts a fresh flight.
3. Beat 27.750 seconds with all three silver answers. Compare the split on the third knot with the time on the results page. Try a shared crossing. The two results should read differently. Return to the menu and try Beat the Wings. Run the same route from Film studio and check focus on **Twin Lights** when you leave.

#### Three Cuts

Run `node --test test/three-cuts.mjs test/wake-*.mjs`. The trajectory cases compare all 27 combinations of silver, early and missed cuts against the flight one tick at a time.

1. Open `#three-cuts` with Calm off. Take Star on silver, Wing on gold and let Moon go. Wait for the single swallow at dawn. The result should offer **Retry Wing**.
2. Turn on **Pause on silver**. Retry and leave the Wing prompt up for a few seconds. Check that Star is still silver. Tap the picture, pause and resume on the next approach, then take Moon with Y or E. Check for two birds and **Twin Lights**.
3. Try **Three cuts** from the Twin Lights cover. Take over on a held ring and wait. Resume by touch or RB. Look for the same seal, angle and flight state. Return through the cover, check the original save and play Beat the Wings. Repeat in Calm and on a narrow screen.

### Last cut

Run `node --test test/last-cut.mjs test/duel-reel.mjs test/sunprint.mjs`.

1. Win the short rescue and choose **Last cut**. Check the same option after winning each adventure duel. Lose once and verify the usual review and practice routes instead. Try the original coat as well as the travelling coat.
2. Scrub back over a roll and forward to the blow. Compare the trail, the two fighters and the framing after seeking away and back. At the end select **Hero pose** and **Final hit**. Look for the same frame and orbit on return.
3. Try a phone in both orientations, a keyboard and a controller. With Calm, the shot should open paused. On a controller reach every visible control with the D-pad and check that the two sticks seek and turn independently.
4. Save landscape and portrait PNGs. Compare the full crop with the frame markings. Interrupt another print with a resize, a cancel and a graphics reset. A late encoder callback must leave the new shot alone.
5. Go back. Compare focus, scroll, result, gear, medals and saved adventure. Try **Your catch** after a rescue, then **Rematch** or **Back to the island** after a full duel.

### Pass the quill

Run `node --test test/quill.mjs test/last-cut.mjs`.

1. Open `#quill`, the Silver Feather challenge PNG and the unmodified MP4 separately. Compare the opening portrait, the first play with both fighters and the return to **Photo**. Try Calm and a narrow phone.
2. Choose **Take over** and wait. The guardian should have 62 health and the clock should hold at 3.03. Pause, retry, then hold Heavy (K or Y) from rest. The target is 3.033 s. This reply should finish in 1.400 s with no damage. Check the gap, original time and blue marker.
3. Open **Last cut** on the reply. Enable **Playable**, print and open the reply at the title. Check for the same handoff and a 1.400 s target. Play a slower answer, retry, inspect the original and return to the game menu. Compare the saved journey, difficulty, medals and best times.
4. Repeat with each full guardian, a held touch cut and fractional stick input. Try a short copied link, a recording too long for a link, a plain PNG and a damaged packet. A late file read or cancelled print must leave the current scene alone.

### Quill Cup

Run `node --test test/quill.mjs test/last-cut.mjs`. The short Cup cases use two identical opening wins, then vary the last stroke. The expected margins are −108, +4 and +45 ticks.

1. Open More → Film studio → Quill Cup and try `#cup` from a cold start. Toggle the length, open each guardian and back out. Check focus on the original choice. Cancel while a letter is opening and open the programme again.
2. Race all three. Wait before moving on every court, including after a resize and after returning from pause. Check the first two times against 3.025 s and 3.033 s. Lose and retry a round. Check that the previous score holds.
3. Win, open Last cut, save a playable reply and come back. Check that the total was unchanged. At the finish compare all three times, choose Retry last, then try Race again. Check the next race starts on Vesper with a fresh clock.
4. Repeat with full duels and Calm on. Check a portrait phone, a short landscape display and controller focus. Return to your original journey and compare its slot, gear, route and clock.

#### Pass the Cup

Run `node --test test/quill.mjs test/last-cut.mjs test/sunprint.mjs test/crew-afterimage.mjs test/folio.mjs`.

1. Finish on each side of the target. Check **Pass the Cup** appears after the third win. Stop during a print, resize, close with B, interrupt the encoder or simulate lost graphics. The last score, focus, costume, camera aspect and retry should survive. Check there’s no download on cancel.
2. Save a 4K print and an HD one. Try the clear fallback without float support. Open each PNG from the title and from Film studio. Test a hosted link, a refused clipboard request and a recording too long for a link. Check the same three times and race length.
3. Watch the second guardian, return, race the whole Cup, retry a loss and send another reply. Compare the starting poses and health markers against the original and the latest reply respectively. Check the regular Cup after closing the mailed one. Confirm that journey data and records stay unchanged.

### Help Vesper

Run `node --test test/morrow-rescue.mjs test/duel-reel.mjs test/sling.mjs`.

1. Try the catch in `#under-her-wing`, wind back and choose **Help Vesper**. The flight starts at your catch. Pause in the air, leave and check the exact earlier frame. Repeat on both routes. Check the name of your wing partner.
2. Miss, roll early and roll on silver. Check the starting Gust meter, then try each courier on a silver attempt. Dodge and cut both cords. Stand still for a loss and watch the last dive. Check retries, touch controls and the controller.
3. Win unhurt after two silver marks. Watch the silver feather land and check the pin. Take damage, heal and win again. Check that only the first win earned silver. Retry the first missed mark. With Calm on, the swing and roll mark should both be absent.
4. Exit through **Your catch** and through **Game menu**. Compare the original flight, race records, save slots and adventure medals. Follow the real thread in a new journey and check that Vesper has her usual health and requires a real win for Tailwind.

### The keeper’s round

1. In **Letters**, open all six covers. Pause a scene, wind it to the end and back, and turn it with a drag. Resize a paused book. On reduced motion, the first press of **Show me** should give instruction one and wait.
2. Choose a different letter, then close. Check focus, scroll position and the paused clock. Reopen, track a letter and check the first camera turn against the selected address. Airborne and reduced motion sessions keep their own heading.
3. Pick up several letters. Check the wax, the spare seals along the bag and the new direction of the marker. Try both coats, Pip, the travel lantern, the camera and a small touch screen. Deliver in a different order. A letter that has arrived should leave the bag.
4. Try the grate without a second tap, then follow the retry. Turn the camera before steering and check the hint again. Fall from a train roof, open the letter and check the gold bird.

The scene and satchel checks run with `npm run test:light`. The longer `npm run test:flight` checks the launch across a year of weather.

## First paint

Use `node --test test/first-mail.mjs test/quality.mjs test/crew-rig.mjs` for the title queue, visible meshes, slow shader reads, pixel ratio changes and portrait strip. On a cold page, try **How to play** during loading. Choose one destination and then another, then cancel with the cross next to the loading bar. No journey starts. Try again and let the selection stand. Check the queued destination opens once. Look at all four faces in **Party & weapons**. Test `/#press` and `/#bellwater` directly, with the same save.

## Timing and visibility

Run `node --test test/quality.mjs test/sightlines.mjs test/crew-clock.mjs`.

* Compare a jab followed by a partner switch 75 ms later at simulated 10, 20, 30, 60 and 120 Hz. Reverse the inputs to confirm the order matters. Try each of 161 timings for Flashpoint and Piston cross with the main attack held. A dodge, switch or handoff must discard the pending command.
* For each of eight views, compare the mountain selection against an independent plane test for all 45,000 triangles. Check draw order and the return from the light to the eye. Confirm that an off-screen tree can still shade the path.
* Simulate absent, late and invalid GPU samples. Check recovery under load and guard against repeated changes in resolution.

In an in-app browser comparison at the same 688 × 600 render size, the Flyleaf Beach view fell from about 922,000 submitted triangles in 3.3.0 to 682,000 in 3.3.1, including shadows. The display stayed near 4 fps during that comparison. These figures describe the measured scene and browser. Check frame delivery on the target device separately.

## Original island and free flight

1. Start an adventure. Walk Tuck to a landmark on Flyleaf Beach, then save and quit. Keep a copy under Saved journeys.
2. Choose **More → Beat the wings**. Beat once, follow a flock, walk on the wing and take the helm again. Land and relaunch. Pause, choose Fly again and confirm the flock count starts fresh.
3. Leave flight. Continue the adventure and check Tuck, the route and the inventory. From steady ground choose **Map → Pale Finch**. The three seals still belong to this journey. Return to the island.
4. Run `node --test test/wingbeat.mjs` to repeat the old three-star Rookery handoff and check the earned Upstroke after a save and reload.

## The Sun Road

`npm test` includes the Sun Road, the High Post, Mora, Nacre and the playable film. To exercise each route for a year of weather seeds, use the following commands. Use a smaller day count for a quick flight.

```sh
node test/sun-road-route.mjs 365
node test/petal-route.mjs 365
node test/sun-bookmark-route.mjs 365
node test/sun-swift-route.mjs 365
node test/high-post-route.mjs 365
node test/high-mail-route.mjs 365
node test/mora-route.mjs 365 --reload
node test/supper-route.mjs 365 --reload
node test/mora-roam-route.mjs 365
node test/mora-survey-route.mjs 365
node test/nacre-route.mjs 365
node test/nacre-route.mjs 365 --wake
node --test test/sun-film.mjs
```

* At `#sunroad`, fire through all seven flowers with sound enabled, then take **Race your best** on the map. Check that the silver swift leaves on your first shot. Return to a stamp, finish a partial flight and check that it cannot replace the full time.
* Win a real duel at the sundial, then fly the same course. Reload at an island, during a battle and in flight. Try the three clues in different orders. Visit the fifth address twice, once with the three gold marks and seven stars.
* Open `#sunfilm` with reduced motion on. Check that it starts paused. On each shot, scrub to both ends, step backward and forward, take control and use the map to go back. Repeat on a narrow touch screen and with a controller. Test the parry before and after a committed swing. Check that the camera, island weather and previous save return after leaving.
* Open the original [sample still](sun-road.png) from the title. Save another at a different instant and reopen it. A damaged marker should be refused. With sound enabled, listen to the first flower, a high parry and a star crossing.
* `node test/sun-film-take.mjs` drives the continuous recording again. The film test compares it byte for byte with the source and checks the exact positions during projection. The optional `--print` flag **rewrites** the recording. Changing it would require an explicit decision about compatibility with earlier prints.

## The Borrowed Second

1. Open `#reprise-6`, watch the wing example and take over. Start a jump as the count ends. Unfold in the air and beat once. The shadow should pass below the open letter. The example alone should leave all six marks blank.
2. Try each stroke on each difficulty. Change the speed and camera. Find a gold moment. Look for the projected arrow and use Slip. Switch strokes and come back. Your gold mark should remain until you return to the dial. Check a short touch screen and a connected pad.
3. Walk to Oriel in an adventure. Pause after a real hit. Try the return and resume. Check that only live hits affect hearts, awards and the posted race. Repeat after losing the final heart. Check that exiting goes back to the defeat screen.
4. Open the saved game. The fight, bow, selected difficulty and earned marks should survive. In-memory study footage and practice progress should be gone. Finish the fight and confirm that original movement and Upstroke still work.

## The Lion at Noon

1. Start a solo adventure. Open **M → Duels** and track The Lion at Noon. Follow the markers from the red flags to the brass dial. Pass it once without pressing anything. Climb, matches and ordinary jumps should still work. Return with both hands free.
2. Ring the dial. Fire a tap and a white shot. Slip through the paw and check for the slowing return. Spend twelve marks on Sunfall, beat once in the air, fold and land. Pause during a second flight and choose **Save & quit**. Continue and check the act, remaining hearts, glider and incoming attack.
3. Switch to reduced motion for a retry. Check that you can still see the hazard and the time bar. Open the camera, return and walk out of the arena. Retry without leaving the island. Take a hit in Story and reach the next act to get a heart back.
4. Win the duel, look through **Stamps**, then use Sunstep on land. Jump on the white pulse. Jump again for flight. Visit the original Rookery and test Upstroke on the same letter.
5. Try **More → The Lion at Noon** and `#noon` separately. Try a loss, an immediate retry and a win. Save a challenge PNG. Drop it on the cover. Check Duellist, Story and Tempest only race a letter from the matching difficulty. Start a different fight while the file is being read and confirm the new activity stays in front.
6. Confirm the blue diamond, the clock and damage lead through the seals. Save a reply and try the folder button on a compact landscape screen. Check the adventure is still waiting and that **More → Beat the wings** retains the old heron.

## Wing to Wing

1. Open `#wings`. Beat the heron’s wings, walk on them and take the helm again. Use R or LB, tap Leap, or open the map and choose Wing to Wing. Check `#wingrun` as a second entrance.
2. Wait before pressing anything. Check that no swifts come free. Beat on gold, then repeat with all three catches inside six metres. Verify that stars appear only after landing.
3. Toggle steering with F, X or Follow. Approach the seal by hand and dive with Shift or RT. Open the map, check the chart and turn the best-flight ghost off and on.
4. Save a race PNG. Open it from the title, race the visitor, exit and continue the existing adventure. Try a picture with damaged route data and check that it awards nothing.
5. In the adventure, fly from Pale Finch. Quit during a beat and continue in midair. Complete the rescue, switch the gold trails off, collect the original flocks and walk to the tail. Return to the island and check the trail and Upstroke.


## Second Sky

1. Open the game with `#secondsky`. Try a handoff during dialogue, the midair catch and the last exchange. Do nothing for several seconds before moving. The courier must wait on the selected step.
2. Open the [last strike](06-last-strike.png) from Saved journeys. Hold J after choosing Take over. Return to Original replay. The new result must leave the first fight intact.
3. In a new duel, save a portrait and a landscape photograph. Drop each on the title screen and compare time, weather and weapon. Try a cropped image without its controls. It must leave your save alone.
4. Call the party from Mount Quire. Enter One More Circle while paused, take over a replay, switch away and come back. Leaving the duel should restore the party, its enemies and camera. Go solo to check the original route.

## One More Circle

Run `npm run test:crane`. The four suites check the crane’s flight, moving surface, arrows, flock, joints, umbrella linkage, camera, attack timings, sound clock, both endings, skipped scenes and post-duel combat. The menu suite in `npm run test:crew` also verifies the invitation and help text across the three control schemes.

Countershot uses the trial tests in `npm run test:iro`. Both parasols must produce identical cut lists after an input-only round trip. Check forks before, at and after a 300-tick boundary. An idle 14,520-tick test must discard old samples. The wheel, two rings and ruby mounts share a view-space aperture.

In `#afterimage`, choose **Watch first**. Toggle C, drag the active shot, switch back to Director and print a still. Import it again. Probe the original fight at a different instant, return to the earlier take, and check its score. The reference demonstration runs for 3,625 ticks, has 16 shots and ends on 22,932 damage. Verify that the last cue is visible in a phone-shaped window. Check that scrubbing silences held audio, a tap restores hidden controls, and pausing during an imported replay cannot change a saved expedition.

For Afterimage, open `#afterimage`. Miss the first catch and then retry with a held heavy. Follow all three handoffs, watch the demonstration and switch to the full trial. Save a portrait photo from a result, drop the original PNG on the title, take over a frame and move away from the blue figure. Return to the original replay. Its damage, equipment and ending should be unchanged. The printable sample [01-split.png](01-split.png) opens at tick 220 on Rain glass. A full playback ends at tick 3,625 with 22,932 damage.

For Borrowed Thunder, open `#iro` and pick a parasol. Catch the first hand with **K**, switch through the four colours and try both the victory and defeat screens. Open **Watch replay**, change speed and lens, scrub to a hit and step backwards. The final tick must agree with the recorded result. A trial on a fresh profile must leave the keeper locked on both shores. Win `#crane` from a paused party and select **Return as Iro**. Try switching to and from Ember, boarding the Skylark and riding Aster.

To check a release by hand, start an adventure, press **H** on open ground and close the welcome letter. Pause the party, enter **One More Circle** and pick a different starting courier. Try jumping from a rising wing. Pause during the rescue, resume and strike while the birds gather. Leave the wing. Check that the same party, nearby enemies, position and equipment return. Repeat from `#crane` with an existing save, change difficulty, win and rematch. Check the per-difficulty best and the original island save. For the reward, dodge a Needle Knight’s thrust just before contact, jump and switch through the other three colours before touching down.

## From the Hill

Run `node --test test/crew-hill.mjs test/hill-print.mjs test/first-class.mjs test/card-cues.mjs`. The mesh tests rotate the courier, check seam positions and fold limits and check the mount points on the original skeleton. The render tests exercise the fallback after losing a target. A mock mixer follows the actual musical cues across seven frame rates, 365 forecasts, muted frames and an interrupted prologue.

1. Start on the beach. Skip the opening during each shot, then watch through to the end. Check that all six letters are still in the world, the clock has not advanced and movement starts at the same point. Check **Fast** graphics and reduced motion separately.
2. Save above the grate after a seal. Reload and finish. On another run land on a carriage after two seals. Save and reload on the roof. The same ticket must only count once.
3. Open `#hill`. At the end choose **Catch train**. Hold **W + Shift** and check the stamp for car six. Try the same with the left stick forward and **RT**, then two fingers on **Dive** and the stick. Release on landing. The score must survive rewinding and returning to the same playhead. The adventure must stay untouched.
4. Drop [the original print](hill.png) on the title, play to the end, rewind to the roof, take over and print a second PNG. Reopen it. The carriage, glider and camera should return with it.

## The Folding Harbour

1. Try **World atlas → Pleat** from the title and a paused journey. Check **The Foldsmith** on the same page. From Starling Sound, steer toward Pleat and switch back to the coast before committing. Visit the harbour by air from each side. Check the other shore and your previous island route on return.
2. Start on `#pleat`. Walk across a seam during a fold, climb a moving building, glide from the crest and swim underneath. Open the chart halfway through a fold and mark a different district. Check the four saved positions after leaving.
3. Finish all four requests in different orders. Retry a missed ribbon, wait for the gold cue while Garnet is attacking, listen to a tune twice and leave a shadow. Collect each wing at its own stall. Rotate and close a preview, then change wings in the field. Check that the clock and party health stay fixed while the workshop is open.
4. At the compass, free the eight cables. Try a normal weapon, a leap with an early strike, a gold strike and a perfect dodge. Test skip and reduced motion. In portrait, fold the south district before the opening and keep the dialogue on screen through a full breathing cycle.
5. Follow the pearl marks to all four streets. Call Lumi again, then return home. Try Springfold with a switch in midair. In the Atlas, save plate IX and open the original PNG in another profile. The ornament should survive while the second profile keeps its own records.

In the built-in browser, a development harness ran a continuous trip from a blank harbour through the four tasks, collections, rescue, return to Bellwater and a fresh read of the serialized save. It dispatched keyboard events, synthetic touch pointers and simulated controller frames. The standalone suites also check the four gifts separately, the cable solver, animation, prop visibility and the folded camera paths. Physical phones and controllers still need a hardware pass.


## The Foldsmith

1. Start at `#folds` with a fresh book. Check that the party starts with Tuck holding Foxfire. At the nearest post, press E, wait for the fox, then 2, E, 3, E, K. Leave enough time for each switch and skill. Expect all three stitches and a dive by each companion. Return to the wardrobe and check the old kit.
2. Call the party on Mount Quire and use M → Folds to pin a bench. Leave an attempt early and compare the party, surroundings and map with the approach. Win, reload, and check that only the earned fifth pattern is available. Repeat in Bellwater.
3. Finish the last bench. Check pause, skip, replay, sound off and the stills in reduced motion. Read Ida’s letter again from a different bench. On the same local save, return to `#folds`. Run the same combo, then try a second heavy contact. On another attempt, wait for the rescue.
4. The automated camera pass samples 65 positions in each of five shots, at four aspect ratios, from eight possible last benches. It checks 10,400 views for collisions, then measures projected animals and selected joints during their shots.

## The Last Post

Run `npm run test:post`. The [input tests](test/crew-last.mjs) use real control streams, including a fresh gold run in every scene, a compressed trip through a PNG, alternate endings, damaged data and isolated progress. [Camera tests](test/crew-last-camera.mjs) check the projection of the subjects, the cockpit insert, painted vertices, capacity and teardown. [Audio and movie tests](test/crew-last-score.mjs) check note scheduling, the final bell, overlapping mix windows and the exact frame and sample counts.

1. Choose **Play trailer** and press **T** during a move. Hold still on the cue. The game should wait for your first input. Press **Backspace** after a few seconds, change direction and finish the challenge.
2. In **Chapters**, try **Watch scenes** and **Play challenges** on the same chapter. The first resumes the original cut. The second starts a fresh challenge with the first move still available.
3. Download the original [Night Mail take](last-take.png). Drop it at the title and take over before the Index falls. Replay your branch. Your adventure and personal bests should be unchanged.
4. In **Watch scenes**, choose a film frame. Open **Chapters → Save MP4 or PNG**. Try cancelling an export before finishing one. Reopen the completed movie from the title. The frozen shot should match your selection.
5. Open **More → Film studio → The Minute Mail** and play the original one-minute film. Reopen the Atlas, visit Ribbon and choose **Play trailer**. The 90-second film has its own export settings and progress.

For 4.0 the in-app browser exercise completed all eight scenes with keyboard events, simulated touch pointers and simulated controller frames. The test exported a 90-second 720p stereo MP4, decoded it, read it back at the selected tick and resumed control on the water. The saved game check saw only the film’s independent postmark key. Physical controllers, mobile hardware and other browser encoders still need device testing.

## Starling Sound

Run `npm run test:sound`. The [crossing checks](test/crew-sound.mjs) exercise both directions at minimum, cruising and maximum throttle, with and without auto steering. They cover the nine replies, missed calls, gold upgrades, crew switching, turns, shore ownership and saves. The guide test picks each of the eight pilots, launches from Bellwater and flies through the west light to Mount Quire.

The [camera checks](test/crew-sound-camera.mjs) project the live pilot, tail and wingtip pins across each cut at wide and tall aspect ratios. Past tip positions must agree with the live skeleton to a millionth of a metre. The ink test checks every join at 24 angles, including a foreshortened path. The [race suite](test/crew-airmail.mjs) mounts a recorded flight on a different airframe.

1. Open `#sound`, choose a pilot, fly out with Follow on and change the view at sea. Check Flight Film, the cockpit, and the return to chase. In reduced motion, the middle shot should be a stable wide view.
2. Hold Reply for two calls, then turn back. Check that the same ray follows. Try a centre tap on a previously answered call. Follow the light home and verify both the ordinary reply and its gold upgrade survived.
3. Fly a second crossing from an active island adventure. Return to Bellwater, land and take the ferry. Verify that the island journal still has its original discoveries and that the flight and ferry counts remain separate.
4. Open the Hangar and fit Piper. Check the distinctive wing motion in a trial, a patrol, the cockpit and the pop-up book. Export a postcard, open it on a fresh profile and confirm that the illustration travels while the mount stays locked in the Hangar.

The 3.9 render review used game-generated frames, including portrait and landscape interface layouts. The audio check rendered the full score in both directions through an offline Web Audio context. These checks do not measure physical controls, device latency or frame rate on a phone.

## The Skylark

`node --test test/crew-skylark.mjs test/crew-airmail.mjs test/crew-night-mail.mjs test/crew-wardrobe.mjs test/crew-carboncue.mjs` runs the flight checks, air desk commands, party controls and sound scheduling. The launch tests use both shore surfaces. The race and Night Mail tests feed the movement and combat simulation at 120 Hz. The Index runs include a pilot who acts 200 ms after a return cue.

1. Start at `#skylark`. In Hangar switch to a locked design and inspect nose, wings and tail. Return to the flight plan. The equipped paint should be unchanged.
2. Start The Lantern Run. Cross the opening, then miss a gate. The pointer should lead back to the same one. Finish and fly again to see the ghost. A gold gate counts a roll at the crossing.
3. Open Night Mail and choose Edda’s Library. Follow the red lines to the book thieves. Try an early button press and a return on gold. The reading room count should follow the actual lights.
4. Fight The Index. Break the first wing and watch the sight move to the second. Roll or reflect a beam. Climb through a ring. At the final eye, switch pilots and use a burst as the spine breaks. Confirm the result and earned paint in the hangar.
5. Open the letter and land. Leave the party on solid ground. Confirm that the original island, marker, letters and lamp still have their current state.
6. With the camera films option disabled, repeat the third job. Combat and defensive cues should continue through each change of target. Test with post-processing off and verify that the marks on the beam and ring remain visible.

Device checks in the simulation cover input mappings. Physical controllers, touchscreens and sustained frame rates on each target device require separate checks.

## The Red Thread

Run `node --test test/crew-thread.mjs test/crew-clock.mjs test/crew-loom.mjs test/crew-saddle.mjs` for the ribbon, two input streams, camera, flight and travel checks. Run `npm run test:folio` for page VII and the six earlier prints.

* Try all 48 ordered lead combinations in the seat tests. Two simultaneous swaps and handoffs must leave the four colours partitioned. A missed request, broken strand or downed companion must never spend a second player’s action.
* Check the time window for two counters, the returning Tempest wave, a strike from the wrong side and a glider carrying the ribbon above a target. Follow the rescue through the final knot with normal input samples. The camera assertions cover six screen shapes, both kites’ wing tips, the couriers, the boss and the hand positions in the last shot.
* In a browser, choose **World atlas → Kites → Local co-op → Skip to fight**. Switch P2 by clicking a portrait, then press **3** and **U**. Check the first and second players independently. Hold **J** and **N**, then press **F** and **Enter** within 0.9 seconds. Open the combat guide and pause halfway through a wave.
* Leave via the ferry shore on foot, and again from Aster’s saddle. Win a rescue. Return to the same shore and use **Z** while gliding. Land and check the pulse. Open another player’s seventh print in a fresh profile. The miniature can show the rescued kites while the local party still needs to earn the tow.

The 3.7 browser checks used a keyboard and pointer. The touch layout was previewed at compact widths and the automated pad checks supplied simulated controller frames. Physical two-pad play, simultaneous touch contacts and keyboard rollover still need hardware coverage.


## The Living Atlas

Run `npm run test:folio` for the book checks. The CPU harness poses all nine scenes at eight angles in each of four layouts, including all instances of the birthday cards. It checks two-sided print selection, bounded texture lifetime, resource disposal, train coupling at 1,441 positions and continuity after the double lap. File tests cover motion preferences, the title actions, journal destinations and invalid packets.

In a browser, open **World atlas** and change destinations during a turn. Inspect a model, rotate it, stop the clock and save a postcard. Drop the PNG on the title screen. Check the time and angle before playing. Inspect the same link in a clean profile. The ornaments should travel but the local journey, city and quest status should stay intact. In the island journal, mark the ferry, return to play and reload. Check the compass and the original adventure slot.

During the 3.6 browser pass, all six 2,508 × 1,788 PNGs reopened through the media reader. One card returned to the title at 4.23 seconds. The shared Archive image opened with 57 cards on a new profile that still offered Mara’s first conversation. Starting the pursuit from the book showed the seaward shot and returned control at the bay. The launch camera tests also cast against the quay and Octavo’s articulated model across three aspect ratios.


## The Walking Archive

Run `node --test test/crew-archive.mjs test/crew-spare.mjs test/crew-wardrobe.mjs test/crew-carboncue.mjs`. The [archive suite](test/crew-archive.mjs) checks all eight feet over a lap, moving collision, airborne handoffs, unsteered fire, boarding from the sea, two-tape playback, guard learning and the last-hit camera. One test repeats the same losing fight and performs the suggested dodge with ordinary inputs. Another plays a complete first crossing, direct rematch and Midnight Run with reloads between them.

1. On a fresh Bellwater visit, talk to Mara at the telescope. Break one clasp, return to First Ferry, reload and verify it stayed broken. Complete the boarding with the loaned stag. Check the Eighth Bell rescue is still available.
2. Wind the clock. Try the same pair three times on Courier, then land a heavy blow. Switch on gold during the second phase. Check that the remaining red circles turn mint and strike Orla.
3. Let the party fall. Move the slider to the gold mark. Check the landing and fighter remain visible in portrait. Choose **Retry Orla**. The whole crew should have full health, with no new clear on the ledger.
4. Win, watch the letters descend and return to First Ferry. Reload and open the atlas. Compare **Board Octavo** with **Midnight Run**. Pause and advance dialogue during the timed race. Try a sub-two-minute crossing, stow the wings after Aster’s rescue and check both shores.
5. Load an older save, meet Mara and leave without travelling. Check the island atlas, ferry, weapon choices, existing letters and endings.

The 3.5 release check ran 96 first crossings and 96 races with scripted inputs across eight starting couriers, four points on the course and all three difficulties. All reached the ending. The pilot beat two minutes on 32 of 32 Lantern, 32 of 32 Courier and 28 of 32 Tempest runs. Those are simulation results. They do not estimate a new player’s completion time.

## Aster and the eighth bell

Run `node --test test/crew-hart.mjs test/crew-saddle.mjs test/crew-wardrobe.mjs`. The rescue driver uses movement, attacks, skills, handoffs, dodges and the seal. With starter equipment it earns all three objectives in both rescues on all three difficulties. The rig test follows all eight riders through charges and turns, measuring contact drift, limb extension, boot placement and the airborne interval of the gallop.

1. Start in Bellwater. Leave the arrival conversation. Walk forward and right to the brass mask. Press **F**, start the rescue, pause and return to the trail. Confirm the same objective, courier and dock remain.
2. Win with two different duets. Select **Return with Aster**. Reload on the quay. Press **B** to dismount and try both follow settings. Check the **Eight riding arts** page on a phone.
3. Take the westbound ferry. On Flyleaf Beach press **H** and check the smaller mask just east of the red flags. The untouched patrol stays clear of the invitation. Ride to the first post. Switch on a hit and check for a duet. A miss, late handoff or switch to another colour must leave the duet unspent.
4. Complete **The last crossing**. Jump, then bound twice before landing. Empty stamina over deep water. The courier should enter normal swimming, turn and make land. Return to solo play and open the original mail map.

## The Other Hand

Run `node --test test/crew-duets.mjs test/crew-wardrobe.mjs test/crew-secondstage.mjs test/crew-eightfold.mjs`. These cases cover missed and delayed handoffs, shared resources, old equipment records, paired rewards, eight rigs, the four follow-up strikes and framing with each lead at nine screen shapes.

1. In **Practice → Redline**, close on a post and hold **J** for six bars. Use **E** to vent the heat. Hit again and press **Z** during the switch prompt. Check for Double ignition and three stitches.
2. Trade places with the same partner again. The finisher should still read Four Signatures. Use **2**, attack, then switch hands for Scissor wind. Fill the seal and strike with all four colours. Trigger Eightfold with **R**.
3. Switch the active fighter on a phone by tapping the lit portrait. Pause and review the moves for both partners. Exit practice and confirm that borrowed weapons have stayed in the room.
4. Return to an older island save. Call the party on dry ground, change hands and go solo again. Check the map, the lamp and your collected letters.

## The Carbon Fleet

Run `node --test test/crew-quire.mjs test/crew-island.mjs test/crew-carbon*.mjs`. These tests include all four couriers climbing to the summit, two surfaces under a bridge, changes to the same grass fire, old saves and all fourteen encounters. The camera tests cast rays against the moving ship and project the characters’ heads at five aspect ratios. An audio clock checks stereo events, page transitions and quick skips without an audio device.

1. Start an adventure and use **M → The Carbon Fleet → Call party**. Walk toward the flags. Press **H** on safe ground. Check Tuck’s scarf, the launch prompt, matches and the summit bearing.
2. Call the party again. Clear First impression. Hit a target, then press **V** at full ink and step away from the original strike. Check that the replay stays with the recorded path.
3. Open **M → Colours**, choose a recovered colour and read its note. Return to the map. Verify the same post is selected and the current encounter has not progressed.
4. Reload after clearing a watch. Confirm the post is quiet and the route and party were restored. Enter another fight and choose **Go solo**. Confirm **Stay with the party** cancels the retreat.
5. Check the attack warning with touch controls at 320 × 568 and 844 × 390. Make sure both the boss gauge and Overprint are visible. Play through The last reply with audio enabled, muted and using Skip.

## Bellwater

Run `npm run test:crew` to include the city and the courts. [Layer tests](test/crew-layers.mjs) exercise the ceiling, the street under the aqueduct, fast falls and mid-stride switches. [Trade tests](test/crew-stamps.mjs) visit every stall, trigger the stamp effects and check the eight bird rigs. [Ferry tests](test/crew-ferry.mjs) cover the journey record and the crossing. [Evening tests](test/crew-evening.mjs) inspect lanterns, hands and the framing of the final letter.

For a round trip, use an adventure save. Walk west to the **Bellwater ferry**, press **E**, then reload during the flight. Continue the adventure. At First Ferry visit a bell, press **M** and inspect the new stop. Try switching to Miri and pressing **C** on the canal. Return to the southern dock with the atlas, press **F** at the ferry and sail to **Mount Quire**. Check your island position, time, letters and inventory. Reload once more and confirm you are on Flyleaf Beach. Try a direct visit from the title as a separate check that the island still resumes.

## The Drowned Press

The [series driver](test/crew-series.mjs) clears eight story battles at three difficulties. [Practice](test/crew-lessons.mjs) has eighteen independent goals. [Stage checks](test/crew-stage.mjs) exercise a frozen hit, changing display rates, a sloping floor, the gliders, six hull transforms and the instant a gun fires. The [stress run](test/crew-circuit.mjs) in 3.0 sampled 1,551,250 inputs in 365 seeded trials, with 9,249 switches, 2,354 reactions and 7,821 shots.

For a short manual check, open **The Drowned Press → Practice → Cutting paper**. Cast **E** as Tuck, then **2** and **E** when the strike lands. Pause. Check the Firestorm stitch, finish six hits, then leave and reopen Practice. The two goals should remain. Borrow an unearned weapon, return to **Party & weapons** and check that its story reward is still locked.

The 3.0 in-app check included a full first-letter win, equipping the reward, reloading, practising and inspecting the court on both phone orientations. Screen controls were tested with pointer input. Physical controllers and multi-finger hardware still need a device pass.

## Browser checks

### The Second Ticket

1. Start **More → Film studio → Play film**. Pause after the first bell. Step a frame, drag the lens, return to Film, then watch the last scene. Check that the letter opens and the film ends at frame 4,140.
2. Choose **Try the first parry**. Start the run and miss. Watch Orra’s move and your own, use her timing and pause. Press **Z** twice. The hit, health and position should change and come back.
3. Repeat with the red thread and the blue wing. Rotate to portrait, then try a short landscape viewport. Both couriers and the timing band should remain visible. In the guide, turn Coach off and miss again.
4. Save a PNG and reopen it from the title. Try the [original ticket](ticket.png) too. Check that the camera, controls and cut survive. Try a torn copy. Compare the adventure save before and after the visit.

In 2.31, 61 missed attacks across 104 branches led to 61 playable corrections. The test tried 6,913 inputs over 405,399 simulated steps. The in-app browser check followed all four lessons, undid changes, landed a manual parry and reopened three PNGs and two MP4 headers through the game’s media reader. It also followed a video link to game frame 558 and returned to the same video frame with captions enabled.

### The Lantern Line

1. Walk east from the red flags and press **E** at the bell. Watch the line connect to the courier and transfer to the letter. Test **Space** to skip, then test reduced motion. Both should end on the last roof.
2. Stand still through a bend. Run across a joint, jump and land. Open **M**. Check your position against the nine coaches. **Back to Orra** returns you to the invitation without restarting the route. A saved lap should continue through the next bend.
3. Take the shift with **E**. Deliberately miss three attacks. Check the rescue, the slower approach on the following attempt and the renewed three lives. Test **Q** and the glider as exits.
4. Turn a gold spark, vault a red thread and move outside blue. Check **G** from a view behind the player. Reach all three lamps, wait for the final shot and try **L** from the crown. After landing, wait for the fan to recharge. A new shift with **Shift + E** should show the expert counts.
5. Repeat on a tall touch viewport. Check the three life icons, timer, **Fan**, **Jump**, **Leave**, expert control, gift and the available skip controls. In the standard pad mapping, check **Y**, **X**, **A**, **B**, **RT + Y** and **LT + X**. Releasing the trigger after lift-off must leave wind sight unchanged.

For the 2.30 simulation, the circuit test checked 5,256,000 riding ticks. All 730 runs by the [test pilot](test/lantern-pilot.mjs) ended at the crown, with 6,205 returns and no damage. The fan sweep restored all 1,095 opening saves. In this sample, median gains from the beach, a moving glider and the train were 25.53, 24.32 and 18.03 metres. These figures describe the inputs in the tests. Human play, later starting times and different weather will vary.

### The Minute Mail

1. Choose **Play trailer**. Let one scene pass, then press Space on gold. You should see **Pilot** on the first scene in **M** and **Sealed** on the next after you land it. Select **Open my best**. The pilot's seal stays empty.
2. Choose **Watch**, press **P** and then **R**. The action prompt comes back. Try **Play all eight** at half speed. You can use **[** and **]** to reach a scene and **F** to enter it. Leave the full activity and verify the frame and the choices on both sides are intact.
3. Download the [original PNG](minute.png). Drop it on the title screen and check the shutter at 14.27 seconds. Step across the page turn in both directions. With reduced motion enabled the cut is direct.
4. In Scenes, export a PNG, then an MP4 if supported. Cancel one export partway through and check that the scene still plays. Reopen each original and check the shutter and the controls. Repeat with a saved journey open on the island.

The 2.29 timing sweep produced 1,468 successes from 3,944 presses. All 824 presses inside the gold interval worked. The in-app browser check covered 24 trips into the full activities, four best-take reloads and three cancellations. Ten PNG and three MP4 originals were replayed via simulated file selection and drop events. For the 1080p and 720p stereo copies, all 1,800 frames and both audio tracks decoded. The smaller 24 fps cut had 1,440 frames.

### Dear Yesterday

1. Enter from the clock east of the flags. Walk onto the blue key and press **R**. Put the red courier on the stamp while Blue unfolds the bridge. Finish the crossing.
2. On page 3, make a copy on the low lift. Press the right key too early and watch the copy miss the lift. Hold Q to return to before the press. Let the copy reach the low lift first, then take it to the bell. The bridge should stay open after you leave.
3. Pause and choose **Play together**. Make the same crossing with two hands on one keyboard. The hint about the bell should disappear after the chime and come back when you rewind.
4. Open V, move back 30 ticks and press J. Return to the title and open the PNG in Saved journeys. Check the instant, watch from the beginning and change direction with **Play from here**. Confirm your own book and island are unchanged. Repeat with a damaged file.
5. Bring all eight stamps across, open the hidden page and finish. Replay the scene from the letter. Check skip, loss of focus, reduced motion and the return to the same open page. Back on the island, hold Y in mid-glide. Release, catch your earlier path and check the stamina gain. The letter count and island clock should never roll back.

In 2.28 the timing sweep completed 1,188 stamped runs with no falls. The island sweep checked 730 airborne rewinds, 365 reunions and 365 reloads in 1,038,060 steps. In the built-in browser, 45 walks used the input handlers for keyboard, two players, slow walking, simulated controller and simulated touch. Six generated PNGs reopened and branched with no writes to the adventure. Four packaged PNGs also went through the file input’s change handler with simulated selections. Native picker confirmation was interrupted.

### The Wild Post

1. Start an adventure. On the map choose **The Wild Post → Track Rust**. Walk west along the orange tracks. Check that passing the fox does nothing until you press **E**. Drag during the reveal to regain camera control.
2. Press **K** to throw and recall immediately. The knot should hold. Wait for the next throw, press on gold and catch at the hand. Watch the coat, knot count and binding move with the fox. Step clear of the red lane before Rust commits.
3. Try Marl with touch controls, including a jump through a blue wave. Look for Sable's red knot while translucent copies cross through the predicted lanes. Verify that leaving a clearing ends the rescue. Lose a coat, retry with **E** and check that your letters stayed in your bag.
4. Reopen the journal after each victory. Check the fastest time, catches and no-hit marks. Enable **Gentle**, then turn it off. Finish all three, toggle **Let P.S. rest**, and call the kit back. Drain the glider at altitude. Save and reopen in flight. Expect no second gift until a full grounded rest.
5. After one rescue, place Facing Pages, aim at an untied letter or a matchbook through an opening and recall the wing. The throw should disappear at the first frame and emerge at the second. Check the return path and the book count. Repeat with a tied letter. Its fastening should hold.

The release check ran the actual island, renderer, journal and input handlers in the in-app browser. Starting in each clearing, keyboard events rescued Rust, simulated touch rescued Marl and the standard controller handler rescued Sable using simulated pad input. The three records survived serialization and reopening. The run measured 12.83, 18.92 and 24.67 seconds of combat respectively. Those are scripted timings. Physical controller response and device thermals need hardware checks.

[The coastal circuit](test/wild-walk.mjs) starts on the beach and walks between all three clearings. It packs the adventure into a file after each win and reopens in a fresh world. It then verifies the kit and fetches a matchbook with the earned Waxwing. The independent [encounter sweep](test/wild-runs.mjs) places the player at a varying approach point for each fight, changes reaction intervals from 9 to 17 ticks and replays the year from the first shower. Both use the actual movement and attack simulation.

On 2.27 the sweep completed 2,190 rescues with no second attempts, covering all eight attacks over 365 dates in each of two weather windows. Across 5,713,025 simulation steps the pilot made 10,010 timed catches. It kept an unbroken coat 485 times in the first window and 484 in rain. A separate check sampled the four paws every fifth tick and found no heel under the safety margin on those approaches.

### Facing Pages

1. Start an adventure. Set red with **B** on the beach. Try blue beside it, then move well away and place blue again. Walk through, reverse and check the route on **M**. Test **N** to close both. Repeat with **Page** on touch and **RT + left stick click** on a controller.
2. Set blue aloft. Track it, save, reload and compare the height. Walk into red with stamina and check that the wing unfolds. Turn the camera toward the frame before and after crossing. Check a stopped stride, a reverse step and a sideways approach.
3. From **Facing Pages**, fly **The Sky Post** and keep choosing **Next trial**. Aim the dotted arc at the wick in **A single spark**. Look for the tiny flame first and the bloom of fire afterward. In **The triple fold**, miss the opening, retry and lean into the two crosswinds.
4. Return to your adventure. Check both saved locations, the original selection and the new seals. Call the Sky Post from the map, step through the red page and look for two arches on the wing. In a daily ascent, verify that the pair stays out of play.

For 2.26, the simulation completed all 1,095 courses from 25 December 2026 through 24 December 2027. The match pilot waited three seconds after a throw and tried a higher arc if necessary. One day took a second throw. The browser run used a local test panel to feed inputs to the game. It completed all three in sequence and returned to within 2 mm of the saved point. Touch layout and controller input were simulated.

### The Swallow’s Stamp

1. Select **More → Postcards**, turn back two pages and choose **Try it** at the end. Tap on green. After the rise, alternate dive and lift. Look for three stamps in five taps. Rewind through the catch. The earlier route and the moving wing should agree when the tape plays forward again.
2. In the adventure, launch above the first fire. Hold **Shift** to dive, release over open ground on green and repeat. Look for the swallow in **M → Trials** and on the paper. Save, quit and reload. Check again.
3. Open **V → Wind table** while gliding. Use two fingers on opposite tips, then try the load view and rain. Return to the photo. Check the ground, camera and canopy against the original. Resume the flight.
4. In Postcards, take over from an earlier point in the film. Pause, open the camera and cancel an MP4. Check the playhead, score and earlier path. Make a second movie, save it, rewind it in a video player and drop the original onto the title screen. The game should return to the selected instant. Repeat with sound muted and in a browser without video encoding.
5. Download [Swallow](swallow.png) as a raw file. Drop it on the title screen. Confirm the first catch at tick 869, the shutter at 913 and the third catch at 1737. Stepping one tick with **Shift** and the arrows must leave the future intact.

The 2.25 test run covered 365 dates from 25 December 2026. One match, two jumps and a fixed heading sufficed on each date, with a new heading on retries. Sampling the release light at 30 Hz gave three gold catches on all dates. The pilot used the first bearing on 144 dates and at most 13 tries on any day, for 1,102 attempts and 2,381,008 simulation steps. The smallest measured rise after the third catch exceeded 6.27 metres.

The in-app check compared 46 nonsequential seeks with continuous flight, including 2,798 sections of wake. Five 1080p MP4 files were read through the game importer. They reproduced the five PNGs’ shutter ticks and all 9,120 control words. An independent decoder found 2,280 video frames and stereo sound in 76 seconds. Additional checks stopped exports during the mix and during rendering. PNG remained available with the video encoder disabled. Browser tests exercised the import handlers with local file objects.

### The Endless Letter

1. From the title choose **More → The Endless Letter** or load `#turn`. Switch to Gale and watch the teaching flight. Check for twelve bullseyes and 5,850 points. Reopen the desk. Any unfinished flight should still be there.
2. Pause the replay during the second lap and press M. Inspect the route from both sides of the folded world. Return to the same frame. Take over and roll. A practice result must leave the personal record alone.
3. Fly on Breeze. Pause just after a stamp, reload and resume. The same course, points and time should return. Hit a paired seal. Check that the gold line follows the actual first lap. Winning six pairs should bring Marble to the glider on the island.
4. After finishing, choose Share. Print a cover. Start an MP4, cancel, then retry. In a browser without WebCodecs the PNG should still work. Open either original on the title. Race the violet glider or take over its replay. A second tab must preserve the newer bookmark.
5. Repeat with browser storage blocked. Only in-tab progress should be promised. Force a graphics reset in a paused replay and reconnect a controller after a disconnect. Check that neither changes the recorded frame.

The 2.24 in-app check included a 48.79-second Gale lesson offline with a Breeze run still bookmarked. Both the PNG and the full 2,311-frame 1080p movie restored the same 7,695-step reference pilot. The test used local File objects and the title importer. The native file chooser was outside that check. A graphics reset restored frame 4,831. The camera check sampled 61,632 poses across eight aspect ratios. The course sweep checked 4,815,922 steps and 143,937 mirrored offsets. The smallest sampled pilot clearance was 23.58 m.

### The Underprint

1. Start on the beach and use **M → The Underprint**. Pause, restart and skip the opening. Press **J** to reach the gate, then **G** and hold **W** to reach the choir. Look for the wave on the stones and listen for the three separate voices. Turn away from the route and check that steering overrides Guide.
2. Select a new district on the chart. Leave the game during a race, while towing a bell and during a windup. Continue from the title. Check the previous depth, link position and warning. Finish Ribbon Reef twice and compare your splits and rival. Pause and test the options to return the bell and abandon a run.
3. Pull a lock free using **J**, **E**, then reverse. Look at the red warning and counter it just before the strike. Try a failed attempt and enter again with Guide. After completing the encounter, return to dry ground, ring with **Q** and jump on the gold edge. Reopen the dive and check the six homes. On the final approach, hold the throttle for 45 seconds and make sure the pilot holds clear of the lamp.
4. Press **V** above the rooftops. Change the lens with **J**. Click a roof to focus, drag, zoom and refocus on Minnow with **F**. Cancel one print and save another. Check dimensions, focus, the absence of controls in the print and that the game remains at the same instant. Test in both wide and portrait layouts.

A 2.23 in-app playthrough with accelerated inputs covered 2.2 km in 20,666 physics ticks and 1,981 rendered frames. It used the actual chart, sonar, guide, hook, burst and steering logic, then returned to land and reloaded with the new ability. The camera test produced a 3840 × 2160 PNG with 65 samples. Touch and controller inputs were simulated. Physical controller, phone memory and mobile GPU checks are still useful.

### The Cutting Room

1. Start **More → Film studio → The Threadstorm**. Pause with **P**. Seek to the middle, turn on **Wind Sight**, then step with **Shift + Right**. Check the mint steering plan against the amber recording. Press **F**, hold **J** and roll. Pause and choose **Use this take**. Return with **Watch → Original**. Check the original ending and the adventure save.
2. Open **Re-cut**. Change the camera, split a shot, drag the frame and check that undo reverses the entire drag. Set a trim and reload the game. Find the edit under the folder button. Check that three recent edits survive when storage is available.
3. Save the original cover and a short stereo movie on a browser that offers AVC and AAC. Play the movie in a normal player. Drop each original on the title screen and compare the restored frame, camera edits, trim and controls. Also try a screenshot, an unrelated movie, a cancelled print and a browser without a supported encoder.
4. Pause a live flight and make a film. Complete a practice branch and go back. Resume the original paused flight. Only a victory in that flight should affect the saved game. Compare all three slots before and after practice.

The 2.22 in-app checks covered loss of the WebGL context in the editor, disabled storage, simulated gamepad commands and pointer gestures, cancellation and the PNG fallback. The movie pass covered 480p, 720p and 1080p, with a silent export and stereo clips. A clean 1080p example ran to the end in the player. Its 1,897 frames and stereo stream decoded without errors. The game reopened that 100,808,127-byte print and the matching [poster](studio.png) on tick 2,840. A test harness passed the files directly to the game’s File handlers. An operating system file picker and physical devices remain unverified.

### The Threadstorm

* Try **M → Duels → Find Ravel**, then approach the brass bell on Flyleaf on foot and press **E**. Both should offer the same three levels. Start a daily race and make sure the reward does not follow you there.
* Press **P**, review the flight and switch camera and speed. Check the first and last ticks. Go back, lose a feather and check that the live state survived. On defeat, look for a way out using Wind Sight. Rewind and finish. Look for a practice result and try **Z** in a glide.
* The 2.21 browser pass covered the bell, Duellist launch, steering, roll, loss, review, rewind, assisted victory and a real WebGL context loss and restoration. Portrait and landscape checks included 320 × 568 and 568 × 320. Touch and controller checks used simulated inputs. Physical devices still need a pass.

### The island

Check wind sight beside the beach grate. Before lighting it, tap **T** or the compass. Ignite the grate and watch the threads bend upward and turn gold. Open photo mode to clear the overlay. Return to the adventure and check that it comes back. On a controller, hold **LT** for several seconds and check that the view changes just once.

Run `npm start` after a build. Open the address printed by the server. Use a separate profile or local port for testing to keep your own adventure intact.

1. Start an adventure in a fresh tab. Skip the opening, light the grate with **F**, jump and press **Space** again to glide. Let go of movement, then hold **W**. The camera should keep the same heading in crosswind. Look away and press **G** to turn back to the marker.
2. Press **M**, follow the trail and open **Letters**. Track a letter. Place a pin, zoom and clear the pin. At a short window height, scroll the bookmark to the last action and check that the tabs and **Resume** stay visible.
3. Pause, download a journey and reopen it. Verify the route preview before accepting the file. Cancel a second import. Check that the open journey is unchanged. Start a daily ascent and leave it. Check that the adventure is still available.
4. Choose **Duels** and face Vesper on Story. Stand clear of the gold tell, dodge the strike and move in during recovery. Check the slow replay on a loss and the new ability after a win. Leave the duel. Time on the island should have stood still.
5. Use Settings to change graphics quality, toggle reduced motion and switch to touch controls. Test portrait and landscape. Rotate the camera, launch a trial, return to the journal and save a photo.
6. When a standard controller is available, press a button to focus the title. Test the sticks, triggers, map pins, journal navigation, a charged attack and disconnection during play. Use a keyboard or touch to return to play.
7. Confirm that the game loads from a single file with the network unavailable. A host that blocks inline scripts, CSS or WebGL can prevent play. File downloads and persistent storage depend on browser permissions.
8. In Adventure on solid ground, open **Map → Pale Finch**. Try all three seals. Step onto the jade mark, press **E** and ride it up. On the red side, jump as the tip rises. At the neck, climb the fold, jump and glide through the ring. Check the help in the map and use **Q** after a miss.
9. Let the launch play, dive, bank, press **Space** and watch the wingtips. Press **E** and walk to the tail while the bird circles. Reload there. Verify that **Q** returns you to the helm and another **Q** lands. Take off again from the journal. **Fly back** should restore your starting point and original trail.
10. In flight, pin a flock. Press **G**, take over by turning and press **G** again. Beat the wings near the flock. Pause and toggle **Free flight**. Check that the other two calls return when you resume the search.
11. Gather the three flocks. Walk back to the seal and read the reply. Quit during the scene and continue. Check the new companion on land, then let Pip rest, reload and bring Pip along again. Repeat with touch controls in portrait mode.

12. Open **More → Postcards** at the title. Scrub to 8.5 seconds, tap **T** and check the gold line to the outside right fold. Take over, press **Space** and look for a wingtip catch. Rewind and turn away. Confirm that the old path appears. Test one-tick seeking with **Shift** and the arrows.
13. Open the camera, save an image and load the original PNG. Verify its paused frame and replay from the beginning. Try an ordinary image. It should leave the current flight intact. Repeat with the [sample from the Flue](postcard.png) and check the rise of 48 m at 11.2 seconds. Exit and confirm the same adventure and daily record.

14. Start Adventure and find the Saffron run just beyond the grate. Cast to each fish on **X**. Quit on the second kite and continue. Finish without landing. Pin Jade on the chart and confirm the Saffron line stays solid. Return to the launch diamond and let the wind take you.
15. Open [Saffron](saffron.png) in Postcards. The third cast should be in progress. Press **T**. Look for a white dotted swing and a gold glide. Step to tick 923 (about 7.7 seconds) and press **Space**. Check for a golden release. Return to the title and make sure the adventure is unchanged.

16. Meet Kit on the left of the starting beach. Take the mail and ask someone about the first letter. Choose **Find Ivo**. Check that the pin travels with Ivo. Switch the scarf in the journal and check the stitches after a reload. Read the third route hint in portrait.
17. After the third delivery, open the boat. Press **Watch**, then take control again. Lead the boat through three pairs of lamps. Let it miss one pair to see the retry. Listen to the bells, mute the sound, repeat the pattern from the lights and return to the journal. Check that the island, the weather and your position were preserved.

The 2.20 browser checks included all 30 first meetings, the camera, animated joints, a wrong addressee, a final handoff, a keyboard trip through the theatre and the return to the journal. A second pass ran all six bell orders with simulated stick, range and projected pointer input in desktop, portrait and landscape views. These checks cover the game handlers. Physical touch drags still need a hardware pass.

The 2.18 and 2.19 checks ran the actual file reader on exported PNGs in the in-app browser. The browser’s automated file chooser timed out, so the file objects were supplied directly for the import test. The shared URL was opened separately with a policy blocking network fetches.

### Scope of the release checks

The in-app browser was used for visual and interactive checks. Controller input was simulated using the standard mapping. Phone-sized layouts and touch controls were checked in browser previews. Physical controller feel, real phone performance and the configuration of a particular hosting provider still require testing on that hardware or host.
