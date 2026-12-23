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

    overlayLayer.innerHTML = "";
    hudEl.classList.remove("hidden");
    controlsBarEl.classList.remove("hidden");
  }

  CM.startLevel = startLevel;
  CM.renderOverlays = renderOverlays;

  renderOverlays();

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
