---
description: >
  Build a simple browser game (HTML/CSS/JS, no frameworks, no build tools) that runs by opening index.html.
  Supports educational games, quizzes, puzzles, simulations, and arcade-style games.
  Uses a proven multi-level architecture with state machine, inline SVG graphics, drag-and-drop,
  matching, multiple choice, item selection, and simulator mechanics.
  Trigger on: "make a game", "build a game", "create a game", "browser game", "educational game",
  "quiz game", "HTML game", "simple game", "Flash-like game", "Java-style game", /game-builder.
---

# Browser Game Builder

You are building a simple, self-contained browser game. Follow this architecture exactly.

## Step 1: Gather Requirements

Before writing code, determine:
- **Topic/subject** — what the game is about
- **Target audience** — grade level, age range
- **Language** — all UI text in this language
- **Number of levels** — default 5
- **Mechanics per level** — pick from the catalog below

## Step 2: File Structure

Create exactly 3 files in the project root:

```
index.html   — page structure, game container, hidden inline SVG assets
styles.css   — all visual theming, CSS custom properties, animations
game.js      — all game logic inside a single IIFE
```

**Zero external dependencies.** No CDNs, no libraries, no build tools. Opens from `file://`.

## Step 3: Architecture — State Machine

The game uses a finite state machine with screen-based navigation:

```
TITLE → SELECT → INTRO → PLAY → DONE → DIPLOMA/VICTORY
```

Each transition clears the game area and renders a new screen:

```javascript
(function() {
  'use strict';
  // DATA at top (questions, answers, labels — pure objects)
  // STATE object (screen, level, scores, stars, unlocked, transient per-level state)
  // HELPERS (element creation, SVG cloning, sound, scoring, typewriter, confetti)
  // PERSISTENCE (localStorage save/load/reset)
  // NAVIGATION (go() function that clears area, calls render function, updates bar/nav)
  // SCREEN RENDERERS (renderTitle, renderSelect, renderIntro, renderPlay, renderDone, renderDiploma)
  // LEVEL RENDERERS (renderL1..renderLN — called by renderPlay based on current level)
  // LEVEL COMPLETE (finishLevel — calculates stars, saves, transitions to DONE)
  // RESPONSIVE (transform: scale on game-wrapper for < 820px)
  // INIT (DOMContentLoaded — load progress, set up mute button, resize listener, go('TITLE'))
})();
```

## Step 4: Game Area

Fixed dimensions: **820×520px** game area inside a wrapper with:
- **Top bar**: star display (3 milestone stars), game title, score counter, mute button
- **Game area**: 820×520 relative-positioned container with `overflow: hidden`
- **Level nav**: row of circular numbered buttons (locked/unlocked/current/completed states)

Responsive: on viewports < 840px, scale the wrapper with `transform: scale(viewportWidth / 840)`.

## Step 5: Visual Design System

Use CSS custom properties on `:root` for easy theme swapping:

```css
:root {
  --bg-cream: #FFF8E7;       /* or any background */
  --accent-teal: #00BFA6;    /* primary accent */
  --accent-orange: #FF7043;  /* secondary accent */
  --accent-purple: #AB47BC;  /* tertiary accent */
  --success: #4CAF50;        /* correct */
  --error: #EF5350;          /* incorrect */
  --panel-white: #FFFFFF;
  --text-dark: #333333;
  --text-light: #FFFFFF;
}
```

**Required CSS classes:**
- `.btn` `.btn-primary` `.btn-success` `.btn-danger` `.btn-orange` `.btn-small` `.btn-large`
- `.card` `.card-question` `.card-correct` `.card-incorrect`
- `.title-screen` `.level-select` `.level-grid` `.level-card` `.level-card.locked`
- `.progress-bar` `.progress-fill`
- `.stars-result` `.star-big` `.star-big.earned`
- `.diploma`

**Required animations:**
- `bob` — idle float for mascot
- `bounce` — correct answer celebration
- `shake` — wrong answer feedback
- `slideInRight` — card entrance
- `fadeIn` / `fadeInScale` — general appearance
- `confettiFall` — victory confetti particles
- `scatterGlow` — particle effects (simulators)
- `drawLine` — connection line animation (matching games)

## Step 6: Available Game Mechanics

Pick mechanics per level. Each is a proven pattern:

### True/False Quiz
Statement card + two buttons (True/False or Verdadero/Falso). Immediate feedback with explanation text. Points per correct answer.

### Multiple Choice
Question text + 3-4 option divs (`.mc-option`). Click selects. Correct gets `.correct` class, wrong gets `.wrong`. All options disabled after answer.

### Drag-and-Drop Labeling
Draggable labels (`.draggable`) + drop zones (`.drop-zone`). Use `mousedown/mousemove/mouseup` + `touchstart/touchmove/touchend` (NOT HTML5 drag API). On drop: hit-test center point against zone bounds. Correct → snap into zone (`.filled`). Wrong → shake zone (`.wrong`), return to origin. Multiple rounds supported.

### Matching/Connection
Three columns of clickable cards (`.match-card`). Flow: click source → click target → validate. Correct → both get `.matched` class, draw SVG line. Wrong → shake + red flash. Track connections in state. Can be multi-step (source → middle → right column).

### Item Selection / Recipe Builder
Grid of clickable item cards (`.ingredient-card`). Correct items get `.selected` class + added to collection. Wrong items get `.wrong-pick` class + bounce animation + temporary error message overlay. Progress bar tracks correct selections. Triggers next phase when all correct items found.

### Interactive Simulator
Custom scene (e.g., dark room, lab, outdoor). Clickable elements trigger animations and visual effects (CSS beams, particles, color changes). After exploration phase → classification phase (label what you observed) → final question.

### Bonus Questions
Multiple choice that appears after completing a main mechanic. Adds extra points.

## Step 7: Mascot Pattern

Create a themed inline SVG mascot:
- Simple shapes (paths, circles, ellipses) — no external images
- Two mouth variants: happy (shown by default) and sad (hidden)
- Bobbing idle animation via CSS class `.title-mascot`
- Appears on intro screens, level complete, and diploma
- Speech bubble with typewriter text effect for introductions

**Adapt the mascot to the game's theme** (a droplet for chemistry, a rocket for space, a musical note for music, a calculator for math, etc.).

## Step 8: Inline SVG Assets

All illustrations go in a hidden container in `index.html`:

```html
<div id="svg-assets" style="display:none">
  <svg id="asset-mascot" viewBox="...">...</svg>
  <svg id="asset-item1" viewBox="...">...</svg>
  <!-- more assets -->
</div>
```

Clone with helper:
```javascript
function cloneSVG(id, w, h) {
  var a = document.getElementById(id);
  if (!a) return document.createElement('span');
  var c = a.cloneNode(true);
  c.removeAttribute('id');
  c.style.display = 'block';
  if (w) c.setAttribute('width', w);
  if (h) c.setAttribute('height', h);
  return c;
}
```

Create SVG assets relevant to the game's topic. Keep them simple: basic shapes, gradients, text labels.

## Step 9: Scoring & Progression

- Each level scores out of a max (e.g., 100 or 150). Normalize for star calculation.
- **Stars**: ≥90% = 3★, ≥60% = 2★, ≥20% = 1★, <20% = 0★
- **Unlocking**: Level N+1 unlocks when level N earns ≥1★
- **Persistence**: Save `{scores, stars, unlocked, total}` to localStorage
- **Feedback messages**: Encouraging messages per star tier (in the game's language)
- **Diploma/Victory screen**: Shows total stars (out of 15 for 5 levels), total score, confetti animation

## Step 10: Audio

Programmatic Web Audio API beeps — no audio files:

```javascript
function snd(type) {
  if (muted) return;
  try {
    var c = new (window.AudioContext || window.webkitAudioContext)();
    var o = c.createOscillator(), g = c.createGain();
    g.gain.value = 0.12; o.connect(g); g.connect(c.destination);
    // 'ok' = 880Hz sine 0.2s, 'no' = 220Hz sawtooth 0.3s,
    // 'win' = ascending arpeggio, 'cl' = 660Hz sine 0.08s
    // ...
  } catch(e) {}
}
```

Include a mute toggle button (♪) in the top bar.

## Step 11: Data Separation

All game content goes in pure data objects at the top of `game.js`:

```javascript
var LEVEL_NAMES = ['Level 1 Name', 'Level 2 Name', ...];
var LEVEL1_QUESTIONS = [{ text: '...', answer: true, explanation: '...' }, ...];
var LEVEL2_DATA = { ... };
// etc.
```

Rendering functions reference these objects. To make a new game on a different topic, you change the data and SVG assets — the rendering logic stays the same.

## Reference Implementation

The Coloides en Acción game in this repository (`index.html`, `styles.css`, `game.js`) is the reference implementation of this architecture. Study it for:
- State machine pattern and screen transitions (`game.js` `go()` function)
- Drag-and-drop system (`game.js` `initDrag()` function)
- Matching game flow (`game.js` `renderL3()`)
- Recipe builder pattern (`game.js` `renderL4()`)
- Simulator with visual effects (`game.js` `renderL5()`, `showBeam()`)
- Complete CSS design system (`styles.css`)
- SVG asset organization (`index.html` `#svg-assets`)
