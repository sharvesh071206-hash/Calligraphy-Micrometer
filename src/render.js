(function (global) {
  "use strict";

  const CM = (global.CM = global.CM || {});

  let studioCacheCanvas = null;

  function buildStudioBackdrop(w, h) {
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const g = off.getContext("2d");

    // 1. Desk & Scroll Paper Base
    const deskGrad = g.createLinearGradient(0, 0, 0, h);
    deskGrad.addColorStop(0, "#3b2f24");
    deskGrad.addColorStop(1, "#292018");
    g.fillStyle = deskGrad;
    g.fillRect(0, 0, w, h);

    const sx = 28;
    const sy = 22;
    const sw = w - 56;
    const sh = h - 44;

    // Scroll shadow
    g.fillStyle = "rgba(0, 0, 0, 0.28)";
    g.fillRect(sx + 5, sy + 7, sw, sh);

    // Warm scroll parchment gradient
    const paperGrad = g.createRadialGradient(w * 0.5, h * 0.45, 80, w * 0.5, h * 0.5, w * 0.65);
    paperGrad.addColorStop(0, "#faf3e4");
    paperGrad.addColorStop(0.65, "#f3e7d0");
    paperGrad.addColorStop(1, "#e6d4b3");
    g.fillStyle = paperGrad;
    g.fillRect(sx, sy, sw, sh);

    // 2. Natural paper fiber texture (subtle, deterministic pseudo-random)
    g.save();
    let seed = 4219;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    for (let i = 0; i < 900; i++) {
      const fx = sx + rand() * sw;
      const fy = sy + rand() * sh;
      const len = 4 + rand() * 14;
      const ang = rand() * Math.PI * 2;
      g.strokeStyle = rand() > 0.5 ? "rgba(130, 105, 72, 0.055)" : "rgba(255, 252, 244, 0.14)";
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(fx, fy);
      g.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
      g.stroke();
    }
    g.restore();

    // Inner gold border & scroll rollers
    g.strokeStyle = "rgba(198, 156, 70, 0.45)";
    g.lineWidth = 1.5;
    g.strokeRect(sx + 10, sy + 10, sw - 20, sh - 20);

    [sx - 10, sx + sw - 4].forEach((rx) => {
      const rGrad = g.createLinearGradient(rx, 0, rx + 14, 0);
      rGrad.addColorStop(0, "#4a3523");
      rGrad.addColorStop(0.5, "#78573a");
      rGrad.addColorStop(1, "#352518");
      g.fillStyle = rGrad;
      g.fillRect(rx, sy - 8, 14, sh + 16);
      g.fillStyle = "#c69c46";
      g.fillRect(rx + 2, sy - 11, 10, 5);
      g.fillRect(rx + 2, sy + sh + 6, 10, 5);
    });

    // 3. Subtle botanical sketches (bamboo top-left, plum branch bottom-right)
    g.save();
    g.globalAlpha = 0.14;
    g.strokeStyle = "#3b5e47";
    g.fillStyle = "#3b5e47";
    g.lineWidth = 2.4;
    // Bamboo stalks
    [76, 104].forEach((bx, idx) => {
      g.beginPath();
      g.moveTo(bx, sy + 20);
      g.quadraticCurveTo(bx + (idx ? 12 : -8), sy + 110, bx + 4, sy + 195);
      g.stroke();
      // Bamboo leaves
      for (let k = 0; k < 4; k++) {
        const ly = sy + 48 + k * 34;
        g.beginPath();
        g.ellipse(bx + 18, ly, 16, 4, -0.35 + k * 0.15, 0, Math.PI * 2);
        g.fill();
      }
    });

    // Plum branch bottom-right
    g.strokeStyle = "#4d3c2e";
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(w - 60, h - 42);
    g.quadraticCurveTo(w - 140, h - 90, w - 230, h - 68);
    g.stroke();
    g.fillStyle = "#b54434";
    [
      [w - 125, h - 78],
      [w - 168, h - 82],
      [w - 205, h - 71],
    ].forEach(([px, py]) => {
      g.beginPath();
      g.arc(px, py, 5.5, 0, Math.PI * 2);
      g.fill();
    });
    g.restore();

    // 4. Subtle calligraphy marks & cinnabar seal
    g.save();
    g.globalAlpha = 0.18;
    g.fillStyle = "#1c1a17";
    g.font = "italic 16px Georgia, serif";
    g.fillText("Precision in every stroke", sx + 140, sy + 44);
    g.restore();

    // Cinnabar seal stamp
    g.save();
    g.globalAlpha = 0.65;
    g.strokeStyle = "#b54434";
    g.lineWidth = 1.8;
    g.strokeRect(sx + sw - 64, sy + 24, 34, 34);
    g.fillStyle = "#b54434";
    g.font = "700 11px Georgia, serif";
    g.textAlign = "center";
    g.fillText("INK", sx + sw - 47, sy + 39);
    g.fillText("LAB", sx + sw - 47, sy + 52);
    g.restore();

    // 5. Ink tools on studio margin (inkstone & brush)
    // Inkstone (top-right margin)
    g.save();
    g.fillStyle = "#2b2824";
    g.beginPath();
    g.roundRect(w - 175, sy + 24, 92, 46, 8);
    g.fill();
    g.strokeStyle = "#4d463e";
    g.lineWidth = 1.5;
    g.stroke();
    // Glossy ink well
    g.fillStyle = "#11100e";
    g.beginPath();
    g.ellipse(w - 129, sy + 47, 32, 14, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.12)";
    g.beginPath();
    g.ellipse(w - 138, sy + 43, 10, 3, -0.2, 0, Math.PI * 2);
    g.fill();

    // Calligraphy brush resting at bottom-left
    g.fillStyle = "#6e4e32";
    g.beginPath();
    g.roundRect(sx + 38, h - 56, 130, 8, 4);
    g.fill();
    g.fillStyle = "#c69c46";
    g.fillRect(sx + 162, h - 57, 10, 10);
    g.fillStyle = "#1c1a17";
    g.beginPath();
    g.moveTo(sx + 172, h - 56);
    g.quadraticCurveTo(sx + 196, h - 52, sx + 204, h - 52);
    g.quadraticCurveTo(sx + 196, h - 48, sx + 172, h - 48);
    g.closePath();
    g.fill();
    g.restore();

    return off;
  }

  function drawMarbleCourseBackdrop(ctx, w, h) {
    const courseTop = 140;
    const courseBottom = h - 108;

    // Distinct recessed course zone so bridges & marbles pop
    ctx.save();
    ctx.fillStyle = "rgba(222, 204, 171, 0.42)";
    ctx.strokeStyle = "rgba(150, 122, 78, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(62, courseTop, w - 124, courseBottom - courseTop, 12);
    ctx.fill();
    ctx.stroke();

    // Subtle elevation ruler lines
    ctx.strokeStyle = "rgba(130, 105, 72, 0.14)";
    ctx.lineWidth = 1;
    for (let y = courseTop + 40; y < courseBottom; y += 45) {
      ctx.beginPath();
      ctx.moveTo(74, y);
      ctx.lineTo(w - 74, y);
      ctx.stroke();
    }

    // Left launch platform & Right goal basin
    ctx.fillStyle = "#4a3b2c";
    ctx.fillRect(72, 290, 74, 16);
    ctx.fillStyle = "#c69c46";
    ctx.fillRect(72, 287, 74, 3);
    ctx.fillStyle = "#655b4e";
    ctx.font = "700 10px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LAUNCH", 109, 322);

    // Goal cup on right
    ctx.fillStyle = "#3b5e47";
    ctx.beginPath();
    ctx.roundRect(w - 148, 290, 76, 18, 5);
    ctx.fill();
    ctx.fillStyle = "#faf4e8";
    ctx.font = "700 11px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GOAL", w - 110, 303);
    ctx.restore();
  }

  function drawMarbleSprite(ctx, x, y, radius, angle) {
    ctx.save();
    ctx.translate(x, y);

    ctx.beginPath();
    ctx.ellipse(2, radius * 0.85, radius * 0.9, radius * 0.32, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(28, 26, 23, 0.24)";
    ctx.fill();

    const grad = ctx.createRadialGradient(-radius * 0.32, -radius * 0.35, radius * 0.15, 0, 0, radius);
    grad.addColorStop(0, "#d7ece0");
    grad.addColorStop(0.35, "#4c7a5d");
    grad.addColorStop(0.82, "#243c2e");
    grad.addColorStop(1, "#14221a");
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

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

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#f8f1e2");
    bg.addColorStop(0.5, "#f3e8d2");
    bg.addColorStop(1, "#eadbc0");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(198, 156, 70, 0.32)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    const sx = 120;
    const sy = 54;
    const sw = w - 240;
    const sh = 190;

    ctx.fillStyle = "rgba(28, 26, 23, 0.12)";
    ctx.fillRect(sx + 6, sy + 8, sw, sh);

    const scrollGrad = ctx.createLinearGradient(sx, sy, sx, sy + sh);
    scrollGrad.addColorStop(0, "#fcf7ec");
    scrollGrad.addColorStop(0.5, "#f6ebd6");
    scrollGrad.addColorStop(1, "#efe0c4");
    ctx.fillStyle = scrollGrad;
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = "#c69c46";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx, sy, sw, sh);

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

    const progress = (t * 0.24) % 1;
    const startX = sx + 60;
    const endX = sx + sw - 60;
    const span = endX - startX;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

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

    const mx = startX + headU * span;
    const my = sy + sh * 0.54 + Math.sin(headU * Math.PI * 2.2) * 26 - 12;
    drawMarbleSprite(ctx, mx, my, 13, headU * Math.PI * 6);
    ctx.restore();
  }

  function drawBridges(ctx, state, canvasWidth) {
    const bridges = state.bridges;
    if (!bridges || bridges.length === 0) return;

    for (let i = 0; i < bridges.length; i++) {
      const b = bridges[i];
      const isSelected = i === state.selectedDialIndex;

      ctx.save();

      // Connection guide to previous and next endpoint
      const prevX = i === 0 ? 146 : bridges[i - 1].x2;
      const prevY = i === 0 ? 290 : bridges[i - 1].y2;
      const nextX = i === bridges.length - 1 ? canvasWidth - 148 : bridges[i + 1].x1;
      const nextY = i === bridges.length - 1 ? 290 : bridges[i + 1].y1;

      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(101, 91, 78, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(b.x1, b.y1);
      ctx.stroke();

      if (i === bridges.length - 1) {
        ctx.beginPath();
        ctx.moveTo(b.x2, b.y2);
        ctx.lineTo(nextX, nextY);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Target alignment tick marks at left and right endpoints
      const targetY1 = b.baseY + b.targetOffset;
      const targetY2 = targetY1 + (b.slopeDelta || 0);
      ctx.strokeStyle = "rgba(59, 94, 71, 0.55)";
      ctx.lineWidth = 1.5;
      [
        [b.x1 - 5, targetY1],
        [b.x2 + 5, targetY2],
      ].forEach(([tx, ty]) => {
        ctx.beginPath();
        ctx.moveTo(tx - 5, ty);
        ctx.lineTo(tx + 5, ty);
        ctx.stroke();
      });

      // Vertical micrometer guide rail behind bridge center
      const midX = (b.x1 + b.x2) / 2;
      const midY = (b.y1 + b.y2) / 2;
      ctx.strokeStyle = isSelected ? "rgba(198, 156, 70, 0.5)" : "rgba(130, 105, 72, 0.2)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(midX, b.baseY - 70);
      ctx.lineTo(midX, b.baseY + 70);
      ctx.stroke();

      // Alignment lock pulse animation
      if (b.alignPulse > 0) {
        ctx.save();
        ctx.globalAlpha = b.alignPulse * 0.6;
        ctx.strokeStyle = "#3b5e47";
        ctx.lineWidth = 3;
        const expand = (1 - b.alignPulse) * 14;
        ctx.beginPath();
        ctx.roundRect(b.x1 - expand, b.y1 - 8 - expand * 0.4, b.x2 - b.x1 + expand * 2, 16 + expand * 0.8, 8);
        ctx.stroke();
        ctx.restore();
      }

      // Bridge shadow
      ctx.strokeStyle = "rgba(28, 26, 23, 0.18)";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1 + 5);
      ctx.lineTo(b.x2, b.y2 + 5);
      ctx.stroke();

      // Narrow bridge span
      ctx.strokeStyle = isSelected ? "#4c3926" : "#3a2d21";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();

      // Top lacquer highlight
      ctx.strokeStyle = isSelected ? "#c69c46" : "#8f7146";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(b.x1 + 4, b.y1 - 2.5);
      ctx.lineTo(b.x2 - 4, b.y2 - 2.5);
      ctx.stroke();

      // Visible endpoints (brass caps) + calibration rings
      const statusColor = b.calibrated ? "#3b5e47" : b.close ? "#c69c46" : "#b54434";
      [
        [b.x1, b.y1],
        [b.x2, b.y2],
      ].forEach(([ex, ey]) => {
        ctx.strokeStyle = statusColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(ex, ey, 8.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = b.calibrated ? "#588567" : "#c69c46";
        ctx.beginPath();
        ctx.arc(ex, ey, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#1c1a17";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // Miniature vernier calibration pill above bridge
      const statusLabel = b.inkBlocked
        ? "INK BLOCKED"
        : b.inkWarning
        ? "SPILL SOON"
        : b.calibrated
        ? "ALIGNED"
        : b.close
        ? "CLOSE"
        : "POOR";
      const pillColor = b.inkBlocked || b.inkWarning ? "#b54434" : statusColor;
      const pillW = b.inkBlocked || b.inkWarning ? 86 : 68;
      ctx.fillStyle = b.inkBlocked ? "rgba(28, 26, 23, 0.9)" : b.inkWarning ? "rgba(255, 240, 235, 0.95)" : "rgba(250, 244, 232, 0.9)";
      ctx.strokeStyle = pillColor;
      ctx.lineWidth = b.inkWarning ? 1.8 : 1.2;
      ctx.beginPath();
      ctx.roundRect(midX - pillW / 2, midY - 30, pillW, 17, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = b.inkBlocked ? "#faf4e8" : pillColor;
      ctx.font = "700 10px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(b.inkBlocked || b.inkWarning ? statusLabel : `B${b.id} · ${statusLabel}`, midX, midY - 18);

      ctx.restore();
    }
  }

  function drawInkSpills(ctx, state) {
    const spills = state.inkSpills;
    if (!spills || spills.length === 0) return;

    const t = state.effects.time;
    for (let i = 0; i < spills.length; i++) {
      const sp = spills[i];
      if (sp.warning) {
        ctx.save();
        const pulse = 0.45 + 0.45 * Math.sin(t * 10);
        ctx.globalAlpha = pulse;
        ctx.strokeStyle = "#b54434";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(sp.xMin, sp.y, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#b54434";
        ctx.font = "700 10px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("!", sp.xMin, sp.y + 4);
        ctx.restore();
        continue;
      }
      if (!sp.active) continue;

      ctx.save();
      ctx.translate(sp.x, sp.y);

      // Cinnabar danger halo
      ctx.beginPath();
      ctx.ellipse(0, 0, sp.radius + 5, sp.radius * 0.65 + 4, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(181, 68, 52, 0.72)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Organic sumi ink blotch
      ctx.fillStyle = "#161412";
      ctx.beginPath();
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const wobble = 1 + 0.14 * Math.sin(ang * 3 + t * 4 + i);
        const rx = Math.cos(ang) * sp.radius * wobble;
        const ry = Math.sin(ang) * sp.radius * 0.58 * wobble;
        if (a === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.fill();

      // Wet ink sheen
      ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
      ctx.beginPath();
      ctx.ellipse(-sp.radius * 0.25, -sp.radius * 0.15, sp.radius * 0.28, sp.radius * 0.12, -0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawAmbientLeaves(ctx, w, h, t) {
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "#3b5e47";
    for (let i = 0; i < 4; i++) {
      const lx = ((t * 14 + i * 270) % (w - 160)) + 80;
      const ly = 44 + Math.sin(t * 0.9 + i * 1.7) * 10 + (i % 2) * (h - 96);
      const ang = t * 0.6 + i;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawParticlesAndComboBanner(ctx, canvas, state) {
    const particles = state.effects.particles;
    if (particles && particles.length > 0) {
      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (state.combo.bannerTimer > 0 && state.combo.count > 0) {
      ctx.save();
      const alpha = Math.min(1, state.combo.bannerTimer * 1.4);
      ctx.globalAlpha = alpha;
      const bx = canvas.width - 210;
      const by = 154;
      ctx.fillStyle = "#faf4e8";
      ctx.strokeStyle = "#c69c46";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, 140, 44, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#3b5e47";
      ctx.font = "700 15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(`${state.combo.count}x Clean Combo`, bx + 70, by + 20);
      ctx.fillStyle = "#6d4f13";
      ctx.font = "700 12px 'Segoe UI', sans-serif";
      ctx.fillText(`+${state.combo.lastBonusSeconds}s Time Bonus`, bx + 70, by + 36);
      ctx.restore();
    }
  }

  const TUTORIAL_STEPS = [
    "Step 1/4: Click Dial B1 below (or press 1 / ← →) to select Bridge 1.",
    "Step 2/4: Adjust Bridge 1 with ▲/▼, mouse wheel, or ↑/↓ keys toward the green ticks.",
    "Step 3/4: Calibrate all 3 bridges until each badge reads ALIGNED in green.",
    "Step 4/4: Press Space or click Launch Marble to guide a marble across!",
  ];

  function drawCourseObjectiveBar(ctx, canvas, state) {
    const def = CM.LEVELS[state.currentLevelId];
    if (!def) return;

    ctx.save();
    const y = canvas.height - 88;
    const x = 76;
    const w = canvas.width - 152;

    // Objective & clean-pass timer explanation pill
    ctx.fillStyle = "rgba(250, 244, 232, 0.88)";
    ctx.strokeStyle = "rgba(198, 156, 70, 0.45)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 32, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1c1a17";
    ctx.font = "600 12px 'Segoe UI', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      `Objective: ${def.objectiveText || "Calibrate route & guide required marbles across."}`,
      x + 14,
      y + 20
    );

    ctx.fillStyle = "#3b5e47";
    ctx.font = "600 12px 'Segoe UI', sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(
      `Clean Pass: +4s to +12s Timer Bonus (${state.marbleStats.completed}/${state.marbleStats.required} Marbles)`,
      x + w - 14,
      y + 20
    );

    // Visual marble progress pips above goal basin
    const req = state.marbleStats.required;
    const comp = state.marbleStats.completed;
    const startPipX = canvas.width - 110 - ((req - 1) * 16) / 2;
    for (let i = 0; i < req; i++) {
      ctx.beginPath();
      ctx.arc(startPipX + i * 16, 272, 5, 0, Math.PI * 2);
      if (i < comp) {
        ctx.fillStyle = "#3b5e47";
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(250, 244, 232, 0.85)";
        ctx.fill();
        ctx.strokeStyle = "#8f7146";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawLevel1Tutorial(ctx, canvas, state) {
    if (state.currentLevelId !== 1 || state.levelProgress.tutorialCompleted) return;
    const step = state.levelProgress.tutorialStep;
    const text = TUTORIAL_STEPS[step];
    if (!text) return;

    ctx.save();
    // Banner in upper parchment studio margin (above the course)
    const bw = 640;
    const bh = 38;
    const bx = canvas.width / 2 - bw / 2;
    const by = 52;

    ctx.fillStyle = "rgba(250, 244, 232, 0.94)";
    ctx.strokeStyle = "#c69c46";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1c1a17";
    ctx.font = "600 13px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(text, canvas.width / 2, by + 23);

    // Highlight related bridge on canvas
    if (step <= 1 && state.bridges[0]) {
      const b = state.bridges[0];
      ctx.strokeStyle = "rgba(198, 156, 70, 0.78)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.roundRect(b.x1 - 12, b.y1 - 24, b.x2 - b.x1 + 24, 48, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (step === 2) {
      state.bridges.forEach((b) => {
        if (!b.calibrated) {
          ctx.strokeStyle = "rgba(198, 156, 70, 0.65)";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.roundRect(b.x1 - 10, b.y1 - 20, b.x2 - b.x1 + 20, 40, 8);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });
    }
    ctx.restore();
  }

  function drawFeedbackMessages(ctx, state) {
    const msgs = state.effects.feedbackMessages;
    if (!msgs || msgs.length === 0) return;

    ctx.save();
    ctx.textAlign = "center";
    for (let i = 0; i < msgs.length; i++) {
      const m = msgs[i];
      const alpha = Math.max(0, Math.min(1, m.life / m.maxLife));
      ctx.globalAlpha = alpha;
      ctx.font = "700 13px 'Segoe UI', sans-serif";
      ctx.fillStyle = m.color || "#1c1a17";
      ctx.fillText(m.text, m.x, m.y);
    }
    ctx.restore();
  }

  CM.drawMarbleSprite = drawMarbleSprite;

  CM.render = function render(ctx, canvas, state) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (state.screen === "title") {
      renderTitleScene(ctx, canvas, state);
      return;
    }

    if (!studioCacheCanvas || studioCacheCanvas.width !== canvas.width || studioCacheCanvas.height !== canvas.height) {
      studioCacheCanvas = buildStudioBackdrop(canvas.width, canvas.height);
    }
    ctx.drawImage(studioCacheCanvas, 0, 0);
    drawAmbientLeaves(ctx, canvas.width, canvas.height, state.effects.time);
    drawMarbleCourseBackdrop(ctx, canvas.width, canvas.height);
    drawBridges(ctx, state, canvas.width);
    drawInkSpills(ctx, state);
    drawCourseObjectiveBar(ctx, canvas, state);
    drawLevel1Tutorial(ctx, canvas, state);

    // Draw active marbles and motion trails
    for (let i = 0; i < state.marbles.length; i++) {
      const m = state.marbles[i];
      if (m.status === "completed" || m.status === "lost") continue;

      // Subtle motion trail
      for (let t = 0; t < m.trail.length; t++) {
        const pt = m.trail[t];
        const alpha = ((t + 1) / m.trail.length) * 0.22;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, m.radius * (0.35 + (t / m.trail.length) * 0.45), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(59, 94, 71, ${alpha})`;
        ctx.fill();
      }

      drawMarbleSprite(ctx, m.x, m.y, m.radius, m.angle);

      // Subtle direction arrow ahead of rolling marble
      if (m.status === "rolling") {
        ctx.save();
        ctx.strokeStyle = "rgba(198, 156, 70, 0.75)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x + m.radius + 4, m.y - 4);
        ctx.lineTo(m.x + m.radius + 10, m.y);
        ctx.lineTo(m.x + m.radius + 4, m.y + 4);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawParticlesAndComboBanner(ctx, canvas, state);
    drawFeedbackMessages(ctx, state);
  };
})(window);
