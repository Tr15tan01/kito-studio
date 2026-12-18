# Kito Studio — comedy shorts engine (three.js, code only)

One repo for all series: `engine/` (shared), `characters/` (one file per character: look, voice, personality), `episodes/<series>/<episode>/`. Open an episode with `index.html?ep=kito/the-raise`.

Every episode is plain code: characters, sets, lighting, camera, captions, music and sound effects are all generated in the browser with three.js and Web Audio. The only files besides code are the dialogue voice clips, which `tools/voices.sh` creates with an offline neural TTS (Piper).

```
index.html                     player (9:16, 1080×1920) — ?ep=<folder>  ?render=1 for frame export
engine/engine.js               timeline compiler, director, camera, post-processing, captions
engine/character.js            rigged procedural characters, poses (POSES) and faces (EXPR)
engine/sets.js                 office, car dealership, street, home (night house + living room), car interior, phone, contract
engine/car.js                  realistic car: lofted body, glass + pillars, alloy wheels, lights, seams; poseCar() rolls wheels and pitches the body
engine/audio.js                score (moods), SFX, ambience, ducking, voice playback, offline mixdown
engine/textures.js             procedural textures (skin, fabric, wood, facades, skies…)
episodes/<id>/episode.js       the script: cast, dialogue (EN + KA), cards, shot list
episodes/<id>/lines.json       dialogue for TTS: [id, speaker, English text, speed]
episodes/<id>/voice/*.mp3      generated voices + manifest.json
tools/voices.sh                voice generation (Kito = Ryan, boss/sales = LibriTTS speakers)
```

## Series style bible (what every episode keeps)

**Format.** Vertical 9:16, 40–50 s, no narrator. English speech only; every line is shown in English with word-by-word yellow highlight, Georgian translation directly underneath in a dark pill (yellow edge = Kito, blue = boss, coral = salesman).

**Structure (5 beats + hook).**
1. **Cold open, 0–2.5 s.** Flash-forward to the most painful/funny moment of the ending, tight close-up, with a hook card at the top in black word-boxes, last two words in Kito-yellow, Georgian under it. A notification "ding" or sting starts it.
2. **Time card** "3 HOURS EARLIER" over a white flash + whoosh, straight into an establishing wide.
3. **Setup** — good news / temptation. Bouncy pizzicato-marimba score.
4. **Escalation** — Kito commits, over-confidently. Dreamy score (pads + glockenspiel), hero low angle, insert close-up of the irreversible act (signature, button press…).
5. **Turn** — the phone call / reveal. Music stops on a soft tape-stop. Awkward score (lonely bassoon notes) and real silence. Cut between faces; hold on the silent reaction shot.
6. **Realisation** — eyes move to the object of regret (POV insert), gulp, quiet line.
7. **Punchline** — a forced-optimism line, then a final insert that makes it worse, an extreme close-up of the mustache and devastated face, low sting, and the **lesson card** (white English, yellow Georgian, KITO badge).

**Shot grammar.** Wide establishing → over-the-shoulder → close-ups (camera 0.6–1.1 m, 30–46° lens, shallow depth of field) → inserts (phone, paper, steering wheel) → wide "lonely" shot through a windshield/window for silences. Every shot has a slow push-in or drift and subtle handheld motion. Average shot 1.2–2.5 s.

**Look.** ACES tone mapping, soft shadows, image-based reflections, bloom on practicals, warm grade, vignette and film grain. Golden-hour exterior, warm window light interior, glossy reflective showroom.

**Kito.** 38, Georgian, dark short hair, big bushy mustache, stubble, thick brows, yellow bomber jacket with dark ribbed cuffs/hem, dark jeans, brown shoes, small belly. Optimistic, impulsive, overconfident when things go well; comedy comes from his face (eyes widen, holds back a smile, freezes, gulps, forced smile, mustache droops) — never slapstick.

## 2D cutout style (`episodes/kito/the-raise`)
Modelled on the reference short: flat 2D characters standing inside a bright, toy-like 3D world.
- Set `style: 'toon'` on a cast member to draw them with `engine/toon.js`: big white round head, thick dark-brown outline, dot eyes (white circles when shocked), short brow strokes, flat hair, flat-colored top, thin stick arms and legs. Kito keeps the big black mustache and yellow jacket.
- Each toon is a canvas drawn every frame on a billboard that turns to face the camera. Arm poses are 2D angles (`ra1/ra2/la1/la2`, see `POSES2D`); extras: `phone`, `papers`, `fist`, `sweat`, `sparkle`, `walk`, `bounce`.
- `nudge: 0.35` (in an actor key) pulls the billboard toward the camera without changing its size on screen: use it in car interiors so seats and headrests don't cover the character.
- In tight two-person rooms, a close-up uses `hide: ['otherActor']` so the camera can stand where the other person sits.
- `captions: 'chunks'` shows 1–2 words at a time for the narrator (up to 3 for characters, short lines whole) with the full Georgian sentence underneath; the caption color follows the speaker.
- Voices: `tools/voices_kokoro.py <episode-folder>` makes natural neural voices with Kokoro (offline; narrator bm_george, Kito am_fenrir, boss am_michael, salesman am_puck). `autoFit: true` in the episode re-times shots to the real voice lengths.
- A narrator (`narr`) carries the story between short, realistic character lines; music runs under everything (`music:bright` theme, `brightSoft`, `dream`, `awkward`, `sad`, `sting`, `button`), with `duck` controlling how much it drops under voices.
- `look: { bloom: 0, lift: 0, noDof: true, noFog: true` gives the crisp, glow-free look; toon cutouts redraw only their on-screen part at full texture resolution.
- `look: { sat, vig, grain, exposure: {set: value}, env, warm: {set: value} }` sets the per-episode grade.

## Episode 2 additions (`episodes/kito/sleep-on-it`)
- **Sophie** (`characters/sophie.js`): long hair, cardigan, skirt, lashes, lips; voice `bf_emma`. New toon look options: `hair: 'long'`, `top: 'cardigan'`, `skirt`, `lashes`, `lips`, `earrings`, `necklace`.
- New toon poses: `armsCrossed holdMug sipMug explain shrug handOver hugPillow sleepCar readPapers pointSelf`; props `mug pillow blanket page`; one raised eyebrow (`brow1`), per-eye opening (`eyeL`, `eyeR`); expressions `deadpan unimpressed sarcastic oneBrow surprisedFlat asleep sheepish grin`.
- Cutouts now breathe, sway, gesture while they speak and move their eyes on their own (all deterministic in time, safe for split rendering).
- `sets: ['home']` builds only the sets an episode needs. Shot keys: `tint` (cutout color at night), `glass` (car window opacity), `page` (contract page 1–3 on the coffee table).
- fx: `drive:x0>x1` (car rolls, brakes, nose-dives and rebounds; arg = seconds), `lights:1|0`, `curtain:0..1`; sfx `engine cardoor crickets dog paper sip brake pillow`; ambience `night`, `living`.
- A dialogue line with `nocap: true` is spoken without captions (e.g. when a time card already shows it).

## Make a new episode from a topic

1. Copy `episodes/kito/the-raise` to `episodes/<series>/<new-id>` (the 3D original is `episodes/kito/the-raise-3d`).
2. Write the story in the 5-beat structure above. Put each spoken line in `lines.json` (`[id, speaker, text, speed]`; speed 1.0 normal, 1.2–1.3 for quiet/hesitant lines) and in `dialogue` in `episode.js` with its Georgian translation.
3. Generate voices: `tools/voices.sh episodes/<new-id>` (prints each clip's length; use them to space the `say` offsets).
4. Edit the `shots` list. Each shot: `dur`, `set`, `cam`, optional `say`, `do` (actor keys: `place`, `pose`, `expr`, `look`, any parameter), `fx` (`sfx:…`, `music:…`, `card:…`, `attach:obj>where`, `screen:obj>state`, `sign`, `flash`).
5. Open `index.html?ep=<new-id>` and press play. New sets or props go in `engine/sets.js`; new poses/expressions in `engine/character.js`.

Camera shortcuts: `rel: 'kito'` places the camera relative to an actor's face (`+z` = in front of the face, `-x` = the actor's right); `obj: 'car' | 'desk' | 'kitoPhone'` relative to a prop.

Available moods: `happy`, `proud`, `dream`, `tense`, `awkward`, `sad`, `sting`, `button`, `none`. SFX: `ding ring scribble thunk whoosh gulp hangup pickup handshake tick sparkle scratch horn bird`.

## Render an MP4

Serve the folder (`python3 -m http.server`), then run the Playwright renderer (`node render.js frames 30 <worker> <workers> <episode-folder>`) to save every frame of `index.html?render=1` plus the offline audio mix, and join them:

```bash
ffmpeg -framerate 30 -i frames/f%05d.jpg -i frames/audio.wav -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -shortest kito.mp4
```
