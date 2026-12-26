# Nothing There

You know how cats stare at an empty corner? There's something in the corner.

A short, silly ghost game starring Shwimp. One house, three ghosts, one night, and then the family watches the pet cam.

![Shwimp staring at a ghost in an elevator that isn't there](docs/gary.jpg)

## Play

```bash
npm run dev
```

Then open http://localhost:5190. `npm run build` makes a single file you can double-click, `dist/nothing-there.html`.

| | Keyboard | Phone |
|---|---|---|
| Walk | Arrows or A D | ◀ ▶ |
| Jump | Up or W | Jump |
| Stare | Hold Space, or tap it to keep staring | Stare |
| Paw, stairs, everything else | E | Paw |

## Where things are

- `src/house.js`: the rooms, what you can stand on, and everything you can break
- `src/night.js`: Shwimp and the three ghosts
- `src/morning.js`: the pet cam replay. The night is recorded as you play it, and this plays it back without the ghosts
- `src/audio.js`: all the music and sounds, made in code
- `tools/art.py`: draws the house, ghosts and props

Shwimp is © 2026 Dylan Steele. The font is Jersey 10, under the [SIL Open Font License](vendor/licenses/jersey-10.txt).
