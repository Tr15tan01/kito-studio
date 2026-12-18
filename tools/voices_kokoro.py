# Natural neural voices with Kokoro (offline): python voices_kokoro.py <episode-folder>
# Each speaker's voice comes from characters/<name>.js  ->  voice: { kokoro: '<voice>', speed: <n> }
# lines.json rows: [id, speaker, text, speed?, phonemes?]  (speed overrides the character's speed; phonemes force the pronunciation)
# A voice can be a blend: 'am_michael:0.6,am_fenrir:0.4'. A 6th column names a delivery preset: 'angry' (higher, pushed, louder).
PRESET = {'angry': ('asetrate=24000*1.09,aresample=24000,atempo=0.97,highpass=f=140,aeval=exprs=tanh(2.4*val(0))/tanh(2.4):c=same,equalizer=f=2800:t=q:w=1.2:g=5,', 'loudnorm=I=-12.5:TP=-1')}
import sys, json, subprocess, os, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
EP = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
js = "import {CHARACTERS as C} from './characters/index.js'; console.log(JSON.stringify(Object.fromEntries(Object.entries(C).map(([k,v])=>[k,v.voice]))))"
VOICE = json.loads(subprocess.run(['node', '--no-warnings', '--input-type=module', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
k = Kokoro(f'{HERE}/kokoro/kokoro-v1.0.onnx', f'{HERE}/kokoro/voices-v1.0.bin')
lines = json.load(open(f'{EP}/lines.json')); man = {}
only = set(sys.argv[2:])  # optional: regenerate only these line ids
os.makedirs(f'{EP}/voice', exist_ok=True)
for row in lines:
    lid, who, text = row[0], row[1], row[2]
    if only and lid not in only: continue
    v, sp = VOICE[who]['kokoro'], VOICE[who].get('speed', 1.0); vname = v
    if len(row) > 3 and row[3]: sp = row[3]
    lang = 'en-gb' if v.startswith('b') else 'en-us'
    if ':' in v: v = sum(k.get_voice_style(n) * float(w) for n, w in (x.split(':') for x in v.split(',')))
    ph = row[4] if len(row) > 4 and row[4] else None
    audio, sr = k.create(ph or text, voice=v, speed=sp, lang=lang, is_phonemes=bool(ph))
    tmp = f'/tmp/kv_{lid}.wav'; sf.write(tmp, audio, sr)
    out = f'{EP}/voice/{lid}.mp3'
    pre, norm = PRESET.get(row[5] if len(row) > 5 else None, ('', 'loudnorm=I=-16:TP=-1.5'))
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', tmp, '-af', pre + 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,' + norm, '-ar', '44100', '-ac', '1', '-b:a', '128k', out], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
    man[lid] = round(d, 3); print(lid, who, vname, man[lid])
old = json.load(open(f'{EP}/voice/manifest.json')) if only and os.path.exists(f'{EP}/voice/manifest.json') else {}
json.dump({**old, **man}, open(f'{EP}/voice/manifest.json', 'w'), indent=0)
