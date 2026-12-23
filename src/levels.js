(function (global) {
  "use strict";

  const CM = (global.CM = global.CM || {});

  CM.LEVELS = {
    1: {
      id: 1,
      name: "Scroll I — Morning Mist",
      subtitle: "Calm calibration studio",
      timeLimit: 120,
      requiredMarbles: 3,
      hasInkSpills: false,
      bridges: [],
      inkSpills: [],
    },
    2: {
      id: 2,
      name: "Scroll II — Ink & Precision",
      subtitle: "Sequenced bridges & blotting spills",
      timeLimit: 85,
      requiredMarbles: 4,
      hasInkSpills: true,
      bridges: [],
      inkSpills: [],
    },
  };
})(window);
