# Calligraphy Micrometer

A nature-inspired 2D calligraphy & precision calibration game built with HTML5 Canvas, CSS3, and vanilla JavaScript.

## Objective

Calibrate delicate ink-wood bridge sections using screw-thimble micrometer dials so that their endpoints align cleanly, then launch jade marbles across the scroll before the countdown timer expires.

- **Clean Passes & Combos**: Each marble that reaches the goal basin increases your combo multiplier, awards bonus score, and extends the countdown timer (`+4s` to `+12s`).
- **Level 1 — Morning Mist**: A calm 3-bridge tutorial course with a 120-second timer, step-by-step prompts, and no ink hazards. Completing Level 1 unlocks Level 2.
- **Level 2 — Ink & Precision**: A 5-bridge course with an 85-second timer where bridges must be calibrated in sequence (`B1` → `B5`) while timing marble launches around moving ink spills.
- **Win / Lose**: Guide the required number of marbles across the scroll to win. You lose if the countdown reaches zero or a marble falls through a gap or is trapped in an ink spill.

## Controls

### Mouse
- **Select a Dial**: Click any micrometer dial (`B1`–`B5`) in the bottom dock.
- **Adjust Bridge**: Click the `▲` / `▼` step buttons on a dial, or scroll the mouse wheel over a dial or the canvas.
- **Launch Marble**: Click **Launch Marble (Space)**.

### Keyboard
- `1`–`5`, `Tab`, `←` / `→`, or `A` / `D`: Select micrometer dial
- `↑` / `↓` or `W` / `S`: Raise or lower the selected bridge (`Hold Shift` for fine 1px micro-adjustment)
- `Space` or `Enter`: Launch a marble
- `R`: Quick-restart the current level
- `Esc`: Return to the title screen

## Opening the Game

No build tools or dependencies are required.

1. **Direct Browser Open**: Double-click `index.html` (or open it in any modern browser via `File -> Open File`).
2. **Local Web Server (Optional)**:
   ```bash
   npx serve .
   ```
   Then open the printed `localhost` URL in your browser.
