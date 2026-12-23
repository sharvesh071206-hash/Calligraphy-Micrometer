(function (global) {
  "use strict";

  const CM = (global.CM = global.CM || {});

  /**
   * Creates a fresh, structured game state object for Calligraphy Micrometer.
   */
  CM.createInitialState = function createInitialState() {
    return {
      screen: "title", // "title" | "playing" | "win" | "lose"
      currentLevelId: 1,
      unlockedLevels: {
        1: true,
        2: false,
      },
      // Micrometer dials: one per bridge section
      dials: [],
      selectedDialIndex: 0,
      lastDialDirection: 0, // -1 | 0 | 1

      // Bridge sections along the course
      bridges: [],

      // Active and completed marbles
      marbles: [],
      marbleStats: {
        launched: 0,
        completed: 0,
        required: 3,
        lost: 0,
      },

      // Combo & scoring
      combo: {
        count: 0,
        best: 0,
        lastBonusSeconds: 0,
        bannerTimer: 0,
      },
      score: 0,

      // Countdown timer (seconds)
      timer: {
        remaining: 120,
        total: 120,
        running: false,
      },

      // Moving ink spill hazards
      inkSpills: [],

      // Level progress & tutorial
      levelProgress: {
        calibratedCount: 0,
        totalBridges: 0,
        routeReady: false,
        tutorialStep: 0,
        tutorialCompleted: false,
        endReason: "",
      },

      // Ambient / feedback animations
      effects: {
        time: 0,
        particles: [],
        feedbackMessages: [],
      },
    };
  };
})(window);
