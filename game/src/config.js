// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

/** Seconds on the clock when a round starts; each level-up refills up to this, never past it. */
export const ROUND_SECONDS = 90;
export const LEVEL_BONUS_SECONDS = 6;
/** Words chained to earn a level. */
export const WORDS_PER_LEVEL = 6;
/** Shortest word the chain accepts. */
export const MIN_WORD = 3;
/** Longest word the input takes. */
export const MAX_WORD = 12;
/** Bonus for ending a word on a wild letter (q, x, z, j). */
export const WILD_BONUS = 25;
export const WILD_LETTERS = new Set(['q', 'x', 'z', 'j']);
/** Streak multiplier: +1 every STREAK_STEP chained words in a row. */
export const STREAK_STEP = 3;

/** The first word of every round; its last letter opens the chain. */
export const START_WORDS = ['planet', 'garden', 'silver', 'market', 'bridge', 'lantern', 'voyage', 'meadow'];

export const PALETTE = {
  backdrop: '#171310',
  paper: '#f7efdc',
  paperEdge: '#e5d9b8',
  ink: '#2b2118',
  muted: '#7a6a52',
  accent: '#0f766e',
  accentSoft: '#ccfbf1',
  gold: '#d97706',
  goldSoft: '#fef3c7',
  bad: '#b91c1c',
  badSoft: '#fee2e2',
  tile: '#fffaf0',
  tileEdge: '#d8c9a3',
  chain: '#92400e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordchain.best';
