# Natural neural voices with Kokoro (offline): python voices_kokoro.py <episode-folder> [lineId ...]   (ids may also be comma-separated)
# Each speaker's voice comes from characters/<name>.js  ->  voice: { kokoro: '<voice>', speed: <n>, pause: <sec> }
#   A voice can be a blend: 'am_michael:0.6,am_fenrir:0.4' or 'a+b' (60/40).
#   pause = silence after each sentence ('.', '?', '!', '…') inside a line.
# lines.json rows: [id, speaker, text, speed?, phonemes-or-speed?, preset?]
#   speed overrides the character's speed; a 5th column string forces the pronunciation (phonemes), a number is a speed;
#   a 6th column names a delivery preset: 'angry' (higher, pushed, louder).
PRESET = {'angry': ('asetrate=24000*1.09,aresample=24000,atempo=0.97,highpass=f=140,aeval=exprs=tanh(2.4*val(0))/tanh(2.4):c=same,equalizer=f=2800:t=q:w=1.2:g=5,', 'loudnorm=I=-12.5:TP=-1')}
import sys, json, subprocess, os, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
EP = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ONLY = {i for a in sys.argv[2:] for i in a.split(',') if i}
js = "import {CHARACTERS as C} from './characters/index.js'; console.log(JSON.stringify(Object.fromEntries(Object.entries(C).map(([k,v])=>[k,v.voice]))))"
VOICE = json.loads(subprocess.run(['node', '--no-warnings', '--input-type=module', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
k = Kokoro(f'{HERE}/kokoro/kokoro-v1.0.onnx', f'{HERE}/kokoro/voices-v1.0.bin')
def style(v):
    if ':' in v: return sum(k.get_voice_style(n) * float(w) for n, w in (x.split(':') for x in v.split(',')))
    if '+' in v: a, b = v.split('+'); return k.get_voice_style(a) * 0.6 + k.get_voice_style(b) * 0.4
    return v
def trim(a, thr=0.02, win=480):
    n = len(a) // win; r = np.sqrt((a[:n * win].reshape(n, win) ** 2).mean(1)); i = np.where(r > thr)[0]
    return a[max(0, i[0] * win - 240):(i[-1] + 1) * win + 600] if len(i) else a
lines = json.load(open(f'{EP}/lines.json')); mf = f'{EP}/voice/manifest.json'
man = json.load(open(mf)) if ONLY and os.path.exists(mf) else {}
os.makedirs(f'{EP}/voice', exist_ok=True)
for row in lines:
    lid, who, text = row[0], row[1], row[2]
    if ONLY and lid not in ONLY: continue
    V = VOICE[who]; v, sp, pause = V['kokoro'], V.get('speed', 1.0), V.get('pause', 0)
    if len(row) > 3 and isinstance(row[3], (int, float)): sp = row[3]
    ph = row[4] if len(row) > 4 and isinstance(row[4], str) and row[4] else None
    if len(row) > 4 and isinstance(row[4], (int, float)): sp = row[4]
    lang = 'en-gb' if v.startswith('b') else 'en-us'
    sr = 24000
    if ph: audio, sr = k.create(ph, voice=style(v), speed=sp, lang=lang, is_phonemes=True)
    else:
        parts = [p for p in re.split(r'(?<=[.?!…])\s+', text) if p.strip()] if pause > 0 else [text]
        chunks = []
        for i, p in enumerate(parts):
            a, sr = k.create(p, voice=style(v), speed=sp * (0.94 if i == len(parts) - 1 and len(parts) > 1 else 1), lang=lang)
            chunks += [trim(a) if pause > 0 else a, np.zeros(int(sr * pause * (1.3 if p.endswith('…') or p.endswith('...') else 1)), dtype=a.dtype)]
        audio = np.concatenate(chunks[:-1] if len(chunks) > 1 else chunks)
    tmp = f'{EP}/voice/_{lid}.wav'; sf.write(tmp, audio, sr)
    out = f'{EP}/voice/{lid}.mp3'
    pre, norm = PRESET.get(row[5] if len(row) > 5 else None, ('', 'loudnorm=I=-16:TP=-1.5'))
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', tmp, '-af', pre + 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,' + norm, '-ar', '44100', '-ac', '1', '-b:a', '128k', out], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
    os.remove(tmp); man[lid] = round(d, 3); print(lid, who, V['kokoro'], man[lid])
json.dump(man, open(mf, 'w'), indent=0)
