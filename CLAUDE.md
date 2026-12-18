# Kito Studio — instructions for Claude

Vertical 9:16 comedy shorts (about 50–60 s) for Georgian learners of English, made with three.js only. One repo for every series and character: shared `engine/`, a character library in `characters/`, episodes in `episodes/<series>/<episode>/`. Read `README.md` for the engine guide. Do NOT re-study the reference video: the style below is final.

## Characters
- Every character is one file in `characters/<name>.js`: `look` (2D cutout params for `engine/toon.js`), `voice` (Kokoro voice + speed), `personality`. Register it in `characters/index.js`.
- Episodes pick their cast with `cast: cast('kito', 'boss')`. Lines in `lines.json` use the character's file name as speaker (`narr` = narrator).
- Kokoro has male and female voices (am_*, bm_*, af_*, bf_*). Give every recurring character a distinct voice.
- A new look feature (long hair, dress, hat…) is added once to `engine/toon.js` and becomes available to all series.

## Style (locked — "The Raise" is the template: `episodes/kito/the-raise/`)
- Flat 2D cutout characters (`style: 'toon'`, `engine/toon.js`) inside bright, toy-like 3D sets (office, showroom, street).
- Kito (first series): Georgian man, ~38, big black mustache, short black hair, yellow jacket. Optimistic, impulsive, awkward.
- Narrator (`narr`) carries the story; characters speak short, natural, realistic lines. Hook first (flash-forward), then "X hours earlier", punchline at the end, then a lesson card.
- All speech in English; captions 1–2 words at a time (`captions: 'chunks'`), full Georgian sentence underneath.
- Crisp look: `look: { bloom: 0, lift: 0, noDof: true, noFog: true, grain: 0, sat: 1.2, vig: 0.1 }`, `autoFit: true`.
- Music always on: `music:bright` theme, `dream` for desire, `scratch` + `none` on the twist, `awkward`, `sad`, `sting`, `button` at the end.
- No childish slapstick; comedy from awkward pauses and reactions.

## Making a new episode (token-saving workflow)
1. Copy `episodes/kito/the-raise/` to `episodes/<series>/<slug>/` (fix the `characters/index.js` import depth); write `lines.json` (id, who, text) and the shots in `episode.js`, reusing existing sets, poses and camera patterns.
2. Voices: `tools/kvenv/bin/python tools/voices_kokoro.py episodes/<series>/<slug>` (voices come from `characters/*.js`). If `tools/kvenv` or `tools/kokoro/` is missing: create the venv, `pip install kokoro-onnx soundfile`, and download `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the GitHub releases of thewh1teagle/kokoro-onnx (tag model-files-v1.0).
3. Serve: `python3 -m http.server 8765` in this folder. Check ONE frame per shot (about 25 stills, in 2–3 contact sheets), fix, re-check only the changed shots.
4. Render once: `node tools/render.js <frames-dir> 30 <worker> 4 <series>/<slug>` with workers 0–3 in parallel (restart any stalled worker; it skips finished frames), then
   `ffmpeg -framerate 30 -i <dir>/f%05d.jpg -i <dir>/audio.wav -c:v libx264 -pix_fmt yuv420p -crf 17 -preset slow -tune animation -c:a aac -b:a 192k -shortest -movflags +faststart KITO_<Title>.mp4`
5. Send the MP4; keep chat replies short.

## Series 2 — English After Dark (`episodes/after-dark/`)
- Slang for 18–25. Night Tbilisi set `tbilisi` (`engine/city.js`): avenue, zebra crossing, signals, taxi (`ride: 'car'` to seat a toon), smoke, filming crowd; per-shot `city: {...}` keys are documented at the top of the set builder.
- Cast: alto (hood, lime captions), gio (films everything), nika (a stranger, taxi driver), nata (slow grandma who can run), narrator `night` (`narrator: 'night'`).
- Voices (human-sounding): `HF_HUB_DISABLE_XET=1 tools/cbvenv/bin/python tools/voices_chatterbox.py episodes/after-dark/<slug>` (Chatterbox, trained on real speech). Each character's Kokoro voice reading its `voice.ref` sentence is the voice prompt (keeps the timbre); `voice.ex` = expressiveness (0.45 calm … 0.95 shouting); Whisper transcribes up to 4 takes per line and keeps the one that matches the script (`voice/takes.json` logs what it heard); `...` inside a line = a real pause (each phrase is its own take); 6th column `'angry'` = high exaggeration; optional 7th column `{"say": "respelling", "ex": 0.7, "pause": 0.5}`. Setup: `python3.11 -m venv tools/cbvenv && tools/cbvenv/bin/pip install chatterbox-tts==0.1.7`; models come from huggingface.co (+ us.aws.cdn.hf.co), about 20 s per take on CPU.
- Kokoro (`voices_kokoro.py`, Kito series): high-grade voices (af_heart, bf_emma, am_michael/am_fenrir/am_puck, bm_george/bm_fable) or blends `'a:0.6,b:0.4'`; a 5th lines.json column of phonemes forces a pronunciation ("Nah." → `nˈaː.`, "Gotta" → `ɡˈɑɾə`); 6th column `'angry'`.
- Toons: episode key `limbs: 'full'` gives trousers/full sleeves (After Dark); the default thin stick limbs are the Kito-series look. Gait is distance-driven (planted feet, IK knees, stride from speed; `look.stride` scales it, `slow: 0.35` = slow-motion strides), `walk`, `run: 1`. Key easing `ease: 'linear' | 'walk' | 'in' | 'out'` (use `'walk'`/`'linear'` for walking moves; a later key truncates an earlier move). Billboards tilt toward high (aerial) cameras. Short captions are held until readable.
- Cars: `engine/car2.js` `sedan()` (sculpted modern body, LED lights, alloys; `taxi: true` livery, `interior: true`) used for the taxi and traffic.
- Extra cards (`engine/ui.js`): `title` (neon), `slang`, `phone` (`mode: 'feed'` views counter + comments, `mode: 'chat'`). Music: `lofi` / `lofiLow` theme, `hero` for the standoff.
- Template: `episodes/after-dark/main-character/`. Quick checks: `node tools/stills.js <series/ep> <outdir> shots 0.4`.
