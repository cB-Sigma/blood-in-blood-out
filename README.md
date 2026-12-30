# Blood In Blood Out

A fast arcade game for the browser, and a love letter to the 1993 film. You are Miklo Sangre, bleeding
out from the first second. Cut through the other gangs to put blood back in. Stop, and you die.

![Players](https://img.shields.io/github/downloads/cB-Sigma/blood-in-blood-out/counter/player.txt?label=players&color=d3203a) ![Runs](https://img.shields.io/github/downloads/cB-Sigma/blood-in-blood-out/counter/play.txt?label=runs&color=d3203a)

**Play it:** <https://cb-sigma.github.io/blood-in-blood-out/>

![A police raid in the middle of a run](shots/raid.png)

- **Mouse:** move the pointer to steer, click to slash.
- **Keyboard:** WASD or arrows to move, Space to slash.
- **Touch:** drag to move, tap to slash.

You are a glass drop, and the red inside is how much blood you have left. A slash that lands comes straight back, so good runs never stop moving.

Mashing gets you killed: every slash costs a little blood, a miss costs more and breaks your streak, a long
streak feeds you better, pruno bombs burn you
too, and riot shields stop a blade head on. Go around, or wait for the swing.

## Who is in here

Miklo Sangre, Paco White Cell, Cruz Carmine, Montana Marrow, Magic Rhesus, Chuey Capillary and
Geronimo Clot. Against you: Tres Puntos, the Aryan Vanguard, Spider, Big Al, Red Ryder, and one friend
you should not trust.

You fight through East Los, San Quentin, the tier and the river wall. Every 13 to 20 seconds something
goes wrong: a lowrider, a blackout, a police raid, a gang march, a jailbreak or Día de los Muertos.

## Weapons

Rivals drop them. Walk over one and it goes to work: guns and throws aim and fire on their own while
you keep slashing. Kills from a distance only put back half the blood, so you still have to get close.

Machete, shotgun, tommy gun, padlock in a sock, pruno bombs, dumbbell, and La Chancla.

![La Chancla](shots/chancla.png)

## Play

Open `index.html`. It is one file and needs no server.

## Difficulty

`scripts/pace.mjs` plays the game with bots of different habits. Current targets: holding a direction and
mashing lasts about 95 seconds, careful play about 140, and tapping without steering about 15.

## Player count

The live page counts runs and players by downloading two small files from the `counter` release, whose
download totals GitHub keeps. Nothing about the player is sent. Deleting that release resets the count.

## Build

The simulation is written in [Blood](https://github.com/anomalyco/blood) and compiled to WebAssembly.
JavaScript draws it and makes the sound. You need Blood 0.0.26, Clang with `wasm-ld`, and Node.

```sh
blood test
node scripts/build.mjs
node scripts/pace.mjs build/game.wasm   # bots of different skill, and how long they survive
```

The earlier turn-based version is at commit `61c88cb`. This is an unofficial fan tribute. It is not affiliated
with the film's makers or with the makers of Blood.
