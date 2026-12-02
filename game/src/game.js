// The rules of WORDCHAIN, with no drawing and no browser in it: the chain, the clock, the
// score and the streak. step() advances the clock one fixed step; submit() judges one typed
// word and returns what happened, so the caller can react (sound, announcement) without the
// world knowing about screens. Nothing here allocates after createGame returns.
import {
  LEVEL_BONUS_SECONDS, MAX_WORD, MIN_WORD, ROUND_SECONDS, START_WORDS, STREAK_STEP,
  WILD_BONUS, WILD_LETTERS, WORDS_PER_LEVEL,
} from './config.js';
import { BY_FIRST, WORD_SET, wordValue } from './words.js';

export const EVENT_VALID = 1;
export const EVENT_INVALID = 2;
export const EVENT_LEVEL = 4;
export const EVENT_WILD = 8;
export const EVENT_OVER = 16;

export const REASON_SHORT = 'short';
export const REASON_LETTER = 'letter';
export const REASON_UNKNOWN = 'unknown';
export const REASON_USED = 'used';

export function createGame(random) {
  const state = {
    chain: [], used: new Set(), input: '', required: '', score: 0, streak: 0, bestStreak: 0,
    level: 1, timeLeft: ROUND_SECONDS, elapsed: 0, words: 0, bestWord: '', bestWordScore: 0,
    message: '', messageKind: '', lastGain: 0, over: false, lastTickSecond: -1,
  };

  function reset() {
    state.chain = [];
    state.used = new Set();
    state.input = '';
    const start = START_WORDS[Math.floor(random() * START_WORDS.length)];
    state.chain.push(start);
    state.used.add(start);
    state.required = start[start.length - 1];
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.level = 1;
    state.timeLeft = ROUND_SECONDS;
    state.elapsed = 0;
    state.words = 0;
    state.bestWord = start;
    state.bestWordScore = wordValue(start);
    state.message = `The chain opens with ${start.toUpperCase()} — your word must start with ${state.required.toUpperCase()}.`;
    state.messageKind = 'info';
    state.lastGain = 0;
    state.over = false;
    state.lastTickSecond = -1;
  }

  /** The streak multiplier: +1 every STREAK_STEP chained words in a row, at most x5. */
  function multiplier() {
    return 1 + Math.min(4, Math.floor(state.streak / STREAK_STEP));
  }

  /**
   * Judge one typed word. Returns an event mask and sets state.message to the feedback the
   * player reads. A valid word joins the chain and scores letter value + length bonus, times
   * the streak multiplier, plus WILD_BONUS when it ends on q, x, z or j.
   */
  function submit(raw) {
    const word = raw.trim().toLowerCase();
    if (word.length < MIN_WORD) {
      state.message = `"${raw.toUpperCase()}" is too short — words need ${MIN_WORD} letters or more.`;
      state.messageKind = 'bad';
      state.streak = 0;
      return EVENT_INVALID;
    }
    if (word[0] !== state.required) {
      state.message = `"${raw.toUpperCase()}" must start with ${state.required.toUpperCase()} — the last letter of ${state.chain[state.chain.length - 1].toUpperCase()}.`;
      state.messageKind = 'bad';
      state.streak = 0;
      return EVENT_INVALID;
    }
    if (!WORD_SET.has(word)) {
      state.message = `"${raw.toUpperCase()}" is not in this game's dictionary — try another ${state.required.toUpperCase()} word.`;
      state.messageKind = 'bad';
      state.streak = 0;
      return EVENT_INVALID;
    }
    if (state.used.has(word)) {
      state.message = `"${raw.toUpperCase()}" is already in the chain — no repeats.`;
      state.messageKind = 'bad';
      state.streak = 0;
      return EVENT_INVALID;
    }
    const wild = WILD_LETTERS.has(word[word.length - 1]);
    const gain = (wordValue(word) + (word.length - 2) * 2) * multiplier() + (wild ? WILD_BONUS : 0);
    state.chain.push(word);
    state.used.add(word);
    state.required = word[word.length - 1];
    state.score += gain;
    state.lastGain = gain;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.words += 1;
    if (gain > state.bestWordScore) {
      state.bestWord = word;
      state.bestWordScore = gain;
    }
    let events = EVENT_VALID;
    if (wild) {
      state.message = `WILD! "${word.toUpperCase()}" ends on ${word[word.length - 1].toUpperCase()} — +${WILD_BONUS} bonus. Next: ${state.required.toUpperCase()}.`;
      state.messageKind = 'wild';
      events |= EVENT_WILD;
    } else {
      state.message = `"${word.toUpperCase()}" joins the chain — +${gain} points. Next word starts with ${state.required.toUpperCase()}.`;
      state.messageKind = 'good';
    }
    if (state.words % WORDS_PER_LEVEL === 0) {
      state.level += 1;
      // A level refills the clock toward the round's length, never past it: no endless round.
      state.timeLeft = Math.min(ROUND_SECONDS, state.timeLeft + LEVEL_BONUS_SECONDS);
      state.message += ` Level ${state.level} — +${LEVEL_BONUS_SECONDS}s on the clock!`;
      events |= EVENT_LEVEL;
    }
    state.input = '';
    return events;
  }

  /** One fixed step: the clock runs down; at zero the round is over. Returns an event mask. */
  function step(dt) {
    if (state.over) return 0;
    state.elapsed += dt;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      return EVENT_OVER;
    }
    return 0;
  }

  /** A word the autopilot (and the shot stager) can play next: a fresh dictionary word. */
  function suggestWord() {
    const pool = BY_FIRST.get(state.required) ?? [];
    const fresh = pool.filter((w) => !state.used.has(w) && w.length >= MIN_WORD && w.length <= 8);
    if (fresh.length === 0) return null;
    return fresh[Math.floor(random() * fresh.length)];
  }

  reset();
  return { state, reset, submit, step, suggestWord, multiplier };
}
