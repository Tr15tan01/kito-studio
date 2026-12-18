// ENGLISH AFTER DARK — Episode 02: "Wrong Guy, Wrong Night". Alto, three guys, one wet neon street —
// and an epic anime fight that only happens in his head. Anime cutouts (style: 'anime', engine/anime.js) in the
// `night` set (engine/sets.js). Same authoring format as the Kito episodes:
//   say: [offset, lineId]   do: { actor: [[offset, {place, pose, expr, look, ...}]] }   fx: [offset, 'kind:name', arg]
// Shot keys added for this series: mood (0 real / 1 fantasy lighting), bars (letterbox), rain, rainSpeed, dust,
// lines ({type:'radial'|'h', k, cx, cy, dir}), grade/gradeK/contrast, redVig, rim/rimK, fadeOut, id (for music tracks).
// fx added: 'impact:x,y' (burst, arg = size), 'inv' (impact frame, arg = seconds), 'jolt' (camera shake, arg = strength).
import { cast } from '../../../characters/index.js';
const PI = Math.PI;
// the standoff (Alto walks toward -z; the guys face him)
const AL = [0, 0, 2.2, PI], DR = [0.08, 0, 0.75, 0], DR2 = [0.08, 0, 1.1, 0], MK = [-1.0, 0, -0.2, 0], TN = [1.05, 0, -0.3, 0];
const NIGHT = { mood: 0, rain: 0.55, amb: 'city+rain', tint: '#dcd6f4' };
const FANT = { mood: 1, bars: 1, rain: 0.7, rainSpeed: 0.55, amb: 'fantasy+rain', tint: '#e2b9cc', grade: '#ffc2cf', gradeK: 0.35, contrast: 1.12, redVig: 0.45, rim: '#ff3d6e', rimK: 1 };
const SIDE = { p: [3.1, 1.25, 1.2], l: [0, 1.2, 1.2], fov: 44 };   // fight camera on +x: higher z = screen-left
const ALL = ['dre', 'mook', 'tiny'];

export default {
  id: 'after-dark/wrong-guy-wrong-night',
  title: 'ENGLISH AFTER DARK — Ep. 02: Wrong Guy, Wrong Night',
  theme: 'afterdark', brand: 'ENGLISH AFTER DARK',
  captions: 'chunks',
  musicVol: 0.5, duck: 0.5,
  autoFit: true,
  sets: ['night'],
  look: { bloom: 0.55, lift: 0, noDof: true, grain: 0.02, sat: 1.15, vig: 0.35, exposure: { night: 1.05 }, env: 1 },
  cast: cast('alto', 'dre', 'mook', 'tiny'),
  // your own music: drop an MP3 in this folder's music/ and add e.g.
  //   { file: 'music/fight.mp3', from: 'fight', to: 'slowmo', vol: 0.9, replace: true, fadeIn: 0.1, fadeOut: 0.4, offset: 0 }
  // from/to = shot ids (or at/dur in seconds); replace: true mutes the generated score while it plays.
  tracks: [
    { file: 'music/fight.mp3', at: 0, dur: 2.7, offset: 21.0, vol: 0.62, replace: true, fadeIn: 0.05, fadeOut: 0.35 },          // hook (flash-forward)
    { file: 'music/fight.mp3', from: 'fight', to: 'slowmo', offset: 10.9, vol: 0.62, replace: true, fadeIn: 0.05, fadeOut: 0.3 }, // the fantasy fight
  ],
  dialogue: {
    N1: { who: 'night', en: 'Alto had one simple rule: never look for trouble.', ka: 'ალტოს ერთი მარტივი წესი ჰქონდა: არასდროს მოეძებნა უსიამოვნება.' },
    D1: { who: 'dre', en: 'Yo! Where you going, man?', ka: 'ეი! სად მიდიხარ, ძმაო?' },
    A1: { who: 'alto', en: 'Just heading home.', ka: 'უბრალოდ სახლში მივდივარ.', phrase: ['Just heading home.', 'უბრალოდ სახლში მივდივარ.'] },
    A1b: { who: 'alto', en: "What's up?", ka: 'რა ხდება?', phrase: ["What's up?", 'რა ხდება?'] },
    M1: { who: 'mook', en: 'Why you walking around here this late?', ka: 'ამ დროს აქ რატომ დადიხარ?' },
    A2: { who: 'alto', en: "Didn't realize the streets had a curfew.", ka: 'არ ვიცოდი, ქუჩებში კომენდანტის საათი თუ იყო.', phrase: ["Didn't realize…", 'არ ვიცოდი…'] },
    D2: { who: 'dre', en: "You think you're funny?", ka: 'თავი სასაცილო გგონია?', phrase: ["You think you're funny?", 'თავი სასაცილო გგონია?'] },
    I1: { who: 'alto', inner: true, en: "Oh… we're doing this? Alright.", ka: 'ოჰ… მართლა ამას ვიწყებთ? კარგი.', phrase: ["We're doing this?", 'მართლა ამას ვიწყებთ?'] },
    I2: { who: 'alto', inner: true, en: "Should've stayed home, bro.", ka: 'სახლში უნდა დარჩენილიყავი, ძმაო.' },
    D3: { who: 'dre', en: "Yo! I'm talking to you!", ka: 'ეი! შენ გელაპარაკები!' },
    A3: { who: 'alto', en: 'Yeah, I heard you, bro.', ka: 'ჰო, გავიგე, ძმაო.' },
    M2: { who: 'mook', en: "So, what's your problem?", ka: 'მერე, რა პრობლემა გაქვს?' },
    A4: { who: 'alto', en: "None whatsoever. I'm just trying to get home.", ka: 'სულ არანაირი. უბრალოდ სახლში მისვლა მინდა.' },
    D4: { who: 'dre', en: 'Then keep it moving.', ka: 'მაშინ გააგრძელე გზა.', phrase: ['Keep it moving.', 'გააგრძელე გზა.'] },
    A5: { who: 'alto', en: "That's the plan, man.", ka: 'ეგაა ჩემი გეგმა, ძმაო.', phrase: ["That's the plan.", 'ეგაა ჩემი გეგმა.'] },
    A5b: { who: 'alto', en: 'No hard feelings.', ka: 'წყენა არ არის.', phrase: ['No hard feelings.', 'წყენა არ არის.'] },
    T1: { who: 'tiny', en: 'Whatever, man.', ka: 'რაც გინდა, ბიჭო.' },
    A6: { who: 'alto', en: 'Stay safe, boys.', ka: 'თავს გაუფრთხილდით, ბიჭებო.', phrase: ['Stay safe.', 'თავს გაუფრთხილდი.'] },
    A7: { who: 'alto', en: 'Easy night.', ka: 'მშვიდი ღამეა.' },
    N2: { who: 'night', en: 'He won the fight.', ka: 'ჩხუბი მოიგო.' },
    N3: { who: 'night', en: 'Just not the one in his head.', ka: 'ოღონდ არა ის, რომელიც თავში ჰქონდა.' },
  },
  cards: {
    hook: { style: 'hook', en: 'HE TOOK ON THREE GUYS. ALONE.', ka: 'მარტომ სამ ბიჭს დაუპირისპირდა.', dur: 2.6 },
    time: { style: 'time', en: 'ONE MINUTE EARLIER', ka: 'ერთი წუთით ადრე', dur: 1.8 },
    title: { style: 'title', en: 'ENGLISH AFTER DARK', sub: 'EPISODE 02 — ALTO', ka: 'ეპიზოდი 02 — ალტო', dur: 3.2 },
    phr1: { style: 'phrases', en: 'USEFUL PHRASES', ka: 'სასარგებლო ფრაზები', dur: 5.6, items: [
      ["What's up?", 'რა ხდება?'],
      ['Just heading home.', 'უბრალოდ სახლში მივდივარ.'],
      ["Didn't realize…", 'არ ვიცოდი…'],
      ["You think you're funny?", 'თავი სასაცილო გგონია?'],
      ["We're doing this?", 'მართლა ამას ვიწყებთ?'],
    ] },
    phr2: { style: 'phrases', en: 'USEFUL PHRASES', ka: 'სასარგებლო ფრაზები', dur: 5.6, items: [
      ['Keep it moving.', 'გააგრძელე გზა.'],
      ["That's the plan.", 'ეგაა ჩემი გეგმა.'],
      ['No hard feelings.', 'წყენა არ არის.'],
      ['Stay safe.', 'თავს გაუფრთხილდი.'],
      ['None whatsoever.', 'სულ არანაირი.'],
    ] },
    slang: { style: 'phrases', en: 'STREET SLANG', ka: 'ქუჩის სლენგი', dur: 5.8, items: [
      ['Yo!', 'ეი! (ყურადღების მისაქცევად)'],
      ['bro / man', 'ძმაო / ბიჭო'],
      ['Where you going?', 'სად მიდიხარ? (= Where are you going?)'],
      ["Should've stayed home.", 'სახლში უნდა დარჩენილიყავი.'],
      ['Easy night.', 'მშვიდი, იოლი ღამე.'],
    ] },
  },
  shots: [
    // ================= HOOK — the fight, as if it were real (flash-forward)
    { dur: 1.5, set: 'night', ...FANT, lines: { type: 'h', k: 1, dir: 1 },
      cam: { p: [3.2, 0.95, 0.55], p2: [3.0, 1.0, 0.6], l: [0, 1.35, 0.6], fov: 50, roll: -0.08, roll2: -0.05 },
      do: {
        alto: [[0, { place: [0, 0, 1.0, PI], pose: 'aFlyKick', face: 1, turn: 0.85, py: 0.5, expr: 'intense', look: 'tiny', phones: 9, wind: 1 }], [0.85, { py: 0.62, b: 0.3 }]],
        tiny: [[0, { place: [0, 0, 0.1, 0], pose: 'aCharge', face: -1, turn: 0.85, expr: 'angry', look: 'alto' }], [0.85, { pose: 'aHit', expr: 'pain', b: 0.06 }], [0.9, { pz: -0.9, py: 0.35, tilt: -0.7, b: 0.6 }]],
        dre: [[0, { place: [0, 0, -9, 0], pose: 'aStand' }]], mook: [[0, { place: [-1, 0, -9, 0], pose: 'aStand' }]],
      },
      fx: [[0, 'music:action'], [0.05, 'card:hook'], [0.1, 'sfx:swish'], [0.85, 'sfx:bigHit'], [0.85, 'impact:0.56,0.47', 1], [0.85, 'inv', 0.08], [0.85, 'jolt', 1.3]] },
    { dur: 1.2, set: 'night', ...FANT, lines: { type: 'radial', k: 1, cx: 0.5, cy: 0.5 },
      cam: { p: [0.04, 1.38, 0.05], p2: [0.04, 1.38, 0.25], l: [0, 1.32, 1.0], fov: 44 },
      do: { alto: [[0, { place: [0, 0, 1.0, PI], pose: 'aPunchCam', face: 1, turn: 0, py: 0, fistBig: 0.4, expr: 'intense', look: 'cam', wind: 1 }], [0.05, { fistBig: 2.3, b: 0.5 }]] },
      fx: [[0.05, 'sfx:swish'], [0.5, 'sfx:bigHit'], [0.5, 'impact:0.5,0.5', 1.3], [0.5, 'inv', 0.1], [0.5, 'jolt', 1.5], [1.0, 'sfx:whoosh']] },

    // ================= SCENE 1 — the night walk
    { id: 'walk', dur: 2.8, set: 'night', ...NIGHT, hide: ALL,
      cam: { p: [0.35, 1.72, 11.4], p2: [0.3, 1.66, 9.0], l: [0, 1.3, 4.0], l2: [0, 1.3, 2.0], fov: 42 },
      do: {
        alto: [[0, { place: [0, 0, 8.6, PI], pose: 'aPockets', face: 1, turn: 0, py: 0, fistBig: 0, wind: 0, walk: 1, expr: 'calm', look: null, phones: 0 }], [0, { pz: 6.0, b: 2.8 }]],
        dre: [[0, { place: [0.08, 0, 0.0, 0], pose: 'aStand', face: 1, turn: 0, tilt: 0, py: 0, expr: 'tough' }]],
        mook: [[0, { place: [-2.7, 0, -0.2, 0], pose: 'aCrossed', face: 1, turn: 0, tilt: 0, py: 0, expr: 'tough' }]],
        tiny: [[0, { place: [2.7, 0, -0.3, 0], pose: 'aPockets', face: 1, turn: 0, tilt: 0, py: 0, expr: 'bored' }]],
      },
      say: [[0.7, 'N1']],
      fx: [[0, 'flash', 0.35], [0, 'sfx:whoosh'], [0.05, 'card:time'], [0.1, 'music:lofi'], [0, 'sfx:step', 8.0], [1.0, 'sfx:carpass', 3]] },
    { dur: 2.4, set: 'night', ...NIGHT, hide: ALL,
      cam: { p: [0.22, 1.63, 5.0], p2: [0.2, 1.63, 3.0], l: [0, 1.6, 6.0], l2: [0, 1.6, 4.0], fov: 30 },
      do: { alto: [[0, { pz: 4.0, b: 2.4 }]] } },
    { dur: 2.0, set: 'night', ...NIGHT,   // they step out of the shadows
      cam: { p: [0.55, 1.78, 4.9], p2: [0.5, 1.75, 4.55], l: [0, 1.35, 0.3], fov: 40 },
      do: {
        alto: [[0, { pz: 2.2, b: 1.3 }], [1.2, { walk: 0, b: 0.3 }]],
        dre: [[0.2, { walk: 1, pz: 0.75, b: 1.0 }], [1.2, { walk: 0, pose: 'aChest', b: 0.3, look: 'alto' }]],
        mook: [[0.1, { walk: 1, px: -1.0, b: 1.1 }], [1.2, { walk: 0, b: 0.3, look: 'alto' }]],
        tiny: [[0.3, { walk: 1, px: 1.05, b: 1.1 }], [1.4, { walk: 0, b: 0.3, look: 'alto' }]],
      },
      fx: [[0.3, 'sfx:tzzt'], [0.5, 'music:lofiSoft']] },
    { dur: 1.6, set: 'night', ...NIGHT,
      cam: { p: [0.22, 1.63, 1.8], p2: [0.21, 1.63, 1.7], l: [0.08, 1.6, 0.75], fov: 32 },
      do: { alto: [[0, { place: AL, walk: 0, pose: 'aPockets' }]], dre: [[0, { place: DR, pose: 'aChest', expr: 'tough', look: 'alto' }]] },
      say: [[0.15, 'D1']] },
    { dur: 2.7, set: 'night', ...NIGHT,
      cam: { p: [-0.14, 1.63, 1.3], p2: [-0.13, 1.63, 1.38], l: [0, 1.6, 2.2], fov: 32 },
      do: { alto: [[0, { pose: 'aPockets', expr: 'calm', look: 'dre' }], [0.1, { pose: 'aPutOn', b: 0.28 }], [0.5, { phones: 2, b: 0 }], [0.52, { pose: 'aHoldPhones', b: 0.3 }]] },
      say: [[0.95, 'A1'], [2.0, 'A1b']], fx: [[0.42, 'sfx:phonesOff']] },
    { dur: 2.1, set: 'night', ...NIGHT,
      cam: { p: [-0.82, 1.61, 0.75], p2: [-0.83, 1.61, 0.68], l: [-1.0, 1.58, -0.2], fov: 32 },
      do: { mook: [[0, { place: MK, pose: 'aCrossed', expr: 'sneer', look: 'alto' }]] },
      say: [[0.15, 'M1']] },
    { dur: 2.7, set: 'night', ...NIGHT,
      cam: { p: [0.12, 1.64, 1.32], p2: [0.11, 1.64, 1.42], l: [0, 1.62, 2.2], fov: 28 },
      do: { alto: [[0, { expr: 'calm', look: 'mook' }], [1.6, { expr: 'smirk', b: 0.4 }]] },
      say: [[0.2, 'A2']] },
    { dur: 1.6, set: 'night', ...NIGHT, hide: ['alto'],   // the guys look at each other
      cam: { p: [0.05, 1.55, 4.4], p2: [0.05, 1.53, 4.1], l: [0, 1.35, 0.2], fov: 50 },
      do: {
        dre: [[0, { pose: 'aChest', look: 'mook', expr: 'puzzled' }], [0.9, { look: 'tiny', b: 0.2 }]],
        mook: [[0, { look: 'dre', expr: 'puzzled' }]], tiny: [[0, { look: 'dre', expr: 'puzzled' }], [1.2, { look: 'cam', expr: 'bored', b: 0.3 }]],
      },
      fx: [[0, 'music:none']] },
    { dur: 1.9, set: 'night', ...NIGHT,
      cam: { p: [0.24, 1.61, 2.0], p2: [0.22, 1.61, 1.95], l: [0.08, 1.6, 1.1], fov: 30 },
      do: { dre: [[0, { walk: 1, pz: 1.1, b: 0.5, look: 'alto', expr: 'tough' }], [0.5, { walk: 0, pose: 'aPoint', expr: 'angry', b: 0.25 }]] },
      say: [[0.4, 'D2']], fx: [[0, 'sfx:step', 0.5]] },
    { dur: 1.8, set: 'night', ...NIGHT,   // Alto does not change his expression
      cam: { p: [0.04, 1.62, 1.42], p2: [0.03, 1.62, 1.66], l: [0, 1.62, 2.2], fov: 28, ease: 'in' },
      do: { alto: [[0, { expr: 'blank', look: 'dre' }]], dre: [[0, { place: DR2, pose: 'aChest' }]] },
      fx: [[0.3, 'sfx:heartbeat', 1.8], [1.2, 'music:riser']] },

    // ================= SCENE 2 — THE FANTASY FIGHT (only in Alto's head)
    { id: 'fantasy', dur: 1.7, set: 'night', ...FANT, rainSpeed: 0.3,   // extreme close-up: the guys in his pupil
      cam: { rel: 'alto', p: [-0.041, 0.004, 0.42], p2: [-0.041, 0.004, 0.33], l: [-0.041, 0.002, 0], fov: 14 },
      do: { alto: [[0, { expr: 'intense', look: 'cam', reflect: 1, wind: 0.4 }]] },
      fx: [[0, 'sfx:whoosh'], [0, 'sfx:wind', 4.5]] },
    { dur: 2.4, set: 'night', ...FANT, dust: 1,   // the street darkens, wind, headphones fall in slow motion
      cam: { p: [0.32, 0.9, 1.45], p2: [0.3, 0.95, 1.55], l: [0, 1.42, 2.2], fov: 52, roll: 0.07, roll2: 0.04 },
      do: {
        alto: [[0, { pose: 'aStand', expr: 'intense', look: 'cam', reflect: 0, wind: 1 }], [0, { phones: 3, phFall: 0, b: 0 }], [0.05, { phFall: 1, b: 2.3 }]],
        dre: [[0, { place: [0, 0, -9, 0] }]], mook: [[0, { place: [-1, 0, -9, 0] }]], tiny: [[0, { place: [1, 0, -9, 0] }]],
      },
      say: [[0.35, 'I1']] },
    { id: 'fight', dur: 1.1, set: 'night', ...FANT, lines: { type: 'h', k: 0.8, dir: -1 },   // 1. punch — dodged by inches
      cam: { ...SIDE, p: [3.1, 1.25, 1.25], p2: [3.0, 1.25, 1.2], l: [0, 1.2, 1.25] },
      do: {
        alto: [[0, { place: [0, 0, 1.65, PI], pose: 'aGuard', face: 1, turn: 0.85, phones: 9, wind: 0.8, look: 'dre', expr: 'intense' }], [0.3, { pose: 'aDodge', b: 0.12 }], [0.8, { pose: 'aGuard', b: 0.2 }]],
        dre: [[0, { place: [0, 0, 0.85, 0], pose: 'aGuard', face: -1, turn: 0.85, expr: 'angry', look: 'alto', tilt: 0, py: 0 }], [0.22, { pose: 'aThrow', b: 0.12 }], [0.75, { pose: 'aGuard', b: 0.25 }]],
      },
      fx: [[0, 'music:action'], [0.25, 'sfx:swish']] },
    { dur: 0.8, set: 'night', ...FANT,   // 2. his eyes. He calmly turns his head
      cam: { rel: 'alto', p: [0, 0.01, 0.78], p2: [0, 0.01, 0.7], l: [0, 0.005, 0], fov: 24 },
      do: { alto: [[0, { face: 1, turn: 0, look: 'cam' }], [0.3, { look: [-0.9, 1.62, 0.6], b: 0.25 }]] },
      fx: [[0.3, 'sfx:swish']] },
    { dur: 1.3, set: 'night', ...FANT, lines: { type: 'h', k: 0.7, dir: 1 },   // 3. spin + punch: he flies backward
      cam: { ...SIDE, p: [3.0, 1.2, 1.3], p2: [3.2, 1.25, 1.0], roll: 0.04, roll2: -0.04 },
      do: {
        alto: [[0, { place: [0, 0, 1.6, PI], pose: 'aGuard', face: 1, turn: 0.85, look: 'dre' }], [0.06, { face: -1, b: 0.1 }], [0.18, { face: 1, pose: 'aCross', b: 0.1 }], [0.8, { pose: 'aGuard', b: 0.3 }]],
        dre: [[0, { place: [0, 0, 0.85, 0], pose: 'aGuard', face: -1, turn: 0.85 }], [0.28, { pose: 'aHit', expr: 'pain', b: 0.05 }], [0.3, { pz: -1.4, py: 0.35, tilt: -0.9, b: 0.55 }], [0.85, { py: 0, b: 0.3 }]],
      },
      fx: [[0.06, 'sfx:swish'], [0.28, 'sfx:bigHit'], [0.28, 'impact:0.6,0.42', 1], [0.28, 'inv', 0.08], [0.28, 'jolt', 1.3]] },
    { dur: 1.5, set: 'night', ...FANT,   // 4. charge from the side: duck + leg sweep
      cam: { p: [3.0, 0.62, 0.9], p2: [2.9, 0.6, 0.95], l: [0, 0.85, 0.9], fov: 50 },
      do: {
        alto: [[0, { place: [0, 0, 1.5, PI], pose: 'aGuard', face: 1, turn: 0.85, look: 'mook' }], [0.42, { pose: 'aSweep', b: 0.1 }], [1.1, { pose: 'aGuard', b: 0.3 }]],
        dre: [[0, { place: [0, 0, -9, 0] }]],
        mook: [[0, { place: [0, 0, -1.0, 0], pose: 'aCharge', face: -1, turn: 0.85, walk: 1.6, expr: 'shout', look: 'alto', tilt: 0, py: 0 }], [0, { pz: 0.55, b: 0.55 }], [0.52, { walk: 0, pose: 'aHit', expr: 'pain', tilt: 1.35, py: -0.55, pz: 0.25, b: 0.3 }]],
      },
      fx: [[0.2, 'sfx:step', 0.4], [0.42, 'sfx:swish'], [0.52, 'sfx:hit'], [0.52, 'impact:0.5,0.75', 0.8], [0.84, 'sfx:thud'], [0.84, 'jolt', 1.0]] },
    { dur: 1.6, set: 'night', ...FANT, lines: { type: 'radial', k: 0.8, cx: 0.5, cy: 0.4 },   // 5. he jumps — flying kick
      cam: { p: [2.6, 0.35, 1.2], p2: [2.5, 0.3, 1.15], l: [0, 1.75, 1.0], fov: 58, roll: -0.1, roll2: -0.14 },
      do: {
        alto: [[0, { place: [0, 0, 1.5, PI], pose: 'aGuard', face: 1, turn: 0.85, look: 'tiny', py: 0 }], [0.22, { pose: 'aJumpTuck', py: 0.75, b: 0.25 }], [0.45, { pose: 'aFlyKick', py: 0.95, b: 0.12 }], [1.0, { pose: 'aGuard', py: 0, b: 0.4 }]],
        mook: [[0, { place: [0, 0, -9, 0] }]],
        tiny: [[0, { place: [0, 0, 0.3, 0], pose: 'aJumpTuck', face: -1, turn: 0.85, expr: 'shout', look: 'alto', py: 0, tilt: 0 }], [0.1, { py: 0.85, pz: 0.6, b: 0.35 }], [0.55, { pose: 'aHit', expr: 'pain', b: 0.05 }], [0.57, { pz: -1.3, py: 0.5, tilt: -1.1, b: 0.5 }], [1.05, { py: 0, b: 0.35 }]],
      },
      fx: [[0.2, 'sfx:swish'], [0.55, 'sfx:bigHit'], [0.55, 'impact:0.55,0.3', 1.1], [0.55, 'inv', 0.08], [0.55, 'jolt', 1.4], [1.3, 'sfx:thud']] },
    { dur: 2.0, set: 'night', ...FANT, lines: { type: 'h', k: 0.6, dir: 1 },   // 6. two at once — lightning-fast punches and kicks
      cam: { orbit: { c: [0, 1.2, 1.0], r: 3.0, y: 1.35, a0: 1.25, a1: 1.95 }, l: [0, 1.2, 1.0], fov: 46 },
      do: {
        alto: [[0, { place: [0, 0, 1.0, PI], pose: 'aGuard', face: 1, turn: 0.85, py: 0 }], [0.12, { face: -1, pose: 'aJab', b: 0.08 }], [0.45, { face: 1, pose: 'aKick', b: 0.1 }], [0.8, { face: -1, pose: 'aCross', b: 0.08 }], [1.12, { face: 1, pose: 'aHook', b: 0.08 }], [1.45, { pose: 'aGuard', b: 0.2 }]],
        dre: [[0, { place: [0, 0, 1.85, 0], pose: 'aGuard', face: 1, turn: 0.85, expr: 'angry', look: 'alto', tilt: 0, py: 0 }], [0.18, { pose: 'aHit', expr: 'pain', b: 0.05 }], [0.4, { pose: 'aThrow', expr: 'angry', b: 0.1 }], [0.86, { pose: 'aHit', expr: 'pain', pz: 2.3, tilt: 0.4, b: 0.1 }]],
        mook: [[0, { place: [0, 0, 0.15, 0], pose: 'aGuard', face: -1, turn: 0.85, expr: 'angry', look: 'alto', tilt: 0, py: 0 }], [0.5, { pose: 'aHit', expr: 'pain', b: 0.05 }], [0.75, { pose: 'aThrow', expr: 'shout', b: 0.1 }], [1.18, { pose: 'aHit', expr: 'pain', pz: -0.4, tilt: -0.5, b: 0.12 }]],
      },
      fx: [[0.1, 'sfx:swish'], [0.18, 'sfx:hit'], [0.18, 'impact:0.35,0.42', 0.6], [0.44, 'sfx:swish'], [0.5, 'sfx:hit'], [0.5, 'impact:0.65,0.4', 0.6], [0.5, 'jolt', 0.6],
        [0.86, 'sfx:hit'], [0.86, 'impact:0.36,0.44', 0.7], [1.18, 'sfx:bigHit'], [1.18, 'impact:0.64,0.42', 0.8], [1.18, 'jolt', 1.0]] },
    { dur: 1.2, set: 'night', ...FANT, lines: { type: 'h', k: 0.9, dir: -1 },   // 7. final charge — dodged at the last moment
      cam: { ...SIDE, p: [3.2, 1.2, 0.9], p2: [3.1, 1.2, 1.1] },
      do: {
        alto: [[0, { place: [0, 0, 1.6, PI], pose: 'aGuard', face: 1, turn: 0.85, look: 'dre' }], [0.62, { pose: 'aDodge', pz: 1.85, b: 0.1 }]],
        mook: [[0, { place: [0, 0, -9, 0] }]],
        dre: [[0, { place: [0, 0, -0.9, 0], pose: 'aCharge', face: -1, turn: 0.85, walk: 1.6, expr: 'shout', look: 'alto', tilt: 0, py: 0 }], [0, { pz: 1.0, b: 0.7 }], [0.6, { walk: 0, pose: 'aThrow', b: 0.08 }]],
      },
      fx: [[0.1, 'sfx:step', 0.5], [0.62, 'sfx:swish'], [0.95, 'music:none']] },
    { id: 'slowmo', dur: 2.8, set: 'night', ...FANT, rainSpeed: 0.05, lines: { type: 'radial', k: 0.5, cx: 0.5, cy: 0.5 }, redVig: 0.6,   // ultra slow motion: the fist
      cam: { p: [0.05, 1.42, 0.45], p2: [0.05, 1.42, 0.6], l: [0, 1.36, 1.6], fov: 44, ease: 'linear' },
      do: { alto: [[0, { place: [0, 0, 1.6, PI], pose: 'aPunchCam', face: 1, turn: 0, fistBig: 0.25, expr: 'intense', look: 'cam', wind: 0.6 }], [0.1, { fistBig: 2.4, b: 2.1 }]], dre: [[0, { place: [0, 0, -9, 0] }]] },
      fx: [[0, 'sfx:heartbeat', 2.0], [0.1, 'sfx:whoosh', 2.0], [2.15, 'sfx:boom'], [2.15, 'impact:0.5,0.5', 1.6], [2.15, 'inv', 0.12], [2.15, 'jolt', 1.8], [2.2, 'flash', 0.4]] },
    { dur: 1.9, set: 'night', ...FANT, rainSpeed: 0.08,   // he flies backward, slowly
      cam: { p: [3.6, 1.3, 0.4], p2: [3.7, 1.35, 0.0], l: [0, 1.15, 0.2], l2: [0, 1.15, -0.4], fov: 50 },
      do: {
        alto: [[0, { place: [0, 0, 1.6, PI], pose: 'aCross', face: 1, turn: 0.85, fistBig: 0, look: 'dre', wind: 0.5 }]],
        dre: [[0, { place: [0, 0, 0.7, 0], pose: 'aFly', face: -1, turn: 0.85, expr: 'pain', tilt: -0.3, py: 0.1 }], [0, { pz: -2.4, b: 1.9 }], [0, { tilt: -1.45, py: 0.55, b: 1.0 }], [1.0, { py: 0.0, b: 0.9 }]],
      },
      fx: [[0.1, 'music:sting'], [1.75, 'sfx:thud']] },
    { dur: 2.4, set: 'night', ...FANT, rainSpeed: 0.5, dust: 0.4,   // he adjusts his hoodie
      cam: { p: [0.5, 1.12, 0.25], p2: [0.46, 1.16, 0.4], l: [0, 1.45, 1.5], fov: 40 },
      do: { alto: [[0, { place: [0, 0, 1.5, PI], pose: 'aAdjust', face: 1, turn: 0.15, expr: 'smirk', look: [0.6, 1.0, -2], wind: 0.35 }], [1.8, { wind: 0, b: 0.8 }]], dre: [[0, { place: [0, 0, -9, 0] }]] },
      say: [[0.5, 'I2']] },

    // ================= SCENE 3 — BACK TO REALITY (hard cut, silence)
    { id: 'reality', dur: 1.9, set: 'night', ...NIGHT,
      cam: { p: [0.9, 1.7, 5.6], p2: [0.88, 1.68, 5.5], l: [0.05, 1.15, 0.8], fov: 50 },
      do: {
        alto: [[0, { place: AL, pose: 'aHoldPhones', face: 1, turn: 0, phones: 2, wind: 0, reflect: 0, expr: 'blank', look: 'dre' }]],
        dre: [[0, { place: DR2, pose: 'aChest', face: 1, turn: 0, tilt: 0, py: 0, walk: 0, expr: 'tough', look: 'alto' }]],
        mook: [[0, { place: MK, pose: 'aCrossed', face: 1, turn: 0, tilt: 0, py: 0, walk: 0, expr: 'sneer', look: 'alto' }]],
        tiny: [[0, { place: TN, pose: 'aPockets', face: 1, turn: 0, tilt: 0, py: 0, walk: 0, expr: 'bored', look: 'alto' }]],
      },
      fx: [[0, 'music:none']] },
    { dur: 1.5, set: 'night', ...NIGHT,
      cam: { p: [0.24, 1.61, 1.98], p2: [0.23, 1.61, 1.94], l: [0.08, 1.6, 1.1], fov: 32 },
      do: { dre: [[0, { pose: 'aPoint', expr: 'shout' }], [1.0, { expr: 'angry', b: 0.3 }]] },
      say: [[0.15, 'D3']] },
    { dur: 1.9, set: 'night', ...NIGHT,
      cam: { p: [-0.12, 1.62, 1.45], p2: [-0.12, 1.62, 1.5], l: [0, 1.6, 2.2], fov: 30 },
      do: { alto: [[0, { expr: 'blank' }], [0.25, { eyeOpen: 0.04, b: 0.05 }], [0.37, { eyeOpen: 0.78, b: 0.08 }], [0.5, { expr: 'calm', b: 0.2 }]] },
      say: [[0.6, 'A3']], fx: [[0.5, 'music:awkward', 0.6]] },
    { dur: 1.6, set: 'night', ...NIGHT,
      cam: { p: [-0.8, 1.61, 1.0], p2: [-0.81, 1.61, 0.95], l: [-1.0, 1.58, -0.2], fov: 32 },
      do: { mook: [[0, { pose: 'aArmsOut', expr: 'tough' }]] },
      say: [[0.15, 'M2']] },
    { dur: 3.0, set: 'night', ...NIGHT,
      cam: { p: [0.1, 1.63, 1.42], p2: [0.09, 1.63, 1.5], l: [0, 1.61, 2.2], fov: 30 },
      do: { alto: [[0, { expr: 'calm', look: 'mook' }], [1.4, { look: 'dre', b: 0.3 }]] },
      say: [[0.15, 'A4']] },
    { dur: 1.6, set: 'night', ...NIGHT,
      cam: { p: [0.24, 1.61, 1.98], p2: [0.23, 1.61, 1.95], l: [0.08, 1.6, 1.1], fov: 32 },
      do: { dre: [[0, { pose: 'aPoint', expr: 'bored', look: 'alto' }]] },
      say: [[0.15, 'D4']] },
    { dur: 2.8, set: 'night', ...NIGHT,
      cam: { p: [-0.1, 1.62, 1.45], p2: [-0.1, 1.62, 1.52], l: [0, 1.6, 2.2], fov: 30 },
      do: { alto: [[0, { expr: 'calm', look: 'dre', nod: 0 }], [1.3, { expr: 'softSmile', b: 0.3 }]] },
      say: [[0.15, 'A5'], [1.4, 'A5b']] },
    { dur: 2.8, set: 'night', ...NIGHT,   // he calmly walks around them
      cam: { p: [3.7, 1.6, 1.0], p2: [3.6, 1.58, 0.6], l: [0.4, 1.2, 0.6], l2: [0.6, 1.2, -0.2], fov: 52 },
      do: {
        alto: [[0, { pose: 'aPocketPhones', walk: 1, look: null, expr: 'calm' }], [0.05, { px: 2.0, pz: 1.1, b: 1.1 }], [1.15, { pz: -1.5, b: 1.65 }]],
        dre: [[0, { pose: 'aChest', look: 'alto', expr: 'puzzled' }]], mook: [[0, { pose: 'aCrossed', look: 'alto', expr: 'puzzled' }]], tiny: [[0, { look: 'alto', expr: 'bored' }]],
      },
      say: [[1.3, 'T1']], fx: [[0, 'sfx:step', 3.0]] },
    { dur: 1.9, set: 'night', ...NIGHT, hide: ['dre', 'mook', 'tiny'],
      cam: { p: [1.85, 1.62, -2.55], p2: [1.84, 1.62, -2.5], l: [1.95, 1.58, -1.5], fov: 32 },
      do: { alto: [[0, { place: [2.0, 0, -1.5, PI], walk: 0, pose: 'aPocketPhones', expr: 'softSmile', look: [0.1, 1.6, 1.5], headRoll: 0.06 }]] },
      say: [[0.25, 'A6']], fx: [[1.2, 'music:lofi']] },

    // ================= SCENE 4 — the ending
    { dur: 3.2, set: 'night', ...NIGHT, hide: ['dre', 'mook', 'tiny'],
      cam: { p: [2.15, 1.72, 1.4], p2: [2.1, 1.68, -1.6], l: [2.0, 1.3, -4.5], l2: [2.0, 1.3, -7.5], fov: 42 },
      do: { alto: [[0, { walk: 1, headRoll: 0, look: null, pose: 'aPocketPhones' }], [0, { pz: -5.2, b: 3.2 }], [0.9, { pose: 'aPutOn', b: 0.3 }], [1.45, { phones: 0, b: 0 }], [1.5, { pose: 'aPockets', b: 0.35 }]] },
      fx: [[0, 'sfx:step', 7.5], [1.4, 'sfx:phonesOff']] },
    { dur: 2.4, set: 'night', ...NIGHT, hide: ['dre', 'mook', 'tiny'],
      cam: { p: [2.07, 1.63, -6.2], p2: [2.05, 1.63, -7.8], l: [2.0, 1.6, -5.2], l2: [2.0, 1.6, -6.8], fov: 30 },
      do: { alto: [[0, { place: [2.0, 0, -5.2, PI], expr: 'calm' }], [0, { pz: -6.8, b: 2.4 }], [0.6, { expr: 'softSmile', b: 0.5 }]] },
      say: [[0.8, 'A7']] },
    { dur: 4.1, set: 'night', ...NIGHT, hide: ['dre', 'mook', 'tiny'], fadeOut: 1.0,
      cam: { p: [0.4, 5.2, 0.0], p2: [0.4, 5.6, 0.6], l: [1.6, 0.8, -10], fov: 40 },
      do: { alto: [[0, { pz: -11.5, b: 4.1 }]] },
      say: [[0.4, 'N2'], [2.0, 'N3']] },
    // ================= END TITLE, then the phrases
    { dur: 3.2, set: 'night', ...NIGHT, rain: 0.3, hide: ['alto', 'dre', 'mook', 'tiny'],
      cam: { p: [0, 1.6, 8], l: [0, 2.2, -20], fov: 40 },
      fx: [[0, 'card:title'], [0.05, 'sfx:tzzt'], [2.4, 'music:button']] },
    { dur: 5.6, set: 'night', ...NIGHT, rain: 0.3, hide: ['alto', 'dre', 'mook', 'tiny'],
      cam: { p: [0, 1.6, 8], p2: [0, 1.6, 6], l: [0, 2.2, -20], fov: 40 },
      fx: [[0, 'card:phr1'], [0.2, 'music:lofiSoft', 0.7]] },
    { dur: 5.6, set: 'night', ...NIGHT, rain: 0.3, hide: ['alto', 'dre', 'mook', 'tiny'],
      cam: { p: [0, 1.6, 6], p2: [0, 1.6, 4], l: [0, 2.2, -20], fov: 40 },
      fx: [[0, 'card:phr2']] },
    { dur: 5.8, set: 'night', ...NIGHT, rain: 0.3, hide: ['alto', 'dre', 'mook', 'tiny'],
      cam: { p: [0, 1.6, 4], p2: [0, 1.6, 2], l: [0, 2.2, -20], fov: 40 },
      fx: [[0, 'card:slang'], [5.0, 'music:button']] },
  ],
};
