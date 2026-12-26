# One Match

**A short experiment in Deckle · The Last Light**

Run `npm run test:match` in this checkout with Node.js 20 or newer. The [replay test](test/one-match.mjs) needs no network connection or third-party packages. It records a set of control inputs and replays them from a fresh beach with the same forecast. The table below shows the results recorded for the short film.

## What to look for

There is no launch pad in the north ravine. The courier throws a burning match onto a patch of loose paper. A few seconds later the same flight controls that barely lift a glider from the ground carry it above the cliffs.

Both runs begin on Flyleaf Beach under the December 25 forecast. A navigation test records the controls once. The comparison plays those controls twice, withholding the strike and throw in one run. The camera follows the courier. All movement, heat and wind come from the game.

| From the jump to the first landing | No match | One match |
| --- | ---: | ---: |
| Height gained | 1.50 m | 85.55 m |
| Time in the air | 0.94 s | 15.38 s |
| Peak upward airflow from fire at the letter | 0.00 m/s | 12.45 m/s |

The takeoff height was 13.4064 m in both runs. The table uses unrounded heights to calculate each difference. This measures one route in one forecast. Steering, timing, rain or another day’s wind can change the outcome.

## Inside the game

1. **Throw.** The match is a loose object with drag and a burn time. The dotted aim guide projects a flight without steering the throw. See [match projection](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/51_match.js) and [loose objects](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/40_things.js).
2. **Spread.** The island has a 150 × 150 grid. Every tenth of a second, burning paper passes heat to its neighbours. Rain soaks exposed cells. Moisture, fuel, wind, slope and terrain shelter all affect ignition. Nearby flames contribute to the height of a plume. The narrow ravine helps hold it together. See [weather](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/20_weather.js) and [fire and airflow](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/30_sim.js).
3. **Fly.** At 120 physics steps per second, the letter samples air at the courier. Hills redirect the wind. Hot air lifts the wing and charges its edges. Holding Shift spends that charge to cross the gap. See [the glider](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/50_player.js) and [simulation clocks](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/55_step.js).
4. **Remember.** Positions from the journey become ink on the wing, a postcard and a moving route across the 3D island. The route skips gaps caused by a rescue. See [the map](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/75_map.js) and [the route film](https://github.com/ZelinZhu-Richard/optra-001/blob/v1.0.0/src/69_route_film.js).

## How the film was made

The shots use Deckle’s WebGL renderer, a recorded control sequence, directed cameras, slow motion and time cuts. The two jumps are shown together, followed by a replay of the rising air. The colour overlay on the ground samples the heat grid. Each gold thread follows the local air velocity around the wing, using a midpoint integration step. The spark close-up previews the next build’s animated matchstick. The grid, air threads, labels and split screen are explanatory additions to this film. Version 1 has the underlying flight, fire and wind simulation. The audio uses Deckle’s synthesized instruments and effects.

The test recorded 31,495 steps including the last few ticks after ignition. The summit lamp lit at 262.408 seconds. In one browser run the greatest position difference from the reference at 524 half-second samples was under half a millimetre. Exact rounding can vary across machines.

## Try the current version

While playing, press **T**, use **LT** or tap the compass. In [wind sight](src/81_wind_sight.js), the wing and the visible ribbons sample the same function. A fixed lattice follows the player and adds samples around narrow chimneys and active fires. Each [streamline](src/32_streamlines.js) follows the local velocity field at one instant. Changes in the forecast, your steering and the inertia of the wing will alter your flight.

A [single reusable mesh](src/63_weather_glass.js) draws the ribbons. Each vertex carries a tangent, a time along the curve and the local mix of heat and lift. The vertex shader keeps thin ribbons legible across the screen. The fragment shader moves the highlights in flow time. Slower devices use a smaller radius and fewer samples. Reduced motion holds the highlights still.

Each edition can be played from its own `index.html`. The source links above the film notes refer to Version 1. The test in this branch uses the current simulation, including [raised matchbook surfaces](src/61_matchbooks.js) shared with the browser. A new route or changes to physics may change the measurements.
