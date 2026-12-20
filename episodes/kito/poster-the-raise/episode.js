// Poster still for "The Raise": Kito by his new car, hands on his head — NOOOO!
import { cast } from '../../../characters/index.js';
export default {
  id: 'kito/poster-the-raise', title: 'KITO — The Raise (poster)',
  captions: 'chunks',
  look: { bloom: 0, lift: 0, noDof: true, noFog: true, sat: 1.25, vig: 0.22, grain: 0, exposure: { street: 1.12 }, env: 1.3, warm: { street: 0.2 } },
  cast: cast('kito'),
  dialogue: {}, cards: {},
  shots: [
    { dur: 2, set: 'street', amb: 'none',
      cam: { p: [1.5, 1.05, -5.6], l: [0.6, 1.18, -0.9], fov: 37, shake: 0 },
      do: { kito: [[0, { place: [0.9, 0, -1.55, 0], pose: 'handsOnHead', expr: 'devastated', look: null, headPitch: 0.35,
        eyeOpen: 1.45, browUp: 1, browSad: 1.2, jaw: 2.1, smile: -0.5, mustDroop: 1, sweat: 1, tears: 1, b: 0 }]] } },
  ],
};
