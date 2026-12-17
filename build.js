import { Script } from 'node:vm'
import { mkdirSync, cpSync, writeFileSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = [
  'index.html',
  'game.webmanifest',
  'style.css',
  'main.js',
  'inventory.js',
  'loadout.js',
  'hero-sheet.js',
  'gear.css',
  'hero.js',
  'hero-ui.js',
  'journal.js',
  'book.css',
  'updates.js',
  'district.js',
  'village.js',
  'icons.js',
  'audio.js',
  'art.js',
  'treasures.js',
  'captions.js',
  'passages.js',
  'game.js',
  'loot.js',
  'biomes.js',
  'edges.js',
  'navigation.js',
  'rooms.js',
  'floorplans.js',
  'cottage.js',
  'cottage-art.js',
  'home-ui.js',
  'cottage.css',
  'arenas.js',
  'residents.js',
  'layers.js',
  'abyss.js',
  'minimap.js',
  'tokyo.js',
  'trials.js',
  'after.js',
  'shores.js',
  'trails.js',
  'walkmaps.js',
  'ramble.js',
  'evening-art.js',
  'telescope.js',
  'grove.js',
  'glimmers.js',
  'wind.js',
  'chimes.js',
  'chime-ui.js',
  'journey.css',
  'wind-art.js',
  'sketches.js',
  'album.js',
  'scenery.js',
  'hikes.js',
  'companion.js',
  'pets.js',
  'paws.js',
  'friends.js',
  'fishing.js',
  'guild.js',
  'water.js',
  'rules.js',
  'save.js',
  'content.js',
  'world.js',
  ...readdirSync('assets')
    .sort()
    .map((x) => 'assets/' + x),
]
const hash = createHash('sha256').update(readFileSync('sw.js'))
mkdirSync('dist/assets', { recursive: true })
for (const file of files) {
  hash.update(readFileSync(file))
  cpSync(file, 'dist/' + file)
}
const version = hash.digest('hex').slice(0, 14)
writeFileSync('dist/updates.js', readFileSync('updates.js', 'utf8').replace('development', version))
writeFileSync(
  'dist/sw.js',
  readFileSync('sw.js', 'utf8')
    .replace('development', version)
    .replace('/*assets*/', JSON.stringify(files.filter((name) => !name.endsWith('.txt'))).slice(1, -1)),
)

// Check the generated worker after inserting the file list.
new Script(readFileSync('dist/sw.js', 'utf8'))
