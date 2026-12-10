// The tests, in play order. Edit freely: no component code needs to change.
//
//   id          unique string (used to save progress)
//   title       shown on the menu badge and the test screen
//   cycle       visiting order of the points 0 … n−1, e.g. [0, 2, 3, 1, 4]
//   start       interval index the loop must start at, or null for "any interval"
//   target      required loop length
//   impossible  true when no valid loop exists: the player wins with "No such loop exists"
//   story       one or two sentences of flavor text
//
// Each test unlocks once every test above it is done.
// The LAST level is the Final Test: beating it opens the escape screen.

// Seconds on each room's clock. Running out locks the room until the player tries again.
export const ROOM_SECONDS = 60;

export const levels = [
  {
    id: 'test-1',
    title: 'Test 1',
    cycle: [0, 1, 2],
    start: null,
    target: 1,
    impossible: false,
    story: 'Find a loop of length 1.',
  },
  {
    id: 'test-2',
    title: 'Test 2',
    cycle: [0, 1, 2],
    start: 0,
    target: 2,
    impossible: false,
    story: 'The second lock wants a round trip: leave I₀ and find your way back in two hops.',
  },
  {
    id: 'test-3',
    title: 'Test 3',
    cycle: [0, 1, 2],
    start: 0,
    target: 4,
    impossible: false,
    story: 'Same three points, longer trip. Watch out for loops that only land on the points you started with.',
  },
  {
    id: 'test-4',
    title: 'Test 4',
    cycle: [0, 2, 3, 1, 4],
    start: 0,
    target: 4,
    impossible: false,
    story: 'A new room with five points. The arrows are different here, so read the clues carefully.',
  },
  {
    id: 'test-5',
    title: 'Test 5',
    cycle: [0, 2, 3, 1, 4],
    start: null,
    target: 3,
    impossible: true,
    story: 'Does a 5-cycle force a 3-cycle? Find a loop of length 3, or prove there is none.',
  },
  {
    id: 'final',
    title: 'Final Test',
    cycle: [0, 1, 2],
    start: 0,
    target: 7,
    impossible: false,
    story: 'The last door. Back to the 3-cycle: build a loop of length 7 and walk out.',
  },
];
