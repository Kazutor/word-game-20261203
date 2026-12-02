// WebAudio sound effects, synthesised with oscillators: no audio files, no network.
// Every sound is a short envelope so a fast player never stacks noise.
export function createAudio() {
  let context = null;
  let enabled = true;

  function ctx() {
    if (context === null) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        context = new AC();
      } catch {
        return null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(freq, when, dur, type, vol) {
    const c = ctx();
    if (c === null || !enabled) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = c.currentTime + when;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  return {
    /** A soft click for each typed letter. */
    key() { tone(660, 0, 0.05, 'sine', 0.08); },
    /** A rising two-note chime for a word that joins the chain. */
    good() { tone(523, 0, 0.12, 'sine', 0.16); tone(784, 0.07, 0.18, 'sine', 0.16); },
    /** A bright arpeggio for a wild-letter word. */
    wild() { tone(523, 0, 0.1, 'triangle', 0.16); tone(659, 0.06, 0.1, 'triangle', 0.16); tone(988, 0.12, 0.22, 'triangle', 0.18); },
    /** A low buzz for a rejected word. */
    bad() { tone(160, 0, 0.18, 'sawtooth', 0.1); },
    /** A short fanfare for a level-up. */
    level() { tone(392, 0, 0.1, 'triangle', 0.16); tone(523, 0.08, 0.1, 'triangle', 0.16); tone(659, 0.16, 0.2, 'triangle', 0.18); },
    /** A tick when the clock runs under ten seconds. */
    tick() { tone(880, 0, 0.05, 'square', 0.05); },
    /** A falling phrase for the end of a round. */
    over() { tone(392, 0, 0.2, 'sine', 0.14); tone(330, 0.15, 0.2, 'sine', 0.14); tone(262, 0.3, 0.35, 'sine', 0.14); },
    toggle() { enabled = !enabled; return enabled; },
  };
}
