(function (global) {
  "use strict";

  const CM = (global.CM = global.CM || {});

  CM.render = function render(ctx, canvas, state) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Base parchment placeholder for Phase 1
    ctx.fillStyle = "#f4ebd9";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#1c1a17";
    ctx.font = "600 28px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Calligraphy Micrometer", canvas.width / 2, canvas.height / 2 - 12);

    ctx.font = "15px 'Segoe UI', sans-serif";
    ctx.fillStyle = "#5c5245";
    ctx.fillText(
      `Screen: ${state.screen} | Level ${state.currentLevelId}`,
      canvas.width / 2,
      canvas.height / 2 + 20
    );
  };
})(window);
