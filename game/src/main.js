// Boot and the one loop: input is read every frame, the clock advances in fixed 1/60 s steps,
// and the renderer paints what is there. The game moves between four screens: title, play,
// paused and game over. Typing builds the word; ENTER chains it.
//
// ?seed=N fixes the opening word and the autopilot. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, MAX_WORD, ROUND_SECONDS, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, EVENT_INVALID, EVENT_LEVEL, EVENT_OVER, EVENT_VALID, EVENT_WILD } from './game.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

// Playtest hook: the CDP driver reads the screen and the state, and asks the real
// autopilot for a word it can type. Nothing in the game itself uses this.
let currentScreen = SCREEN_TITLE;
window.__wordgame = {
  game,
  suggest: () => game.suggestWord(),
  get screen() { return currentScreen; },
};

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game.state, scene.screen, scene.best, ROUND_SECONDS);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  const setScreen = (next) => { screen = next; currentScreen = next; };

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game.reset();
    accumulator = 0;
    setScreen(SCREEN_PLAY);
    announce(`Playing. Chain words for ${ROUND_SECONDS} seconds. First word must start with ${game.state.required.toUpperCase()}.`);
  }

  function endGame() {
    setScreen(SCREEN_OVER);
    audio.over();
    if (game.state.score > best) {
      best = game.state.score;
      saveBest(best);
    }
    announce(`Time! Score ${game.state.score}. ${game.state.words} words chained. Best ${best}.`);
  }

  function submitWord() {
    const word = game.state.input;
    if (word.length === 0) return;
    const events = game.submit(word);
    if (events & EVENT_VALID) {
      if (events & EVENT_WILD) audio.wild();
      else audio.good();
      if (events & EVENT_LEVEL) audio.level();
      announce(game.state.message);
    } else if (events & EVENT_INVALID) {
      audio.bad();
      announce(game.state.message);
    }
    game.state.input = '';
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_PLAY && event.code === 'Enter') submitWord();
      else if (screen === SCREEN_PAUSED && event.code === 'Enter') setScreen(SCREEN_PLAY);
      return;
    }
    if (event.code === 'KeyP' || event.code === 'Escape') {
      if (screen === SCREEN_PLAY) {
        setScreen(SCREEN_PAUSED);
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        setScreen(SCREEN_PLAY);
        announce('Playing.');
      }
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (event.code === 'Backspace') {
      event.preventDefault();
      game.state.input = game.state.input.slice(0, -1);
      return;
    }
    if (/^Key[A-Z]$/.test(event.code) && !event.repeat) {
      if (game.state.input.length < MAX_WORD) {
        game.state.input += event.code.slice(3).toLowerCase();
        audio.key();
      }
      event.preventDefault();
    }
  });
  canvas.addEventListener('pointerdown', () => {
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
  });

  function step() {
    const events = game.step(STEP);
    if (events & EVENT_OVER) endGame();
    else if (game.state.timeLeft <= 10 && Math.ceil(game.state.timeLeft) !== game.state.lastTickSecond) {
      game.state.lastTickSecond = Math.ceil(game.state.timeLeft);
      audio.tick();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game.state, screen, best, ROUND_SECONDS);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      setScreen(SCREEN_PAUSED);
      announce('Paused.');
    }
  });

  announce('Wordchain. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
