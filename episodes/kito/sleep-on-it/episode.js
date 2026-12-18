// KITO — Episode 2: "Sleep On It". Kito comes home in the car he bought with a raise he never got,
// and meets his sarcastic wife Sophie. Template: episodes/kito/the-raise (2D cutouts in a bright 3D world).
//   say: [offset, lineId]   do: { actor: [[offset, {place, pose, expr, look, ...}]] }   fx: [offset, 'kind:name', arg]
//   new fx here: 'drive:x0>x1' (car rolls and brakes, arg = seconds), 'lights:1|0', 'curtain:0..1' (arg = seconds)
//   new shot keys: tint (color multiplied on the cutouts), glass (car window opacity), page (contract page on the table)
import { cast } from '../../../characters/index.js';
const PI = Math.PI, H = PI / 2;
const CARP = [-1.6, 0, 4.25];                          // Kito's car (see HOME in engine/sets.js)
const SEAT = [CARP[0] - 0.3, 0, CARP[2] - 0.4, H];      // driver's seat
const KOUT = [-0.65, 0.14, 2.7, 0], SOUT = [-2.15, 0.14, 2.55, 0];   // on the sidewalk next to the car
const KIN = [-2.1, 0, -2.45, 0], SIN = [-3.0, 0, -2.65, 0];         // in the living room
const WARM = '#fff1e2', NIGHT = '#c9d1ee', WIN = [-2.55, 0, -0.75, 0];

export default {
  id: 'kito/sleep-on-it',
  title: 'KITO — Sleep On It',
  captions: 'chunks',
  musicVol: 0.5, duck: 0.55,
  autoFit: true,
  sets: ['home'],
  look: { bloom: 0, lift: 0, noDof: true, noFog: true, grain: 0, sat: 1.2, vig: 0.1, exposure: { home: 1.0 }, env: 1.3, warm: { home: 0.05 } },
  cast: cast('kito', 'sophie'),
  dialogue: {
    N1: { who: 'narr', en: 'Kito spent his first night with the new car… in the new car.', ka: 'ახალ მანქანასთან პირველი ღამე კიტომ… მანქანაშივე გაატარა.' },
    N2: { who: 'narr', en: 'Forty minutes earlier.', ka: 'ორმოცი წუთით ადრე.', nocap: true },
    K1: { who: 'kito', en: 'Honey, I have good news… and bad news.', ka: 'საყვარელო, კარგი ამბავი მაქვს… და ცუდიც.' },
    N3: { who: 'narr', en: 'Kito had a plan. Say nothing. Smile a lot.', ka: 'კიტოს გეგმა ჰქონდა: არაფერი თქვას. ბევრი იღიმოს.' },
    S1: { who: 'sophie', en: 'Nice car. Whose is it?', ka: 'ლამაზი მანქანაა. ვისია?' },
    K3: { who: 'kito', en: 'Ours!', ka: 'ჩვენი!' },
    S2: { who: 'sophie', en: 'Ours. How lovely.', ka: 'ჩვენი. რა საყვარელია.' },
    S3: { who: 'sophie', en: 'And how are we paying for it?', ka: 'და რით ვიხდით ამას?' },
    K4: { who: 'kito', en: 'With my raise!', ka: 'ჩემი ხელფასის მატებით!' },
    S4: { who: 'sophie', en: 'You got a raise?', ka: 'ხელფასი მოგიმატეს?' },
    K5: { who: 'kito', en: 'Kind of.', ka: 'რაღაცნაირად.' },
    S5: { who: 'sophie', en: 'Kind of?', ka: 'რაღაცნაირად?' },
    K6: { who: 'kito', en: 'I had it for about three hours.', ka: 'დაახლოებით სამი საათი მქონდა.' },
    N4: { who: 'narr', en: "Some men lie badly. Kito doesn't lie at all.", ka: 'ზოგი კაცი ცუდად იტყუება. კიტო საერთოდ ვერ იტყუება.' },
    S6: { who: 'sophie', en: 'Seventy-two payments?', ka: 'სამოცდათორმეტი გადასახადი?' },
    K7: { who: 'kito', en: "It's only six years!", ka: 'სულ რაღაც ექვსი წელია!' },
    S7: { who: 'sophie', en: 'In six years… this car will need a new car.', ka: 'ექვს წელში ამ მანქანას თავად დასჭირდება ახალი მანქანა.' },
    S8: { who: 'sophie', en: 'Did you read page two?', ka: 'მეორე გვერდი წაიკითხე?' },
    K8: { who: 'kito', en: "There's a page two?", ka: 'მეორე გვერდიც არის?' },
    N5: { who: 'narr', en: 'There was. And a page three.', ka: 'იყო. და მესამეც.' },
    K9: { who: 'kito', en: 'Let me explain. Technically, I received a raise.', ka: 'აგიხსნი. ტექნიკურად, ხელფასი მომიმატეს.' },
    S9: { who: 'sophie', en: 'Well, technically… you can sleep on it.', ka: 'ჰოდა, ტექნიკურად… შეგიძლია ამაზე ღამე გაათიო.' },
    K10: { who: 'kito', en: 'In the car?', ka: 'მანქანაში?' },
    S11: { who: 'sophie', en: "It's ours… remember?", ka: 'ჩვენია, ხომ გახსოვს?' },
  },
  cards: {
    time: { style: 'time', en: '40 MINUTES EARLIER', ka: '40 წუთით ადრე', dur: 1.8 },
    final: { style: 'final', en: 'BIG DECISIONS? ASK YOUR WIFE FIRST. ASK THE BANK SECOND.', ka: 'დიდი გადაწყვეტილება? ჯერ ცოლს ჰკითხე. მერე — ბანკს.', dur: 4.0 },
  },
  shots: [
    // ================= COLD OPEN — Kito asleep in his new car (flash-forward)
    { dur: 2.4, set: 'home', amb: 'night', glass: 0.3,
      cam: { p: [4.6, 3.3, 11.8], p2: [2.7, 2.3, 9.2], l: [-1.8, 1.2, 2.6], fov: 40, shake: 0.4 },
      do: {
        kito: [[0, { place: SEAT, pose: 'sleepCar', expr: 'asleep', headRoll: 0.28, look: null, nudge: 0 }]],
        sophie: [[0, { place: WIN, pose: 'holdMug', expr: 'deadpan', look: [-1.9, 1.2, 4.0] }]],
      },
      say: [[0.1, 'N1']], fx: [[0, 'music:brightSoft', 0.6], [0, 'sfx:crickets', 7], [1.4, 'sfx:dog'], [0, 'curtain:0', 0.01]] },
    { dur: 1.9, set: 'home', amb: 'night', glass: 0.12,
      cam: { obj: 'car', p: [-0.15, 1.2, 2.1], p2: [-0.18, 1.18, 1.85], l: [-0.32, 1.08, -0.4], fov: 38 },
      do: { kito: [[0, { headRoll: 0.28 }], [1.25, { expr: 'asleep', eyeL: 1, eyeR: 0, eyeOpen: 0.85, b: 0.15 }], [1.3, { look: [-2.55, 1.6, 0] }]] } },
    { dur: 2.0, set: 'home', amb: 'night', tint: '#f3e3cf',
      cam: { p: [-1.9, 1.38, 3.0], p2: [-1.95, 1.42, 2.75], l: [-2.55, 1.5, -0.5], fov: 32 },
      do: { sophie: [[0.2, { pose: 'sipMug', b: 0.4 }], [1.0, { pose: 'holdMug', b: 0.35 }], [1.05, { expr: 'unimpressed', b: 0.3 }]] },
      fx: [[0.45, 'sfx:sip'], [1.15, 'curtain:1', 0.8], [1.35, 'music:sting']] },

    // ================= 40 MINUTES EARLIER — he drives home, rehearsing
    { dur: 2.2, set: 'home', amb: 'night', hide: ['kito', 'sophie'],
      cam: { p: [3.4, 1.15, 8.6], p2: [3.1, 1.1, 8.3], l: [-2.6, 0.75, 4.2], fov: 42, shake: 0.3 },
      say: [[0.2, 'N2']],
      fx: [[0, 'flash', 0.3], [0, 'sfx:whoosh'], [0.05, 'card:time'], [0, 'lights:1'], [0, 'drive:-13>0', 2.4], [0, 'sfx:engine', 2.6], [1.7, 'sfx:brake'], [0, 'curtain:0', 0.01], [0.3, 'music:bright', 0.8]] },
    { dur: 2.9, set: 'home', interior: true, amb: 'car',
      cam: { obj: 'car', p: [0.4, 1.22, 0.6], p2: [0.34, 1.22, 0.52], l: [-0.3, 1.1, -0.4], fov: 50 },
      do: {
        kito: [[0, { place: SEAT, pose: 'mirror', expr: 'hopeful', headRoll: 0, eyeL: 1, eyeR: 1, look: [CARP[0] + 0.3, 1.45, CARP[2]], nudge: 0.35 }], [1.4, { expr: 'nervous', b: 0.3 }], [2.3, { expr: 'worried', b: 0.3 }]],
        sophie: [[0, { place: WIN, pose: 'holdMug', expr: 'deadpan' }]],
      },
      say: [[0.15, 'K1']], fx: [[0, 'lights:0'], [0.05, 'sfx:cardoor']] },
    { dur: 3.2, set: 'home', interior: true, amb: 'car',   // rehearsing the smile in the rear-view mirror
      cam: { obj: 'car', p: [0.3, 1.42, -0.02], p2: [0.27, 1.41, -0.06], l: [-0.35, 1.15, -0.4], fov: 56 },
      do: { kito: [[0, { pose: 'drive', expr: 'neutral', look: 'cam' }], [1.45, { expr: 'grin', sparkle: 1, b: 0.25 }], [2.4, { expr: 'proud', b: 0.3 }]] },
      say: [[0.1, 'N3']], fx: [[1.45, 'sfx:sparkle']] },
    { dur: 1.4, set: 'home', interior: true, amb: 'car',   // ...and Sophie is right there
      cam: { obj: 'car', p: [0.45, 1.24, 0.62], p2: [0.4, 1.24, 0.56], l: [-0.35, 1.2, -0.55], fov: 50, ease: 'out' },
      do: {
        kito: [[0, { expr: 'proud', sparkle: 0, look: [5, 1.3, CARP[2]] }], [0.5, { look: [-1.95, 1.65, 2.9], b: 0.25 }], [0.7, { expr: 'frozen', b: 0.12, sweat: 1 }]],
        sophie: [[0, { place: [-1.95, 0.14, 2.9, 0], pose: 'armsCrossed', expr: 'deadpan', look: 'kito' }]],
      },
      fx: [[0.7, 'sfx:scratch'], [0.7, 'music:none']] },
    { dur: 1.75, set: 'home', amb: 'night', hide: ['kito'],
      cam: { rel: 'sophie', p: [0.2, -0.3, 0.4], p2: [0.18, -0.29, 0.37], l: [0, -0.02, 0], fov: 72 },
      do: { sophie: [[0, { look: 'cam' }], [1.0, { expr: 'sarcastic', b: 0.3 }]] },
      say: [[0.15, 'S1']] },

    // ================= OURS! — on the sidewalk
    { dur: 0.9, set: 'home', amb: 'night',
      cam: { p: [-0.25, 1.5, 1.2], p2: [-0.3, 1.5, 1.35], l: [-0.62, 1.48, 2.7], fov: 40 },
      do: {
        kito: [[0, { place: KOUT, pose: 'shrug', expr: 'grin', sweat: 0, look: 'sophie', nudge: 0 }]],
        sophie: [[0, { place: SOUT, pose: 'armsCrossed', expr: 'deadpan', look: 'kito' }]],
      },
      say: [[0.15, 'K3']], fx: [[0, 'sfx:cardoor'], [0.15, 'music:bright', 1]] },
    { dur: 3.3, set: 'home', amb: 'night',
      cam: { p: [-1.85, 1.6, 1.0], p2: [-1.9, 1.62, 1.25], l: [-2.15, 1.58, 2.55], fov: 40 },
      do: { sophie: [[0, { expr: 'deadpan' }], [0.2, { expr: 'sarcastic', b: 0.4 }], [1.6, { expr: 'oneBrow', b: 0.25 }]] },
      say: [[0.15, 'S2'], [1.5, 'S3']], fx: [[1.55, 'music:awkward']] },
    { dur: 1.1, set: 'home', amb: 'night',
      cam: { p: [-0.3, 1.52, 1.25], p2: [-0.34, 1.52, 1.4], l: [-0.65, 1.5, 2.7], fov: 40 },
      do: { kito: [[0, { pose: 'standProud', expr: 'proud', sparkle: 1 }]] },
      say: [[0.1, 'K4']], fx: [[0.1, 'sfx:sparkle']] },
    { dur: 1.35, set: 'home', amb: 'night',
      cam: { p: [-1.85, 1.6, 1.15], p2: [-1.88, 1.61, 1.3], l: [-2.15, 1.58, 2.55], fov: 40 },
      do: { sophie: [[0, { expr: 'surprisedFlat', pose: 'stand', b: 0.2 }]] },
      say: [[0.15, 'S4']] },
    { dur: 1.0, set: 'home', amb: 'night',
      cam: { p: [-0.32, 1.52, 1.4], p2: [-0.36, 1.52, 1.55], l: [-0.65, 1.48, 2.7], fov: 40 },
      do: { kito: [[0, { pose: 'shrug', expr: 'sheepish', sparkle: 0, sweat: 1 }]] },
      say: [[0.25, 'K5']] },
    { dur: 1.1, set: 'home', amb: 'night',
      cam: { p: [-1.9, 1.6, 1.35], p2: [-1.95, 1.61, 1.7], l: [-2.15, 1.6, 2.55], fov: 40, ease: 'linear' },
      do: { sophie: [[0, { pose: 'armsCrossed', expr: 'oneBrow', b: 0.2 }]] },
      say: [[0.25, 'S5']] },
    { dur: 1.9, set: 'home', amb: 'night',
      cam: { p: [-0.34, 1.52, 1.5], p2: [-0.4, 1.52, 1.75], l: [-0.65, 1.48, 2.7], fov: 40, ease: 'linear' },
      do: { kito: [[0, { pose: 'stand', expr: 'forced' }], [0.1, { gulp: 1, b: 0.1 }], [0.3, { gulp: 0, b: 0.2 }]] },
      say: [[0.3, 'K6']], fx: [[0.1, 'sfx:gulp']] },
    { dur: 3.9, set: 'home', amb: 'night',   // wide: the silence
      cam: { p: [-6.6, 2.5, 7.6], p2: [-6.2, 2.35, 7.2], l: [-1.35, 1.2, 2.6], fov: 40 },
      do: {
        kito: [[0, { pose: 'stand', expr: 'forced', look: 'sophie' }], [2.6, { expr: 'sad', b: 0.5 }]],
        sophie: [[0, { expr: 'deadpan', look: 'kito' }], [2.4, { walk: 1, pz: 1.3, px: -2.6, b: 1.4, look: null }]],
      },
      say: [[0.25, 'N4']], fx: [[0, 'sfx:crickets', 4]] },

    // ================= THE CONTRACT — living room
    { dur: 1.6, set: 'home', amb: 'living', tint: WARM, page: 1,
      cam: { obj: 'table', p: [-0.22, 0.95, 0.32], p2: [-0.24, 0.85, 0.2], l: [-0.25, 0.45, 0.0], fov: 42 },
      do: {
        kito: [[0, { place: KIN, pose: 'stand', expr: 'nervous', walk: 0, look: 'sophie' }]],
        sophie: [[0, { place: SIN, pose: 'readPapers', page: 1, expr: 'unimpressed', walk: 0, look: [-3.0, 1.1, -2.2] }]],
      },
      say: [[0.15, 'S6']], fx: [[0, 'sfx:whoosh'], [0.05, 'sfx:paper']] },
    { dur: 1.3, set: 'home', amb: 'living', tint: WARM,
      cam: { p: [-1.75, 1.52, -0.95], p2: [-1.8, 1.52, -1.1], l: [-2.1, 1.47, -2.45], fov: 40 },
      do: { kito: [[0, { pose: 'explain', expr: 'grin' }]] },
      say: [[0.1, 'K7']] },
    { dur: 2.55, set: 'home', amb: 'living', tint: WARM,
      cam: { p: [-2.7, 1.56, -1.1], p2: [-2.75, 1.56, -1.25], l: [-3.0, 1.5, -2.65], fov: 40 },
      do: { sophie: [[0, { look: 'cam', expr: 'deadpan' }]] },
      say: [[0.15, 'S7']] },
    { dur: 1.75, set: 'home', amb: 'living', tint: WARM,
      cam: { p: [-2.75, 1.6, -1.3], p2: [-2.8, 1.6, -1.45], l: [-3.0, 1.55, -2.65], fov: 38 },
      do: { sophie: [[0.05, { page: 2, b: 0.01 }], [0.1, { expr: 'oneBrow', look: 'kito', b: 0.25 }]] },
      say: [[0.25, 'S8']], fx: [[0.05, 'sfx:paper']] },
    { dur: 1.3, set: 'home', amb: 'living', tint: WARM,
      cam: { p: [-1.8, 1.52, -1.0], p2: [-1.92, 1.52, -1.5], l: [-2.1, 1.48, -2.45], fov: 40, ease: 'linear' },
      do: { kito: [[0, { pose: 'stand', expr: 'frozen', sweat: 1 }]] },
      say: [[0.2, 'K8']], fx: [[0, 'music:none'], [0.9, 'sfx:gulp']] },
    { dur: 1.2, set: 'home', amb: 'living', tint: WARM, page: 2,
      cam: { obj: 'table', p: [0.24, 0.92, 0.32], p2: [0.23, 0.84, 0.22], l: [0.22, 0.45, 0.04], fov: 40 },
      say: [[0.1, 'N5']], fx: [[0, 'music:awkward']] },
    { dur: 1.0, set: 'home', amb: 'living', tint: WARM, page: 3,
      cam: { obj: 'table', p: [0.25, 0.82, 0.22], p2: [0.24, 0.76, 0.15], l: [0.22, 0.45, 0.04], fov: 40 },
      fx: [[0, 'sfx:paper']] },

    // ================= THE PUNCHLINE
    { dur: 3.0, set: 'home', amb: 'living', tint: WARM,
      cam: { p: [-1.75, 1.52, -0.95], p2: [-1.82, 1.52, -1.15], l: [-2.1, 1.47, -2.45], fov: 40 },
      do: { kito: [[0, { pose: 'explain', expr: 'sheepish', sweat: 0 }], [1.3, { pose: 'pointSelf', expr: 'hopeful', b: 0.35 }], [2.3, { expr: 'grin', b: 0.3 }]] },
      say: [[0.15, 'K9']] },
    { dur: 1.6, set: 'home', amb: 'living', tint: WARM,   // the silent hand-over
      cam: { p: [-2.55, 1.5, -0.3], p2: [-2.55, 1.48, -0.42], l: [-2.55, 1.25, -2.6], fov: 52 },
      do: {
        sophie: [[0, { pose: 'handOver', expr: 'deadpan', look: 'kito', page: 0, b: 0.45 }]],
        kito: [[0, { pose: 'stand', expr: 'frozen', look: 'sophie' }]],
      },
      fx: [[0.3, 'sfx:pillow'], [0, 'music:none']] },
    { dur: 3.4, set: 'home', amb: 'living', tint: WARM,
      cam: { p: [-2.68, 1.55, -1.1], p2: [-2.72, 1.55, -1.25], l: [-2.95, 1.45, -2.65], fov: 42 },
      do: { sophie: [[0, { expr: 'oneBrow' }], [1.4, { expr: 'sarcastic', b: 0.3 }]] },
      say: [[0.15, 'S9']] },
    { dur: 1.1, set: 'home', amb: 'living', tint: WARM,
      cam: { p: [-1.8, 1.47, -1.0], p2: [-1.85, 1.47, -1.15], l: [-2.1, 1.38, -2.45], fov: 42 },
      do: { kito: [[0, { pose: 'hugPillow', expr: 'sad', sweat: 0 }]] },
      say: [[0.2, 'K10']] },
    { dur: 1.7, set: 'home', amb: 'living', tint: WARM,
      cam: { p: [-2.72, 1.6, -1.2], p2: [-2.76, 1.6, -1.4], l: [-3.0, 1.55, -2.65], fov: 38 },
      do: { sophie: [[0, { pose: 'armsCrossed', expr: 'sarcastic', look: 'cam' }]] },
      say: [[0.1, 'S11']], fx: [[1.5, 'music:sting']] },

    // ================= BACK TO THE NIGHT — lesson card
    { dur: 4.2, set: 'home', amb: 'night', glass: 0.3,
      cam: { p: [1.4, 1.9, 8.6], p2: [0.9, 1.7, 7.7], l: [-1.8, 1.15, 3.6], fov: 38, ease: 'out' },
      do: {
        kito: [[0, { place: SEAT, pose: 'sleepCar', expr: 'asleep', headRoll: 0.28, look: null, sweat: 0 }]],
        sophie: [[0, { place: WIN, pose: 'holdMug', expr: 'deadpan' }]],
      },
      fx: [[0, 'curtain:1', 0.01], [0, 'sfx:crickets', 4.5], [0.5, 'card:final'], [3.2, 'music:button']] },
  ],
};
