// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh game: the autopilot types a real dictionary word the chain accepts, then lets
// the clock run, so the frame is what a short game really looks like and the same seed always
// gives the same frame.
import { STEP } from './config.js';
import { EVENT_OVER } from './game.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const PLAY_WORDS = 9;
const PLAY_SECONDS_PER_WORD = 3.5;
const END_MAX_WORDS = 200;

/** Let the clock run `seconds` in fixed steps, stopping early if the round ends. */
function runClock(game, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (game.step(STEP) & EVENT_OVER) return true;
  }
  return false;
}

/** Play `count` words with the autopilot, letting the clock run between them. */
function playWords(game, count, secondsPerWord) {
  for (let i = 0; i < count; i += 1) {
    const word = game.suggestWord();
    if (word === null) break;
    game.submit(word);
    if (runClock(game, secondsPerWord)) return true;
  }
  return game.state.over;
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  game.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 128 };
  }
  if (name === 'play') {
    playWords(game, PLAY_WORDS, PLAY_SECONDS_PER_WORD);
    return { screen: SCREEN_PLAY, best: 128 };
  }
  playWords(game, END_MAX_WORDS, 2.5);
  return { screen: SCREEN_OVER, best: Math.max(128, game.state.score) };
}
