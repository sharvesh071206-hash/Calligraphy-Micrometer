(function (global) {
  "use strict";

  const CM = (global.CM = global.CM || {});

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const overlayLayer = document.getElementById("overlay-layer");
  const hudEl = document.getElementById("hud");
  const controlsBarEl = document.getElementById("controls-bar");

  const state = CM.createInitialState();
  CM.state = state;
  CM.canvas = canvas;
  CM.ctx = ctx;

  function startLevel(levelId) {
    if (!state.unlockedLevels[levelId]) return;
    const def = CM.LEVELS[levelId];
    if (!def) return;

    state.currentLevelId = levelId;
    state.screen = "playing";
    state.timer.total = def.timeLimit;
    state.timer.remaining = def.timeLimit;
    state.timer.running = true;
    state.marbleStats.launched = 0;
    state.marbleStats.completed = 0;
    state.marbleStats.required = def.requiredMarbles;
    state.marbleStats.lost = 0;
    state.combo.count = 0;
    state.score = 0;

    // Initialize bridges and dials from level definition
    state.bridges = def.bridges.map((b) => {
      const bridge = {
        id: b.id,
        x1: b.x1,
        x2: b.x2,
        baseY: b.baseY,
        offset: b.initialOffset,
        targetOffset: b.targetOffset,
        slopeDelta: b.slopeDelta || 0,
        tolerance: b.tolerance || 8,
        inkBlocked: false,
      };
      CM.syncBridgeGeometry(bridge);
      return bridge;
    });

    state.dials = state.bridges.map((b, idx) => ({
      index: idx,
      bridgeId: b.id,
      value: b.offset,
      min: -68,
      max: 68,
      rotation: b.offset * 0.12,
    }));

    state.selectedDialIndex = 0;
    state.marbles = [];
    state.inkSpills = (def.inkSpills || []).map((sp) => ({
      id: sp.id,
      bridgeIndices: sp.bridgeIndices.slice(),
      xMin: sp.xMin,
      xMax: sp.xMax,
      x: (sp.xMin + sp.xMax) / 2,
      y: sp.y,
      radius: sp.radius,
      period: sp.period,
      phase: sp.phase,
      active: false,
      warning: false,
    }));
    state.levelProgress.totalBridges = state.bridges.length;
    state.levelProgress.calibratedCount = state.bridges.filter((b) => b.calibrated).length;
    state.levelProgress.routeReady = state.levelProgress.calibratedCount === state.bridges.length;
    state.levelProgress.tutorialStep = levelId === 1 ? 0 : 4;
    state.levelProgress.tutorialCompleted = levelId !== 1;
    state.levelProgress.endReason = "";

    renderOverlays();
  }

  function renderOverlays() {
    if (state.screen === "title") {
      hudEl.classList.add("hidden");
      controlsBarEl.classList.add("hidden");
      const lvl2Unlocked = Boolean(state.unlockedLevels[2]);
      const selected = state.currentLevelId;

      overlayLayer.innerHTML = `
        <div class="title-card panel">
          <div class="title-header">
            <span class="seal-stamp">Studio Scroll</span>
            <h1 class="heading-display title-heading">Calligraphy Micrometer</h1>
            <p class="title-subtitle">
              Calibrate delicate ink-bridge spans with precision screw-thimble dials and guide each marble cleanly across the scroll.
            </p>
          </div>

          <div class="level-grid">
            <button type="button" class="level-card ${selected === 1 ? "selected" : ""}" data-level="1">
              <div class="level-card-top">
                <span class="level-num">Level 1</span>
                <span class="badge badge-green">Available</span>
              </div>
              <div class="level-name heading-display">Morning Mist</div>
              <div class="level-desc">Calm tutorial course &bull; 120s timer</div>
            </button>

            <button type="button" class="level-card ${selected === 2 ? "selected" : ""} ${lvl2Unlocked ? "" : "locked"}" data-level="2" ${lvl2Unlocked ? "" : "disabled"}>
              <div class="level-card-top">
                <span class="level-num">Level 2</span>
                <span class="badge ${lvl2Unlocked ? "badge-gold" : "badge-cinnabar"}">${lvl2Unlocked ? "Unlocked" : "Locked"}</span>
              </div>
              <div class="level-name heading-display">Ink &amp; Precision</div>
              <div class="level-desc">${lvl2Unlocked ? "Sequenced bridges &amp; moving spills" : "Complete Level 1 to unlock"}</div>
            </button>
          </div>

          <div class="title-actions">
            <button type="button" id="play-btn" class="btn btn-primary btn-lg">Play Level ${selected}</button>
          </div>
        </div>
      `;

      overlayLayer.querySelectorAll(".level-card[data-level]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = Number(btn.dataset.level);
          if (!state.unlockedLevels[id]) return;
          state.currentLevelId = id;
          renderOverlays();
        });
      });

      const playBtn = document.getElementById("play-btn");
      if (playBtn) {
        playBtn.addEventListener("click", () => startLevel(state.currentLevelId));
      }
      return;
    }

    if (state.screen === "win" || state.screen === "lose") {
      hudEl.classList.remove("hidden");
      hudEl.classList.add("panel");
      controlsBarEl.classList.add("hidden");
      const isWin = state.screen === "win";
      const def = CM.LEVELS[state.currentLevelId];
      const rem = Math.max(0, Math.ceil(state.timer.remaining));
      const canNext = isWin && state.currentLevelId === 1 && state.unlockedLevels[2];

      overlayLayer.innerHTML = `
        <div class="result-card panel">
          <span class="seal-stamp">${isWin ? "Scroll Complete" : "Scroll Interrupted"}</span>
          <h2 class="heading-display result-heading">${isWin ? "Master Calibration!" : "Calibration Failed"}</h2>
          <p class="result-reason">${
            isWin
              ? `All ${state.marbleStats.required} marbles crossed ${def.name} cleanly.`
              : state.levelProgress.endReason || "The scroll could not be completed."
          }</p>
          <div class="result-stats">
            <div class="result-stat">
              <span class="hud-label">Score</span>
              <span class="hud-value">${state.score}</span>
            </div>
            <div class="result-stat">
              <span class="hud-label">Best Combo</span>
              <span class="hud-value">${state.combo.best}x</span>
            </div>
            <div class="result-stat">
              <span class="hud-label">Time Left</span>
              <span class="hud-value">${rem}s</span>
            </div>
          </div>
          <div class="result-actions">
            ${canNext ? `<button type="button" id="next-level-btn" class="btn btn-primary">Play Level 2</button>` : ""}
            <button type="button" id="restart-btn" class="btn ${canNext ? "btn-secondary" : "btn-primary"}">Restart Level</button>
            <button type="button" id="return-title-btn" class="btn btn-secondary">Return to Title</button>
          </div>
        </div>
      `;

      const nextBtn = document.getElementById("next-level-btn");
      if (nextBtn) nextBtn.addEventListener("click", () => startLevel(2));
      const restartBtn = document.getElementById("restart-btn");
      if (restartBtn) restartBtn.addEventListener("click", () => startLevel(state.currentLevelId));
      const titleBtn = document.getElementById("return-title-btn");
      if (titleBtn) {
        titleBtn.addEventListener("click", () => {
          state.screen = "title";
          state.timer.running = false;
          renderOverlays();
        });
      }
      return;
    }

    overlayLayer.innerHTML = "";
    hudEl.classList.remove("hidden");
    hudEl.classList.add("panel");
    controlsBarEl.classList.remove("hidden");
    controlsBarEl.classList.add("panel");

    renderHud();
    renderControlsBar();
  }

  function renderHud() {
    const def = CM.LEVELS[state.currentLevelId];
    const rem = Math.max(0, state.timer.remaining);
    const mins = Math.floor(rem / 60);
    const secs = Math.floor(rem % 60);
    const timeText = `${mins}:${String(secs).padStart(2, "0")}`;
    const isUrgent = rem <= 15;

    const marblePct = state.marbleStats.required
      ? Math.round((state.marbleStats.completed / state.marbleStats.required) * 100)
      : 0;
    const calPct = state.levelProgress.totalBridges
      ? Math.round((state.levelProgress.calibratedCount / state.levelProgress.totalBridges) * 100)
      : 0;

    const anySpillWarning = state.inkSpills.some((sp) => sp.warning);
    let alertHtml = "";
    if (isUrgent) {
      alertHtml = `<span class="hud-alert urgent">Low Time!</span>`;
    } else if (anySpillWarning) {
      alertHtml = `<span class="hud-alert urgent">Ink Spill Approaching</span>`;
    } else if (state.levelProgress.routeReady) {
      alertHtml = `<span class="hud-alert ready">Route Calibrated</span>`;
    }

    hudEl.innerHTML = `
      <div class="hud-group">
        <span class="seal-stamp">Lvl ${def.id}</span>
        <div class="hud-item">
          <span class="hud-label">Time</span>
          <span class="hud-value ${isUrgent ? "urgent" : ""}" id="hud-time-val">${timeText}</span>
        </div>
        <div class="hud-item">
          <span class="hud-label">Combo</span>
          <span class="hud-value">${state.combo.count}x</span>
        </div>
        <div class="hud-item">
          <span class="hud-label">Score</span>
          <span class="hud-value">${state.score}</span>
        </div>
      </div>
      <div class="hud-group">
        ${alertHtml}
        <div class="hud-item">
          <span class="hud-label">Marbles</span>
          <span class="hud-value">${state.marbleStats.completed} / ${state.marbleStats.required}</span>
          <div class="hud-progress"><div class="hud-progress-fill gold" style="width:${marblePct}%"></div></div>
        </div>
        <div class="hud-item">
          <span class="hud-label">Calibration</span>
          <span class="hud-value">${state.levelProgress.calibratedCount} / ${state.levelProgress.totalBridges}</span>
          <div class="hud-progress"><div class="hud-progress-fill" style="width:${calPct}%"></div></div>
        </div>
        <button type="button" id="hud-title-btn" class="btn btn-secondary">Title</button>
      </div>
    `;

    const titleBtn = document.getElementById("hud-title-btn");
    if (titleBtn) {
      titleBtn.addEventListener("click", () => {
        state.screen = "title";
        state.timer.running = false;
        renderOverlays();
      });
    }
  }

  function pushFeedback(text, x, y, color) {
    state.effects.feedbackMessages.push({
      text,
      x,
      y,
      color,
      life: 0.9,
      maxLife: 0.9,
    });
  }

  function isDialLocked(index) {
    const def = CM.LEVELS[state.currentLevelId];
    if (!def || !def.sequencedDials || index === 0) return false;
    return !state.bridges[index - 1].calibrated;
  }

  function adjustDial(index, delta) {
    if (state.screen !== "playing") return;
    const dial = state.dials[index];
    const bridge = state.bridges[index];
    if (!dial || !bridge) return;

    if (isDialLocked(index)) {
      const midX = (bridge.x1 + bridge.x2) / 2;
      const midY = (bridge.y1 + bridge.y2) / 2 - 40;
      pushFeedback(`Align B${index} first!`, midX, midY, "#b54434");
      return;
    }

    const prevCalibrated = bridge.calibrated;
    const prevClose = bridge.close;

    state.selectedDialIndex = index;
    const nextVal = Math.max(dial.min, Math.min(dial.max, dial.value + delta));
    const applied = nextVal - dial.value;
    dial.value = nextVal;
    dial.rotation += applied * 0.14;

    bridge.offset = nextVal;
    CM.syncBridgeGeometry(bridge);

    const midX = (bridge.x1 + bridge.x2) / 2;
    const midY = (bridge.y1 + bridge.y2) / 2 - 40;
    if (bridge.calibrated && !prevCalibrated) {
      bridge.alignPulse = 1;
      pushFeedback("Aligned!", midX, midY, "#3b5e47");
    } else if (bridge.close && !prevClose && !bridge.calibrated) {
      pushFeedback("Close", midX, midY, "#9d7624");
    } else if (!bridge.calibrated && !bridge.close && (prevCalibrated || prevClose)) {
      pushFeedback("Poor", midX, midY, "#b54434");
    }

    state.lastDialDirection = applied < 0 ? -1 : applied > 0 ? 1 : 0;
    state.dialFeedbackTimer = 0.65;

    state.levelProgress.calibratedCount = state.bridges.filter((b) => b.calibrated).length;
    state.levelProgress.routeReady = state.levelProgress.calibratedCount === state.bridges.length;

    if (state.currentLevelId === 1 && !state.levelProgress.tutorialCompleted) {
      if (state.levelProgress.tutorialStep === 1) {
        state.levelProgress.tutorialStep = 2;
      }
      if (state.levelProgress.tutorialStep === 2 && state.levelProgress.routeReady) {
        state.levelProgress.tutorialStep = 3;
      }
    }

    renderHud();
    renderControlsBar();
  }

  function selectDial(index) {
    if (index < 0 || index >= state.dials.length) return;
    state.selectedDialIndex = index;
    state.lastDialDirection = 0;
    if (state.currentLevelId === 1 && state.levelProgress.tutorialStep === 0) {
      state.levelProgress.tutorialStep = 1;
    }
    renderControlsBar();
  }

  function renderControlsBar() {
    const dialsHtml = state.dials
      .map((d, idx) => {
        const b = state.bridges[idx];
        const isSel = idx === state.selectedDialIndex;
        const locked = isDialLocked(idx);
        const dirText = locked
          ? `Align B${idx} first`
          : isSel && state.dialFeedbackTimer > 0 && state.lastDialDirection !== 0
          ? state.lastDialDirection < 0
            ? "▲ Raising"
            : "▼ Lowering"
          : isSel
          ? "Selected"
          : "Click / " + (idx + 1);
        const shiftPx = ((d.rotation * 8) % 8 + 8) % 8;
        const reading = (d.value * 0.1).toFixed(1);

        const isTutorialDial =
          state.currentLevelId === 1 &&
          !state.levelProgress.tutorialCompleted &&
          (state.levelProgress.tutorialStep === 0 || state.levelProgress.tutorialStep === 1) &&
          idx === 0;

        return `
          <div class="dial-card ${isSel ? "selected" : ""} ${locked ? "dial-locked" : ""} ${isTutorialDial ? "tutorial-highlight" : ""}" data-dial-index="${idx}" title="Bridge ${b.id} Micrometer">
            <div class="dial-thimble" style="padding-top:${shiftPx.toFixed(1)}px">
              <div class="dial-thimble-tick"></div>
              <div class="dial-thimble-tick"></div>
              <div class="dial-thimble-tick"></div>
              <div class="dial-thimble-tick"></div>
            </div>
            <div class="dial-meta">
              <div class="dial-title-row">
                <span>B${b.id}</span>
                <span class="badge ${b.calibrated ? "badge-green" : b.close ? "badge-gold" : "badge-cinnabar"}">${
          b.calibrated ? "OK" : b.close ? "Near" : "Off"
        }</span>
              </div>
              <div class="dial-reading">${reading > 0 ? "+" + reading : reading} mm</div>
              <div class="dial-dir">${dirText}</div>
            </div>
            <div class="dial-step-btns">
              <button type="button" class="dial-step-btn" data-dial-step="-4" data-dial-idx="${idx}" aria-label="Raise Bridge ${b.id}">▲</button>
              <button type="button" class="dial-step-btn" data-dial-step="4" data-dial-idx="${idx}" aria-label="Lower Bridge ${b.id}">▼</button>
            </div>
          </div>
        `;
      })
      .join("");

    const isLaunchHighlighted =
      state.currentLevelId === 1 &&
      !state.levelProgress.tutorialCompleted &&
      state.levelProgress.tutorialStep === 3;

    controlsBarEl.innerHTML = `
      <div class="dials-dock">${dialsHtml}</div>
      <div class="controls-actions">
        <button type="button" id="launch-btn" class="btn btn-primary ${isLaunchHighlighted ? "tutorial-highlight" : ""}">Launch Marble (Space)</button>
      </div>
    `;

    controlsBarEl.querySelectorAll(".dial-card[data-dial-index]").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest(".dial-step-btn")) return;
        selectDial(Number(card.dataset.dialIndex));
      });
      card.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          const idx = Number(card.dataset.dialIndex);
          const step = e.deltaY < 0 ? -3 : 3;
          adjustDial(idx, step);
        },
        { passive: false }
      );
    });

    controlsBarEl.querySelectorAll(".dial-step-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = Number(btn.dataset.dialIdx);
        const step = Number(btn.dataset.dialStep);
        adjustDial(idx, step);
      });
    });

    const launchBtn = document.getElementById("launch-btn");
    if (launchBtn) {
      launchBtn.addEventListener("click", launchMarble);
    }
  }

  global.addEventListener("keydown", (e) => {
    if (state.screen !== "playing") return;
    if (e.key >= "1" && e.key <= "9") {
      const idx = Number(e.key) - 1;
      if (idx < state.dials.length) {
        e.preventDefault();
        selectDial(idx);
      }
    } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      e.preventDefault();
      selectDial((state.selectedDialIndex - 1 + state.dials.length) % state.dials.length);
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D" || e.key === "Tab") {
      e.preventDefault();
      selectDial((state.selectedDialIndex + 1) % state.dials.length);
    } else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      e.preventDefault();
      adjustDial(state.selectedDialIndex, e.shiftKey ? -1 : -4);
    } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
      e.preventDefault();
      adjustDial(state.selectedDialIndex, e.shiftKey ? 1 : 4);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      launchMarble();
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      startLevel(state.currentLevelId);
    } else if (e.key === "Escape") {
      e.preventDefault();
      state.screen = "title";
      state.timer.running = false;
      renderOverlays();
    }
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      if (state.screen !== "playing") return;
      e.preventDefault();
      adjustDial(state.selectedDialIndex, e.deltaY < 0 ? -3 : 3);
    },
    { passive: false }
  );

  function launchMarble() {
    if (state.screen !== "playing") return;
    // Prevent launching directly on top of another marble still on the launch pad
    const busyLaunch = state.marbles.some((m) => m.status === "rolling" && m.x < 170);
    if (busyLaunch) {
      pushFeedback("Wait for launch pad", 110, 255, "#9d7624");
      return;
    }

    const marble = CM.createMarble(92, 277);
    state.marbles.push(marble);
    state.marbleStats.launched += 1;
    if (state.currentLevelId === 1 && !state.levelProgress.tutorialCompleted && state.levelProgress.tutorialStep === 3) {
      state.levelProgress.tutorialCompleted = true;
      state.levelProgress.tutorialStep = 4;
      renderControlsBar();
    }
    pushFeedback("Launched!", 110, 255, "#3b5e47");
    renderHud();
  }

  CM.launchMarble = launchMarble;
  CM.adjustDial = adjustDial;
  CM.selectDial = selectDial;
  CM.renderHud = renderHud;
  CM.renderControlsBar = renderControlsBar;

  CM.startLevel = startLevel;
  CM.renderOverlays = renderOverlays;

  renderOverlays();

  function spawnCelebrationParticles(x, y, count) {
    const colors = ["#c69c46", "#3b5e47", "#ddb665", "#faf4e8"];
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * (0.15 + Math.random() * 0.7);
      const speed = 70 + Math.random() * 140;
      state.effects.particles.push({
        x,
        y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        size: 3 + Math.random() * 3.5,
        color: colors[i % colors.length],
        life: 0.9 + Math.random() * 0.45,
        maxLife: 1.35,
      });
    }
  }

  function updateInkSpills() {
    for (let b = 0; b < state.bridges.length; b++) {
      state.bridges[b].inkBlocked = false;
      state.bridges[b].inkWarning = false;
    }

    const t = state.effects.time;
    for (let i = 0; i < state.inkSpills.length; i++) {
      const sp = state.inkSpills[i];
      const cycle = ((t / sp.period + sp.phase / (Math.PI * 2)) % 1 + 1) % 1;
      // 0.00..0.18: warning (approaching), 0.18..0.68: active blotting across bridges, 0.68..1.00: cleared
      sp.warning = cycle < 0.18;
      sp.active = cycle >= 0.18 && cycle < 0.68;

      if (sp.active) {
        const u = (cycle - 0.18) / 0.5;
        sp.x = sp.xMin + Math.sin(u * Math.PI) * (sp.xMax - sp.xMin);
        for (let b = 0; b < state.bridges.length; b++) {
          const br = state.bridges[b];
          if (sp.x + sp.radius >= br.x1 && sp.x - sp.radius <= br.x2) {
            br.inkBlocked = true;
          }
        }
      } else if (sp.warning) {
        sp.x = sp.xMin;
        for (let k = 0; k < sp.bridgeIndices.length; k++) {
          const idx = sp.bridgeIndices[k];
          if (state.bridges[idx]) {
            state.bridges[idx].inkWarning = true;
          }
        }
      }
    }
  }

  function handleMarbleEvents() {
    let hudDirty = false;
    for (let i = 0; i < state.marbles.length; i++) {
      const m = state.marbles[i];
      if (m.handled) continue;

      if (m.status === "completed") {
        m.handled = true;
        state.marbleStats.completed += 1;
        state.combo.count += 1;
        state.combo.best = Math.max(state.combo.best, state.combo.count);

        const bonusTime = 4 + Math.min(8, (state.combo.count - 1) * 2);
        state.timer.remaining = Math.min(state.timer.total + 30, state.timer.remaining + bonusTime);
        state.combo.lastBonusSeconds = bonusTime;
        state.combo.bannerTimer = 1.9;
        state.score += 100 * state.combo.count;

        spawnCelebrationParticles(canvas.width - 110, 282, 18 + state.combo.count * 4);
        pushFeedback(`Clean Pass! +${bonusTime}s (${state.combo.count}x)`, canvas.width - 140, 244, "#3b5e47");
        hudDirty = true;

        if (state.marbleStats.completed >= state.marbleStats.required) {
          state.screen = "win";
          state.timer.running = false;
          if (state.currentLevelId === 1) {
            state.unlockedLevels[2] = true;
            CM.saveUnlockedLevels(state.unlockedLevels);
          }
          renderHud();
          renderOverlays();
          return;
        }
      } else if (m.status === "lost") {
        m.handled = true;
        state.marbleStats.lost += 1;
        state.combo.count = 0;
        state.screen = "lose";
        state.timer.running = false;
        renderHud();
        renderOverlays();
        return;
      }
    }
    if (hudDirty) renderHud();
  }

  let lastTime = performance.now();
  function tick(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    state.effects.time += dt;
    for (let i = 0; i < state.bridges.length; i++) {
      if (state.bridges[i].alignPulse > 0) {
        state.bridges[i].alignPulse = Math.max(0, state.bridges[i].alignPulse - dt * 2.2);
      }
    }
    if (state.combo.bannerTimer > 0) {
      state.combo.bannerTimer = Math.max(0, state.combo.bannerTimer - dt);
    }
    for (let i = state.effects.particles.length - 1; i >= 0; i--) {
      const p = state.effects.particles[i];
      p.vy += 240 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.effects.particles.splice(i, 1);
    }
    for (let i = state.effects.feedbackMessages.length - 1; i >= 0; i--) {
      const m = state.effects.feedbackMessages[i];
      m.y -= 24 * dt;
      m.life -= dt;
      if (m.life <= 0) state.effects.feedbackMessages.splice(i, 1);
    }
    if (state.dialFeedbackTimer > 0) {
      state.dialFeedbackTimer = Math.max(0, state.dialFeedbackTimer - dt);
    }
    if (state.screen === "playing") {
      if (state.timer.running) {
        const prevSec = Math.ceil(state.timer.remaining);
        state.timer.remaining = Math.max(0, state.timer.remaining - dt);
        const nextSec = Math.ceil(state.timer.remaining);
        if (nextSec !== prevSec) {
          renderHud();
        }
        if (state.timer.remaining <= 0) {
          state.screen = "lose";
          state.timer.running = false;
          state.levelProgress.endReason = "Countdown reached zero before all marbles crossed.";
          renderHud();
          renderOverlays();
        }
      }
      if (CM.stepPhysics) {
        updateInkSpills();
        CM.stepPhysics(state, dt, canvas.width, canvas.height);
        handleMarbleEvents();
      }
    }
    CM.render(ctx, canvas, state);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})(window);
