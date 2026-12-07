# Isla and the Sprinkleton Scribbles

The sixth Isla game is an original, silly candy-world adventure. It's a 3D spelling game on the same engine as the earlier books (Three.js r128). It's a static site with no build step, so open `index.html` through any web server.

```bash
python3 -m http.server 7872
```

## Story
One Saturday morning, Isla's closet starts rattling. Out pops Mischa Moonbat, a tiny purple bat in enormous sneakers who insists she is *fearsome*. She dropped her notebook of grudges in the Wishing Fountain, and every grudge in it came alive as a Scribbler, a grumpy gray doodle that drains the color out of her candy home, Sprinkleton. Mischa builds a portal from a hula hoop and a toaster. Isla tumbles through a rainbow tunnel of donuts and sprinkles and floats down into Sprinkleton under an umbrella.

There she:
- crosses the Sprinkle River
- paints the gray town and bakes the tallest cake in history
- races clouds with Puff the mint cloud puppy
- plays the Sprinkleton Cup
- wakes Snooze the marshmallow
- rides a hot cocoa balloon to meet the rhyming star twins, Twinkle and Glimmer

At Grudge Castle she disguises Mischa, sneaks past the guards and turns the Scribbler swarm into butterflies. Then she calms the Grand Grudge with kind words. The Grudge turns out to be the very first page Mischa ever wrote, when she was little: "Nobody ever wants to be my friend." The color comes back. The Rainbow Jubilee ends in fireworks, and Isla lands back on her own bed just as Dad calls up that the emergency pancakes are ready.

## Chapters
| # | Chapter | Challenges |
|---|---------|-----------|
| 1 | Home Sweet Home | Something in the Closet · Mischa's Mess · The Portal Machine |
| 2 | The Sprinkle River | The Stepping Stones (one word per stone) · The Wobbly Bridge · Ferdinand's Ferry |
| 3 | Sprinkleton | Paint the Town · The Tallest Cake · Scribbler Scramble |
| 4 | The Cloud Kennel | The Cloud Race · The Rainbow Bridge · Cloud Sculptures |
| 5 | The Sprinkleton Cup | Penalty Kicks · Mini Golf Around the World · The Tug of War |
| 6 | Slumber Hill | Wake Up, Snooze! · The Cocoa Balloon · The Balloon Ride |
| 7 | The Starlight Twins | Connect the Constellations · The Star Choir |
| 8 | Grudge Castle | The Disguise · Sneaking Past the Guards · The Scribbler Swarm · The Grand Grudge |
| Finale | The Rainbow Jubilee | Mischa's Last Page · The Fireworks Finale |

Side quests: Ferdinand's Fishing Floats, The Mayor's Sprinkle Jars, Tulip's Runaway Kites, Coach Clover's Lost Balls and Snooze's Lost Slippers.

## Words
`tools/plan.py` gives every Two Bee and Three Bee word exactly one place in the game, plus some One Bee words. A word's place is either a challenge (12 words) or a story beat (one word spelled inside a scene). The script writes `js/plan.js` and reports any word that is missing or used twice. Bee words in the story text are bold and slightly larger.

## Cast
- Mischa Moonbat
- Biscuit the baker cat
- Puff the mint cloud puppy
- Ferdinand the frog ferryman
- Snooze the marshmallow
- Twinkle and Glimmer, the rhyming star sprites
- The Scribblers and the Grand Grudge

All the characters are original.

## Cutscenes (`js/scenes.js`)
- intro
- portal: the switch, the spinning hoop, a tunnel of rainbow rings, donuts and sprinkles, the fall and the umbrella drift
- scribbles
- skyward
- cupday
- sunset
- nightfall
- castle
- grudge
- calm
- homecoming

The captions are in `js/story.js`.

## Worlds
| File | World |
|------|-------|
| `js/w_home.js` | home |
| `js/w_meadow.js` | river meadow |
| `js/w_town.js` | Sprinkleton and the Jubilee |
| `js/w_sky.js` | cloud kennel |
| `js/w_park.js` | park |
| `js/w_slumber.js` | Slumber Hill by day and the observatory at night |
| `js/w_castle.js` | Grudge Castle, which blooms back into color |

`js/sweet.js` holds the shared candy props.

## Testing
Add `?test` to the URL to load the helpers in `js/dev-test.js`:
- `__run(world, stage, steps)` plays a challenge automatically.
- `__peek(world, stage)` shows a challenge finished.
- `__cine(name)` with `__cadv(seconds)` plays a cutscene.

World numbers: 0 home, 1 meadow, 2 town, 3 sky, 4 park, 5 slumber, 6 stars, 7 castle, 8 jubilee. Progress is saved in localStorage under `isla10-`. Bump the `?v=` on a script tag whenever that file changes.
