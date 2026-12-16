# Twin Lanterns

![Competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)
![Rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/rank.svg)
![Repository rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kupa208/spot-difference-entry/rank.svg)
![Repository reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kupa208/spot-difference-entry/reward.svg)

An entry for [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) on make.fun.

Five night-market pictures, each painted twice. One of them is lying.

Twin Lanterns is an original, offline spot-the-difference campaign drawn
entirely in code. Wander from Lantern Lane to a river tea house, a rainy book
stall, a rooftop garden at dawn and the festival harbor. Each scene hides 9
to 12 fair differences in silk lanterns, signs, cats, boats, books, flowers
and fireworks.

## Play

```sh
node serve.ts
```

Then open `http://localhost:8080`.

- Click either picture where the two scenes disagree.
- Correct finds light gold rings on both pictures and build a combo.
- Wrong guesses cost five seconds.
- Press `H` to send a firefly hint, `Z` for the brass magnifier, `P` to pause
  and `R` to restart.
- Keyboard play uses arrow keys, `Q` and `E` to choose a picture, and Enter
  to mark a difference.
- Finish a picture for stars, a time bonus and the next scene. Progress stays
  on the local computer.

## Structure

- `game/src/scenes.js` holds the five paintings and their difference lists.
- `game/src/art.js` is the procedural painting kit: lanterns, shophouses,
  boats, cats, stalls, plants and weather.
- `game/src/main.js` owns campaign state, scoring, input, hints, the
  magnifier and the storybook frame.
- `game/src/audio.js` synthesizes the chimes with WebAudio.
- `main.ts` copies the game and screenshots into the grader output and writes
  the make.fun dossier.

No image, font, library or network request is loaded by the game. MIT licensed.
