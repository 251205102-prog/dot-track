const TrackCPU = (() => {
  "use strict";

  const profiles = [
    { interval: 182, noise: 32, lead: 0.30, lapse: 0.38 },
    { interval: 125, noise: 22, lead: 0.48, lapse: 0.45 },
    { interval: 78, noise: 13, lead: 0.65, lapse: 0.38 },
    { interval: 42, noise: 6, lead: 0.78, lapse: 0.33 }
  ];

  function makeObserver(tier, origin, rng = Math.random) {
    const profile = profiles[tier];
    let x = origin.x;
    let y = origin.y;
    let vx = 0;
    let vy = 0;
    let lastTime = null;
    let nextTime = -Infinity;
    let sawGap = false;

    function nearest(points, targetX, targetY, uncertainty) {
      let best = 0;
      let cost = Infinity;

      for (let i = 0; i < points.length; i++) {
        const dx = points[i].x - targetX +
          (rng() - rng()) * uncertainty;
        const dy = points[i].y - targetY +
          (rng() - rng()) * uncertainty;
        const distance = dx * dx + dy * dy;

        if (distance < cost) {
          cost = distance;
          best = i;
        }
      }

      return best;
    }

    function sample(timeMs, anonymousPoints) {
      if (!anonymousPoints.length || timeMs < nextTime) return;

      const dt = lastTime === null ? 0 : timeMs - lastTime;
      const stale = dt > Math.max(240, profile.interval * 1.9);

      if (stale) sawGap = true;

      // During a visibility gap, retain a short impression of the
      // previous horizontal movement without extrapolating endlessly.
      // Vertical motion is less reliable after an unseen curved turn.
      const horizon = stale
        ? Math.min(dt, 180) * profile.lead
        : Math.min(dt, 150) * profile.lead;

      const predictionX = x + vx * horizon;
      const predictionY = y + vy * (stale ? 0 : horizon);
      const uncertainty = profile.noise * (stale ? 1.6 : 1);
      const index = nearest(
        anonymousPoints, predictionX, predictionY, uncertainty
      );
      const observation = anonymousPoints[index];

      if (dt > 0 && !stale) {
        vx = 0.28 * vx + 0.72 * (observation.x - x) / dt;
        vy = 0.28 * vy + 0.72 * (observation.y - y) / dt;
      } else {
        vx = 0;
        vy = 0;
      }

      // Retain coordinates only, never object identity or array index.
      x = observation.x;
      y = observation.y;
      lastTime = timeMs;
      nextTime = timeMs + profile.interval * (0.85 + rng() * 0.30);
    }

    function pick(anonymousPoints) {
      const index = nearest(anonymousPoints, x, y, profile.noise);

      // On uninterrupted tracks the observer may confuse adjacent
      // slots at recall. After a visible interruption, reacquisition
      // already introduces substantial uncertainty, so do not stack
      // the same full recall penalty on top of it.
      const lapse = sawGap
        ? [0.105, 0.065, 0.030, 0.055][tier]
        : profile.lapse;

      if (anonymousPoints.length > 1 && rng() < lapse) {
        if (index === 0) return 1;
        if (index === anonymousPoints.length - 1) return index - 1;
        return index + (rng() < 0.5 ? -1 : 1);
      }

      return index;
    }

    return { sample, pick };
  }

  return { makeObserver };
})();
