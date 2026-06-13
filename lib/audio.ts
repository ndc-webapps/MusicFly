// Module-level holder for the single root <audio> element so the player store
// can issue imperative commands (seek, etc.) from anywhere.
let _el: HTMLAudioElement | null = null;

export const audio = {
  get el() {
    return _el;
  },
  set(el: HTMLAudioElement | null) {
    _el = el;
  },
};
