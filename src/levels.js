(function (global) {
  "use strict";

  const CM = (global.CM = global.CM || {});

  CM.LEVELS = {
    1: {
      id: 1,
      name: "Scroll I — Morning Mist",
      subtitle: "Calm calibration tutorial",
      objectiveText: "Calibrate all 3 bridges and guide 3 marbles cleanly across.",
      timeLimit: 120,
      requiredMarbles: 3,
      hasInkSpills: false,
      bridges: [
        { id: 1, x1: 164, x2: 394, baseY: 290, initialOffset: -36, targetOffset: 0, slopeDelta: 0, tolerance: 10 },
        { id: 2, x1: 412, x2: 668, baseY: 290, initialOffset: 40, targetOffset: 0, slopeDelta: 0, tolerance: 10 },
        { id: 3, x1: 686, x2: 954, baseY: 290, initialOffset: -28, targetOffset: 0, slopeDelta: 0, tolerance: 10 },
      ],
      inkSpills: [],
    },
    2: {
      id: 2,
      name: "Scroll II — Ink & Precision",
      subtitle: "Sequenced bridges & blotting spills",
      objectiveText: "Calibrate B1→B5 in sequence, time the ink spills, and guide 4 marbles across.",
      timeLimit: 85,
      requiredMarbles: 4,
      hasInkSpills: true,
      sequencedDials: true,
      bridges: [
        { id: 1, x1: 158, x2: 306, baseY: 292, initialOffset: -44, targetOffset: -2, slopeDelta: 4, tolerance: 8 },
        { id: 2, x1: 318, x2: 468, baseY: 296, initialOffset: 38, targetOffset: 0, slopeDelta: 6, tolerance: 8 },
        { id: 3, x1: 480, x2: 632, baseY: 302, initialOffset: -48, targetOffset: 0, slopeDelta: -4, tolerance: 8 },
        { id: 4, x1: 644, x2: 796, baseY: 298, initialOffset: 46, targetOffset: 0, slopeDelta: -6, tolerance: 8 },
        { id: 5, x1: 808, x2: 960, baseY: 292, initialOffset: -34, targetOffset: -2, slopeDelta: 0, tolerance: 8 },
      ],
      inkSpills: [
        {
          id: 1,
          bridgeIndices: [1, 2],
          xMin: 310,
          xMax: 635,
          y: 296,
          radius: 26,
          period: 7.5,
          phase: 0,
        },
        {
          id: 2,
          bridgeIndices: [3, 4],
          xMin: 640,
          xMax: 962,
          y: 294,
          radius: 26,
          period: 6.5,
          phase: Math.PI * 0.85,
        },
      ],
    },
  };

  CM.syncBridgeGeometry = function syncBridgeGeometry(bridge) {
    bridge.y1 = bridge.baseY + bridge.offset;
    bridge.y2 = bridge.baseY + bridge.offset + (bridge.slopeDelta || 0);
    const err = Math.abs(bridge.offset - bridge.targetOffset);
    bridge.error = err;
    bridge.calibrated = err <= bridge.tolerance;
    bridge.close = !bridge.calibrated && err <= bridge.tolerance * 2.1;
  };
})(window);
