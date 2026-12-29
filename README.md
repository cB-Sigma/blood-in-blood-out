# Blood In Blood Out

A tactics game you play in the browser. The prison is a heart, the crew are blood cells, and the
rules are written in [Blood](https://github.com/anomalyco/blood).

![Title screen](shots/1-title.png)

You are Plasma, the pale cousin nobody trusts. **Blood in:** nobody is sworn without a kill.
**Blood out:** nobody sworn leaves alive. Five chapters, one crew, and rivals whose next move you
can always see.

![Chapter four](shots/3-game.png)

## Break the oath

The second screen hands the oath to Blood's own model checker, running in your browser. Open a
loophole such as parole or a faked death, and it finds the shortest story in which the oath breaks.
Close all four loopholes with three answers and it proves nobody gets out.

![The oath checker](shots/4-oath.png)

## Play

Open `index.html`. It is one file with the engine inside, so it needs no server.

## Build

You need Blood 0.0.26, Clang with `wasm-ld`, and Node.

```sh
blood test                 # rules, oath and forecast tests
node scripts/build.mjs     # compiles the engine and writes index.html
node scripts/bot.mjs build/game.wasm 4 10   # plays chapter 5 for ten seconds, prints win rates
```

| Path | What it holds |
| --- | --- |
| `game/game.blood` | The rules: moves, hits, transfusions, loyalty, rivals |
| `game/chapters.blood` | The five chapters |
| `game/oath.blood` | The oath as a finite model, checked with Blood's `verify` package |
| `game/api.blood` | The functions the page calls |
| `web/` | Drawing, story and input, in plain JavaScript |

A fan tribute to the 1993 film, with an original story and cast. Not affiliated with its makers, or
with the makers of Blood.
