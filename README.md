# Sharkovsky Escape Room

A puzzle game for the Math 360 (Dynamical Systems) final project. Players hop between intervals of a
piecewise linear map to build loops that prove which periods the map must have.

## Run it

```bash
npm install
npm run dev      # local dev server
npm test         # math + level tests (Vitest)
npm run build    # static site in dist/
```

Deploy to Vercel as a static site: it auto-detects Vite (build `npm run build`, output `dist`).
`.npmrc` sets `legacy-peer-deps=true` to work around an npm 10 install crash with Vitest's optional peers.

## Files

```
src/
  math/sharkovsky.js        buildMap, coverings, isValidLoop (+ helpers), pure functions
  math/sharkovsky.test.js   known results for the 3-cycle and the 5-cycle
  data/levels.js            the tests, edit here to add or change levels
  data/levels.test.js       checks every level is well formed and solvable (or impossible)
  components/               App screens: Cover, Intro, TestMenu, TestScreen, EscapeScreen, Badge
  format.js                 display helpers (I₂, loop chains, fractions)
  progress.js               completed tests in localStorage
```

## Adding a level

Add an object to the `levels` array in `src/data/levels.js`, **before** the Final Test (the last
level is always the one that opens the escape screen):

```js
{
  id: 'test-6',             // unique, used for saved progress
  title: 'Test 6',
  cycle: [0, 2, 1, 3],      // visiting order of 0 … n−1
  start: 0,                 // interval to start from, or null for any
  target: 2,                // loop length to build
  impossible: false,        // true: no valid loop exists, player wins with "No such loop exists"
  story: 'One or two sentences of flavor text.',
},
```

Then run `npm test`: it fails if the cycle is malformed, if a normal level has no valid loop, or if
an "impossible" level actually has one.
