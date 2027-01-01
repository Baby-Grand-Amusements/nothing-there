<p align="center">
  <img src="docs/images/cover.jpg" alt="Nothing There. Shwimp, a brown tabby, stares wide-eyed at a small orange ghost in an elevator, in a dark house cut open from the side" width="800">
</p>

<h1 align="center">Nothing There</h1>

<p align="center">You know how cats stare at an empty corner?<br>There's something in the corner.</p>

<p align="center"><a href="https://baby-grand-amusements.github.io/nothing-there/"><b>Play it in your browser</b></a></p>

A short, silly ghost game starring Shwimp. One house, three ghosts, one night. In the morning the family watches the pet cam, which recorded everything you did and none of the ghosts. It runs in any modern browser, on desktop or phone.

| | |
| --- | --- |
| ![Shwimp staring at Gary, a ghost in a bellhop hat, who says somebody shouted hold the elevator, so he is holding it](docs/images/gary.jpg) | ![Doris, a ghost with glasses, peeking out of a mug on a kitchen counter](docs/images/doris.jpg) |
| **Stare.** Some things are only there while you look. | **Knock things off counters.** It's for a good cause this time. |
| ![Shwimp sitting beside an enormous green sneeze that is about to go off](docs/images/sneeze.jpg) | ![Green night-vision footage of Shwimp floating up a wall, while Dad asks: is she going up?](docs/images/petcam.jpg) |
| **Get the zoomies.** You'll need them. | **Check the pet cam.** The camera does that. |

This is the first night of what might become a whole street.

## Play

**[Play online](https://baby-grand-amusements.github.io/nothing-there/)**, nothing to install. There is no saving yet, so play the night in one go.

To run it yourself, you need [Node.js](https://nodejs.org) 20.11 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5190.

To get the whole game as one HTML file you can double-click or send to a friend, run `npm run build` and open `dist/nothing-there.html`.

## Controls

| | Keyboard | Phone |
| --- | --- | --- |
| Walk | Left and right arrows, or `A` `D` | ◀ ▶ |
| Jump | Up arrow or `W` | Jump |
| Stare | Hold `Space`, or tap it to keep staring | Stare |
| Paw, stairs and everything else | `E` | Paw |

## How it is made

Plain JavaScript modules drawing on a canvas, with no game engine, no framework and no build step while developing. The music and sounds are made in code. Python draws the house, the ghosts and everything you can break.

| Where | What |
| --- | --- |
| `src/house.js` | The rooms, what you can stand on, and what you can knock over |
| `src/night.js` | Shwimp, the three ghosts and what they say |
| `src/morning.js` | The pet cam. The night is recorded as you play, then shown again without the ghosts. |
| `src/core.js` | Drawing, input, touch buttons and speech |
| `src/audio.js` | The synth, songs and sound effects |
| `tools/` | The art script and the bundler |
| `art/` | Shwimp's sprites |

### Changing the art

Edit `tools/art.py` or the sprites in `art/`, then redraw. This needs Python 3 and [Pillow](https://python-pillow.org) (`python3 -m pip install pillow`).

```bash
npm run art
```

## Credits

- Shwimp comes from [shwimp.dev](https://shwimp.dev), and also stars in [Shwimp Valley](https://github.com/dills122/shwimp-valley).
- The [Jersey 10](https://fonts.google.com/specimen/Jersey+10) font is used under the [SIL Open Font License](vendor/licenses/jersey-10.txt).
- All the music is original.

## License

The code is [MIT](LICENSE). The art and the character are not: see the [art license](ART_LICENSE.md). The font keeps its own license, listed above.
