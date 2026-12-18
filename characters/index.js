// Character library: every series and episode takes its cast from here.
import kito from './kito.js'; import boss from './boss.js'; import sales from './sales.js'; import narrator from './narrator.js'; import sophie from './sophie.js';
import alto from './alto.js'; import gio from './gio.js'; import nina from './nina.js'; import night from './night.js';
export const CHARACTERS = { kito, boss, sales, sophie, narr: narrator, alto, gio, nina, night };
export const cast = (...names) => Object.fromEntries(names.map(n => [n, CHARACTERS[n].look]));
