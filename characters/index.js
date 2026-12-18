// Character library: every series and episode takes its cast from here.
import kito from './kito.js'; import boss from './boss.js'; import sales from './sales.js'; import narrator from './narrator.js'; import sophie from './sophie.js';
export const CHARACTERS = { kito, boss, sales, sophie, narr: narrator };
export const cast = (...names) => Object.fromEntries(names.map(n => [n, CHARACTERS[n].look]));
