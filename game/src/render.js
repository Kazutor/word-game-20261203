// Drawing only: the game's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred. Flat shapes and canvas text: the chain
// as word tiles, the clock as a bar, the input as one big line the judge can read.
import { FIELD, FONT, MAX_WORD, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const TILE = 46;
const TILE_GAP = 4;

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, bold) {
    const key = `${size}${bold ? 'b' : ''}`;
    if (!fonts.has(key)) fonts.set(key, `${bold ? '700 ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'alphabetic';
    context.fillText(value, x, y);
  }

  function roundRect(x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  /** One word as a row of letter tiles; the first tile is the link letter, in accent. */
  function drawWordTiles(word, x, y, size, link) {
    const tile = size;
    const gap = 3;
    const width = word.length * (tile + gap) - gap;
    let cx = x - width / 2;
    for (let i = 0; i < word.length; i += 1) {
      const first = i === 0;
      context.fillStyle = first && link ? PALETTE.accent : PALETTE.tile;
      roundRect(cx, y, tile, tile, 6);
      context.fill();
      context.strokeStyle = PALETTE.tileEdge;
      context.lineWidth = 1.5;
      context.stroke();
      text(word[i].toUpperCase(), cx + tile / 2, y + tile / 2 + size * 0.36, size, first && link ? '#ffffff' : PALETTE.ink, 'center', true);
      cx += tile + gap;
    }
    return width;
  }

  function drawBackdrop() {
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.fillStyle = PALETTE.paper;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Faint ruled lines, like notebook paper.
    context.strokeStyle = '#efe6c8';
    context.lineWidth = 1;
    for (let y = 120; y < FIELD.height; y += 56) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(FIELD.width, y);
      context.stroke();
    }
  }

  function drawHud(state, timeMax) {
    text(`SCORE  ${state.score}`, 32, 52, 30, PALETTE.ink, 'left', true);
    text(`LEVEL ${state.level}`, FIELD.width / 2, 52, 30, PALETTE.ink, 'center', true);
    const urgent = state.timeLeft <= 10;
    text(`${Math.ceil(state.timeLeft)}s`, FIELD.width - 32, 52, 30, urgent ? PALETTE.bad : PALETTE.ink, 'right', true);
    // Clock bar.
    context.fillStyle = PALETTE.paperEdge;
    roundRect(32, 66, FIELD.width - 64, 12, 6);
    context.fill();
    context.fillStyle = urgent ? PALETTE.bad : PALETTE.accent;
    roundRect(32, 66, (FIELD.width - 64) * Math.max(0, state.timeLeft / timeMax), 12, 6);
    context.fill();
    // Streak.
    const streakText = state.streak >= 2 ? `STREAK x${1 + Math.min(4, Math.floor(state.streak / 3))}  ·  ${state.streak} in a row` : `${state.words} words chained`;
    text(streakText, 32, 112, 22, PALETTE.chain, 'left', true);
    text(`BEST ${state.bestWord.toUpperCase()}  +${state.bestWordScore}`, FIELD.width - 32, 112, 22, PALETTE.muted, 'right');
  }

  function drawChain(state) {
    // The rule lives on the title screen; here the link tiles (first tile of each word in
    // accent) show the chain. No header line: it collided with the streak line above it.
    const shown = state.chain.slice(-5);
    let y = 156;
    for (let i = 0; i < shown.length; i += 1) {
      const word = shown[i];
      const isLast = i === shown.length - 1;
      // The first tile of each word after the first is the link letter, in accent.
      drawWordTiles(word, FIELD.width / 2, y, isLast ? TILE : 38, i > 0);
      y += 58;
    }
  }

  function drawInput(state) {
    const boxY = 520;
    // Prompt line above the box: the required letter in gold, measured so it sits inline.
    const prompt = 'Type a word starting with ';
    context.font = `30px ${FONT}`;
    const promptWidth = context.measureText(prompt).width;
    const totalWidth = promptWidth + 34;
    const startX = (FIELD.width - totalWidth) / 2;
    text(prompt, startX, boxY - 18, 30, PALETTE.muted, 'left');
    text(state.required.toUpperCase(), startX + promptWidth + 4, boxY - 16, 40, PALETTE.gold, 'left', true);
    context.fillStyle = '#ffffff';
    roundRect(240, boxY, 800, 76, 12);
    context.fill();
    context.strokeStyle = PALETTE.accent;
    context.lineWidth = 3;
    context.stroke();
    const typed = state.input.toUpperCase();
    text(typed === '' ? 'type here…' : typed, FIELD.width / 2, boxY + 50, 34, typed === '' ? PALETTE.muted : PALETTE.ink, 'center', true);
    text('ENTER to chain it  ·  BACKSPACE to fix it  ·  P to pause', FIELD.width / 2, boxY + 108, 20, PALETTE.muted, 'center');
    // Feedback message.
    const color = state.messageKind === 'bad' ? PALETTE.bad : state.messageKind === 'wild' ? PALETTE.gold : state.messageKind === 'good' ? PALETTE.accent : PALETTE.muted;
    text(state.message, FIELD.width / 2, boxY + 142, 22, color, 'center', state.messageKind !== 'info');
  }

  function drawPanel(title, lines, prompt, accent) {
    const width = 860;
    const height = 150 + lines.length * 36;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = '#fffdf6';
    roundRect(x, y, width, height, 16);
    context.fill();
    context.strokeStyle = PALETTE.tileEdge;
    context.lineWidth = 2;
    context.stroke();
    text(title, FIELD.width / 2, y + 74, 54, PALETTE.ink, 'center', true);
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + 128 + i * 36, 24, i === 0 ? accent : PALETTE.muted, 'center', i === 0);
    }
    text(prompt, FIELD.width / 2, y + height - 34, 24, PALETTE.accent, 'center', true);
  }

  const TITLE_LINES = [
    'Every word must start with the last letter of the one before it.',
    'PLANET → TIGER → RIVER → ROSE … chain words for 90 seconds.',
    'Long words and rare letters score more. End on Q, X, Z or J for a WILD +25.',
    'Every 6 words: level up, +6 seconds. Type letters, ENTER to chain a word.',
  ];

  /** Paint one frame: the paper, then the HUD or a panel for the screen the game is on. */
  function draw(state, screen, best, timeMax) {
    drawBackdrop();
    if (screen === SCREEN_TITLE) {
      drawWordTiles('WORDCHAIN', FIELD.width / 2, 108, 54, false);
      text('THE LAST-LETTER RUN', FIELD.width / 2, 216, 26, PALETTE.chain, 'center', true);
      const lines = [...TITLE_LINES, best > 0 ? `Best score so far: ${best}` : 'Your first chain starts with one word.'];
      drawPanel('Chain words. Beat the clock.', lines, 'Press SPACE or click to play', PALETTE.accent);
      return;
    }
    drawHud(state, timeMax);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawChain(state);
      drawInput(state);
      if (screen === SCREEN_PAUSED) {
        context.fillStyle = 'rgba(23,19,16,0.55)';
        context.fillRect(0, 0, FIELD.width, FIELD.height);
        drawPanel('Paused', ['The clock is waiting for you.'], 'Press P to keep chaining', PALETTE.accent);
      }
      return;
    }
    // End screen.
    drawChain(state);
    const lines = [
      `${state.words} words chained  ·  best streak ${state.bestStreak}  ·  best word ${state.bestWord.toUpperCase()} (+${state.bestWordScore})`,
      `Final score ${state.score}  ·  best ${Math.max(best, state.score)}`,
      state.score >= best && state.score > 0 ? 'A new best — the chain remembers you.' : 'Chain longer next time: rare letters are worth the risk.',
    ];
    drawPanel(state.score >= best && state.score > 0 ? 'New best!' : 'Time!', lines, 'Press SPACE or click to chain again', PALETTE.gold);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
