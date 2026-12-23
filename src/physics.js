(function (global) {
  "use strict";

  const CM = (global.CM = global.CM || {});

  const GRAVITY = 540;
  const MARBLE_RADIUS = 13;

  CM.createMarble = function createMarble(x, y) {
    return {
      x,
      y,
      vx: 135,
      vy: 0,
      radius: MARBLE_RADIUS,
      angle: 0,
      status: "rolling", // "rolling" | "falling" | "completed" | "lost"
      trail: [],
    };
  };

  function getSurfaceSegments(state, canvasWidth) {
    const segments = [
      { x1: 72, y1: 290, x2: 146, y2: 290, kind: "launch", blocked: false },
    ];

    for (let i = 0; i < state.bridges.length; i++) {
      const b = state.bridges[i];
      segments.push({
        x1: b.x1,
        y1: b.y1,
        x2: b.x2,
        y2: b.y2,
        kind: "bridge",
        bridgeIndex: i,
        blocked: Boolean(b.inkBlocked),
      });
    }

    segments.push({
      x1: canvasWidth - 148,
      y1: 290,
      x2: canvasWidth - 72,
      y2: 290,
      kind: "goal",
      blocked: false,
    });

    return segments;
  }

  CM.stepPhysics = function stepPhysics(state, dt, canvasWidth, canvasHeight) {
    const segments = getSurfaceSegments(state, canvasWidth);

    for (let i = 0; i < state.marbles.length; i++) {
      const m = state.marbles[i];
      if (m.status === "completed" || m.status === "lost") continue;

      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > 10) m.trail.shift();

      // Apply gravity
      m.vy += GRAVITY * dt;
      const nextX = m.x + m.vx * dt;
      const nextY = m.y + m.vy * dt;

      // Find supporting surface at nextX
      let supported = null;
      let surfaceY = Infinity;
      let slopeAngle = 0;

      for (let s = 0; s < segments.length; s++) {
        const seg = segments[s];
        if (nextX >= seg.x1 - 2 && nextX <= seg.x2 + 2) {
          const t = Math.max(0, Math.min(1, (nextX - seg.x1) / (seg.x2 - seg.x1)));
          const sy = seg.y1 + (seg.y2 - seg.y1) * t;
          const distFromSurface = m.y + m.radius - sy;

          // Step-wall collision check if bridge is much higher than marble
          if (sy < m.y - 4 && Math.abs(nextX - seg.x1) < 14) {
            m.vx = -Math.abs(m.vx) * 0.35;
            m.status = "falling";
            continue;
          }

          // Drop-off check if bridge is too far below marble at entry
          if (sy - (m.y + m.radius) > 12 && Math.abs(nextX - seg.x1) < 14) {
            m.status = "falling";
            continue;
          }

          if (distFromSurface >= -4 && distFromSurface <= 14 && m.vy >= -30) {
            if (sy < surfaceY) {
              surfaceY = sy;
              supported = seg;
              slopeAngle = Math.atan2(seg.y2 - seg.y1, seg.x2 - seg.x1);
            }
          }
        }
      }

      if (supported && m.status !== "falling") {
        if (supported.blocked) {
          // Ink spill stops & traps the marble
          m.vx *= 0.72;
          m.vy = 0;
          m.y = surfaceY - m.radius;
          if (Math.abs(m.vx) < 14) {
            m.status = "lost";
            state.levelProgress.endReason = "A marble was trapped in an ink spill!";
          }
        } else {
          m.y = surfaceY - m.radius;
          m.vy = 0;
          // Slope acceleration + gentle forward momentum
          m.vx += Math.sin(slopeAngle) * GRAVITY * 0.9 * dt;
          m.vx = Math.max(115, Math.min(260, m.vx));
          m.x = nextX;
          m.angle += (m.vx * dt) / m.radius;

          if (supported.kind === "goal" && m.x >= supported.x1 + 26) {
            m.status = "completed";
          }
        }
      } else {
        m.status = "falling";
        m.x = nextX;
        m.y = nextY;
        m.angle += (m.vx * dt) / m.radius;

        if (m.y - m.radius > canvasHeight - 70) {
          m.status = "lost";
          state.levelProgress.endReason = "A marble fell through an unaligned gap!";
        }
      }
    }
  };
})(window);
