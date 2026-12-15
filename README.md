# Underpond

[Play Underpond](https://underpond.vercel.app) in a phone or desktop browser. Pip is a frog who delivers two pies to a village birthday party every year. This time, someone in the pond answers his call.

## Play

Tap a destination or drag the stick. Tap the active quest to walk to a marked object. The gold button interacts with objects, starts mining, or casts a spell. Hold it in a fight. Hop to avoid a marked area and croak to leave an echo. The echo can hold plates, distract enemies and reveal hidden ore.

On desktop use WASD or the arrow keys to walk, Space to hop, E to interact, Q to croak, B for the backpack, P for Pip's outfits and companion, F to fish and Escape to pause.

At the festival or the dock, tap the little fish to visit Firefly Cove (Заводь светлячков). Talk to Grandpa Plop, croak near the glowing reeds and bring back his float for a first fishing rod. Players with a rod or a catch record keep their fishing access. Tap the map in the fishing screen or choose Прогулки у воды in the backpack to travel. Pause to return to the festival or dock. Both outings are optional.

Cast and wait for the bobber to dip. Tap when you see “Клюёт!” and then hold and release the button to keep the marker inside the moving green band. Space works too. A copper rod makes the band wider. Take your catch to the shop or use it for soup. The album remembers your biggest catches. After your first gudgeon, try Firefly Cove for a lanternfish and Shell Beach for a seahorse. Look for a little crab on the beach to earn a pearl crown.

Tap Pip's portrait to meet Бусинка, a pink axolotl. Share a berry, repeat three musical phrases on lily pads and build her a house at the dock to reach four hearts. The music game can be played muted. At full friendship, travelling together increases the range of Pip's ore search by two tiles. The wardrobe includes six unlockable accessories.

Progress is local to the browser. Download a save from settings before moving to another device. The shipped build caches the complete game after the first successful online load. Settings include music, reduced movement, larger text, left-handed controls and extra reaction time.

## Run locally

Use Node.js 20 or newer. The game has no external runtime dependencies.

- `npm run dev` serves the source at http://localhost:4173.
- `npm test` exercises the economy, puzzle and boss routes, save validation and fishing.
- `npm run build` creates the static site in `dist` and checks the generated service worker.
- `npm run preview` serves that build. Use a separate port, such as `PORT=4174 npm run preview`, to isolate the offline cache from the development server.

Vercel builds the default branch using the settings in `vercel.json`. Keep the generated directory out of commits.

## Project guide

The Russian dialogue and item tables live in `content.js`. The progression and trading rules are in `rules.js`. Room layouts and quest hints live in `world.js`. The game simulation and Canvas renderer are separate in `game.js` and `art.js`. The fishing state machine and view are in `fishing.js`. Optional shore routes and dialogue live in `shores.js`. Companion rules and the song are in `companion.js` and `friends.js`. Browser controls, menus and persistence are in `main.js` and `save.js`.

The game uses an original set of pixel sprites and locally bundled illustrations. The [art direction notes](docs/art-direction.txt) include the prompts for the generated backgrounds. Nunito is distributed with its [font license](assets/Nunito-LICENSE.txt).
