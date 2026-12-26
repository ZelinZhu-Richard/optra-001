# Deckle · The Last Light

An island folded from a single sheet of paper. A courier with a box of matches. One lamp to light, high above the weather.

Climb the cliffs, take the footpath or set the grass on fire and ride the rising air. Your glider is a letter. It inks your route as you fly. Take it back to the sea after lighting the summit and it folds into a skiff.

## Play
Open [index.html](index.html) locally in a browser with WebGL, or serve it on any static host. The game, typefaces, graphics and audio run offline in one file. Nothing needs installing to play.

**Deploy** by serving the root of `main` as a static site. For a minimal upload copy just `index.html`. There is no server code, dependency install, API key or build step required to host the checked-in game. For a build from source use `node build.mjs` with `dist` as the publish directory.

## Your first crossing
Choose **Start adventure** on the shore. Find the sheltered grate, strike a match and open the letter above the fire. If you would like a guide, open the map and follow the swallow. The summit can be reached before or after finding the six lost letters.

| Key | Action |
| --- | --- |
| W A S D | Walk, steer in flight or push against a wall to climb |
| Mouse, drag or arrows | Turn the camera |
| Space | Jump, then unfold or close the glider |
| Shift | Sprint, dive or use heat stored in the gold wingtips |
| E | Carry, put down, deliver, challenge or visit |
| F | Strike a match, light a grate or throw |
| Q | Let go when climbing, or roll to put a fire out |
| M or P | Map and journal, settings, trials and duels |
| V | Pause for a photo |
| R or J | Earn Tailwind for flight or Quillcut for the trail |
| E at sea | Fold a skiff once you have lit the summit |
| W A D, S and Space at sea | Sail and turn, brake, leap |

Touch controls, a reduced motion setting and adjustable rendering quality are available.

## The Tide Post
The lamp opens the ocean. The island map has a sea chart on its reverse. Choose a station, sail to it, then climb to the instrument to unlock return flights and a new story.

* At South Bell, race through twelve pairs of lanterns. Leap from a crest in the open sea for a burst of speed once you earn the pennant.
* At Glasswake, turn mirrors on the Sun Loom to thread three paths to the moon. You can click the plates or walk to them. Afterward press **F** while gliding low over water for a Mirror Skip.
* At the Rookery, jump from drum to drum to play the wind organ. Release the controls to brake and press **Space** to tuck and drop. The rook teaches you Upstroke. **E** while gliding gains altitude once per landing.

Each story has three optional seals. You can return to improve your marks.

## Keep the map
Adventure progress is local to this browser and site. Use the save controls to download a journey before changing devices or hosts, then load that file in the new game. The daily ascent uses a separate forecast and records. Opening a local file may limit persistent storage in some browsers.

## Build and test
Node.js 20 or later is sufficient. The JavaScript modules in `src` are joined in numeric order. The renderer and font files in `vendor` are embedded with their notices.

```sh
node build.mjs
npm start
npm test
npm run test:weather
```

The local server serves `dist/index.html` on port 8788 by default. When contributing, copy the rebuilt `dist/index.html` to the repository root so a static deployment includes your changes. Tests drive the same 120 Hz simulation as the game. They also check the self-contained page, saved journeys, combat, flight and several independent routes up the mountain.

## Credits
Developed with Codex from the supplied [Deckle project](https://claude.ai/artifact/MaB2Y6zfeVYRTAcFHHLSRZ). The extended adventure, story, artwork and sound are built in code. Three.js r160 is distributed under its [MIT license](vendor/three-0.160.0/LICENSE). DM Sans, Cormorant Garamond and Fraunces carry the SIL Open Font License in their respective folders under `vendor`.

