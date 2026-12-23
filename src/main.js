(function (global) {
  "use strict";

  const CM = (global.CM = global.CM || {});

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const state = CM.createInitialState();

  CM.state = state;
  CM.canvas = canvas;
  CM.ctx = ctx;

  let lastTime = performance.now();

  function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    state.effects.time += dt;
    CM.render(ctx, canvas, state);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})(window);
