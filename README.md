# Blood In Blood Out

A fast arcade game for the browser. You are bleeding out, always. Dash through enemies to kill them
and put blood back in. Stop killing and you die.

![Playing on desktop](shots/desktop-play.png)

- **Mouse:** move the pointer to steer, click to dash.
- **Keyboard:** WASD or arrows to move, Space to dash.
- **Touch:** drag to move, tap to dash.

A dash that hits comes straight back, so good runs never stop moving. Every five kills in a row raise
the multiplier. Every fourth wave brings a boss, and your crew drops in to help: Clot shields you,
Rhesus circles you swinging, Cap speeds you up, Old Marrow fills you and clears the room.

## Play

Open `index.html`. It is one file and needs no server.

## Build

The whole simulation is written in [Blood](https://github.com/anomalyco/blood) and compiled to
WebAssembly. JavaScript draws it and makes the sound. You need Blood 0.0.26, Clang with `wasm-ld`,
and Node.

```sh
blood test
node scripts/build.mjs
node scripts/pace.mjs build/game.wasm   # bots of different skill, and how long they survive
```

The earlier turn-based version is on `main`. A fan tribute to the 1993 film, not affiliated with its
makers or with the makers of Blood.
