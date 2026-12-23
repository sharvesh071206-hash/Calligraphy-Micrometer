(function (global) {
  "use strict";

  const CM = (global.CM = global.CM || {});

  function drawMarbleSprite(ctx, x, y, radius, angle) {
    ctx.save();
    ctx.translate(x, y);

    // Drop shadow
    ctx.beginPath();
    ctx.ellipse(2, radius * 0.85, radius * 0.9, radius * 0.32, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(28, 26, 23, 0.24)";
    ctx.fill();

    // Base jade/ink sphere
    const grad = ctx.createRadialGradient(-radius * 0.32, -radius * 0.35, radius * 0.15, 0, 0, radius);
    grad.addColorStop(0, "#d7ece0");
    grad.addColorStop(0.35, "#4c7a5d");
    grad.addColorStop(0.82, "#243c2e");
    grad.addColorStop(1, "#14221a");
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Rotating calligraphy swirl inside marble
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, radius - 1, 0, Math.PI * 2);
    ctx.clip();
    ctx.rotate(angle);
    ctx.strokeStyle = "rgba(250, 244, 232, 0.38)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.58, 0.2, Math.PI * 1.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.3, Math.PI, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();

    // Specular highlight
    ctx.beginPath();
    ctx.ellipse(-radius * 0.34, -radius * 0.36, radius * 0.26, radius * 0.15, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.fill();

    ctx.restore();
  }

  function renderTitleScene(ctx, canvas, state) {
    const w = canvas.width;
    const h = canvas.height;
    const t = state.effects.time;

    // Warm parchment background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#f8f1e2");
    bg.addColorStop(0.5, "#f3e8d2");
    bg.addColorStop(1, "#eadbc0");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle desk border
    ctx.strokeStyle = "rgba(198, 156, 70, 0.32)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Scroll illustration in upper/background area
    const sx = 120;
    const sy = 54;
    const sw = w - 240;
    const sh = 190;

    // Scroll shadow
    ctx.fillStyle = "rgba(28, 26, 23, 0.12)";
    ctx.fillRect(sx + 6, sy + 8, sw, sh);

    // Scroll paper
    const scrollGrad = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    scrollGrad.addColorStop(0, "#fcf7ec");
    scrollGrad.addColorStop(0.5, "#f6ebd6");
    scrollGrad.addColorStop(1, "#efe0c4");
    ctx.fillStyle = scrollGrad;
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = "#c69c46";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx, sy, sw, sh);

    // Left and right wooden scroll rollers
    [sx - 14, sx + sw - 2].forEach((rx) => {
      const rollerGrad = ctx.createLinearGradient(rx, sy - 10, rx + 16, sy - 10);
      rollerGrad.addColorStop(0, "#4e3927");
      rollerGrad.addColorStop(0.5, "#7d5c3e");
      rollerGrad.addColorStop(1, "#3b2a1c");
      ctx.fillStyle = rollerGrad;
      ctx.fillRect(rx, sy - 10, 16, sh + 20);
      ctx.fillStyle = "#c69c46";
      ctx.fillRect(rx + 2, sy - 14, 12, 6);
      ctx.fillRect(rx + 2, sy + sh + 8, 12, 6);
    });

    // Moving calligraphy ink stroke across the scroll
    const progress = (t * 0.24) % 1;
    const startX = sx + 60;
    const endX = sx + sw - 60;
    const span = endX - startX;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Faint guide line
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const px = startX + u * span;
      const py = sy + sh * 0.54 + Math.sin(u * Math.PI * 2.2) * 26;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = "rgba(28, 26, 23, 0.1)";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Active sweeping ink stroke
    const steps = 60;
    const headU = Math.min(1, progress * 1.15);
    const tailU = Math.max(0, headU - 0.55);
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = tailU + (headU - tailU) * (i / steps);
      const px = startX + u * span;
      const py = sy + sh * 0.54 + Math.sin(u * Math.PI * 2.2) * 26;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = "#1c1a17";
    ctx.lineWidth = 7;
    ctx.stroke();

    // Marble riding along the stroke
    const mx = startX + headU * span;
    const my = sy + sh * 0.54 + Math.sin(headU * Math.PI * 2.2) * 26 - 12;
    drawMarbleSprite(ctx, mx, my, 13, headU * Math.PI * 6);
    ctx.restore();
  }

  CM.drawMarbleSprite = drawMarbleSprite;

  CM.render = function render(ctx, canvas, state) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (state.screen === "title") {
      renderTitleScene(ctx, canvas, state);
      return;
    }

    // Gameplay placeholder until Phase 4-5
    ctx.fillStyle = "#f4ebd9";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#1c1a17";
    ctx.font = "600 24px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`Level ${state.currentLevelId} — Ready`, canvas.width / 2, canvas.height / 2);
  };
})(window);
