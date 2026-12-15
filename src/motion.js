const TrackMotion = (() => {
  "use strict";

  const settings = [
    { count: 3, steps: 6, duration: 860 },
    { count: 4, steps: 9, duration: 720 },
    { count: 4, steps: 12, duration: 575 },
    { count: 5, steps: 15, duration: 430 }
  ];

  function choose(items, rng) {
    return items[Math.floor(rng() * items.length)];
  }

  function smooth(t) {
    return t * t * (3 - 2 * t);
  }

  function schedule(tier, rng = Math.random) {
    const { count, steps, duration } = settings[tier];
    const highlight = Math.floor(rng() * count);
    const edges = Array.from({ length: count - 1 }, (_, i) => i);
    const rounds = [];
    let previous = [];
    let justRepeated = false;
    let wasTriple = false;

    for (let turn = 0; turn < steps; turn++) {
      const ms = Math.round(duration * (0.94 + 0.12 * rng()));

      // Avoid consecutive three-piece rotations. Each rotation moves
      // all three pieces, so the marked piece must be inside its span
      // if this happens to be the opening action.
      if (tier >= 2 && !wasTriple &&
          rng() < (tier === 2 ? 0.20 : 0.28)) {
        const starts = edges.filter(i =>
          i + 2 < count &&
          (turn !== 0 || (i <= highlight && highlight <= i + 2))
        );

        const start = choose(starts, rng);
        rounds.push({
          ms,
          triple: {
            start,
            direction: rng() < 0.5 ? -1 : 1,
            side: rng() < 0.5 ? -1 : 1
          },
          moves: []
        });

        previous = [start, start + 1];
        justRepeated = false;
        wasTriple = true;
        continue;
      }

      let candidates = edges;

      if (turn === 0) {
        candidates = edges.filter(edge =>
          edge === highlight || edge + 1 === highlight
        );
      } else {
        const fresh = edges.filter(edge => !previous.includes(edge));
        const old = edges.filter(edge => previous.includes(edge));

        // With three pieces there are only two adjacent edges.
        // Occasionally repeating one prevents forced alternation,
        // but two consecutive repeat decisions are disallowed.
        const repeatChance = [0.28, 0.20, 0.16, 0.14][tier];
        const allowRepeat = !wasTriple && !justRepeated &&
          old.length > 0 && rng() < repeatChance;

        if (allowRepeat) {
          candidates = old;
        } else if (fresh.length) {
          candidates = fresh;
        }
      }

      const main = choose(candidates, rng);
      const moves = [{
        edge: main,
        side: rng() < 0.5 ? -1 : 1,
        feint: false
      }];

      // A decoy may reuse an earlier edge: unlike a real exchange it
      // never undoes a slot permutation. Only overlap is forbidden.
      const disjoint = edges.filter(edge => Math.abs(edge - main) >= 2);

      if (tier > 0 && disjoint.length &&
          rng() < [0, 0.32, 0.56, 0.78][tier]) {
        const fresh = disjoint.filter(edge => !previous.includes(edge));
        const feint = tier >= 2 && (rng() < 0.42 || !fresh.length);

        if (feint || fresh.length) {
          moves.push({
            edge: choose(feint ? disjoint : fresh, rng),
            side: rng() < 0.5 ? -1 : 1,
            feint
          });
        }
      }

      justRepeated = !wasTriple && previous.includes(main);
      previous = moves.filter(move => !move.feint).map(move => move.edge);
      wasTriple = false;
      rounds.push({ ms, moves });
    }

    return { highlight, rounds };
  }

  function prepare(slots, action) {
    const start = slots.map(({ x, y }) => ({ x, y }));

    return function position(chips, phase) {
      for (let i = 0; i < start.length; i++) {
        chips[i].x = start[i].x;
        chips[i].y = start[i].y;
      }

      if (phase <= 0) return;

      if (action.triple) {
        const { start: first, direction, side } = action.triple;
        const t = smooth(Math.min(phase, 1));

        // The long-distance piece travels above the two short-distance
        // pieces, or below them in the mirrored variation.
        // Vertical separation reaches 164 px before their horizontal
        // separation can fall below 114 px on the prescribed board.
        const ramp = Math.min(1, t / 0.13, (1 - t) / 0.13);
        const lift = 82 * side * smooth(ramp);

        for (let local = 0; local < 3; local++) {
          const from = first + local;
          const to = first + (local + direction + 3) % 3;
          const longRoute = Math.abs(to - from) === 2;
          const a = start[from];
          const b = start[to];

          if (phase >= 1) {
            chips[from].x = b.x;
            chips[from].y = b.y;
          } else {
            chips[from].x = a.x + (b.x - a.x) * t;
            chips[from].y = a.y + (b.y - a.y) * t +
              (longRoute ? lift : -lift);
          }
        }
        return;
      }

      for (const move of action.moves) {
        const i = move.edge;
        const a = start[i];
        const b = start[i + 1];

        if (phase >= 1) {
          if (!move.feint) {
            chips[i].x = b.x;
            chips[i].y = b.y;
            chips[i + 1].x = a.x;
            chips[i + 1].y = a.y;
          }
          continue;
        }

        // Opposite halves of an ellipse separate the pair vertically
        // as their horizontal positions converge. Feints retreat
        // shortly before the midpoint, returning to their own slots.
        const progress = move.feint
          ? 0.42 * Math.sin(Math.PI * phase) ** 2
          : smooth(phase);
        const angle = Math.PI * progress;
        const blend = (1 - Math.cos(angle)) / 2;
        const lift = 82 * move.side * Math.sin(angle);

        chips[i].x = a.x + (b.x - a.x) * blend;
        chips[i].y = a.y + (b.y - a.y) * blend + lift;
        chips[i + 1].x = b.x + (a.x - b.x) * blend;
        chips[i + 1].y = b.y + (a.y - b.y) * blend - lift;
      }
    };
  }

  return { schedule, prepare };
})();
