# Natural neural voices with Kokoro (offline): python voices_kokoro.py <episode-folder> [lineId,lineId...]
# Each speaker's voice comes from characters/<name>.js  ->  voice: { kokoro: '<voice>[+<voice2>]', speed: <n>, pause: <sec> }
#   '+' blends two Kokoro voices (60/40); pause = silence after each sentence ('.', '?', '!', '…') inside a line.
#   A row may end with a per-line speed override: [id, who, text, _, speed]. Pass line ids to regenerate only those.
import sys, json, subprocess, os, re, glob, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
EP = sys.argv[1]; ONLY = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else None
HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = {}
for f in glob.glob(f'{HERE}/../characters/*.js'):
    src = open(f).read(); m = re.search(r"voice:\s*\{([^}]*)\}", src)
    if not m: continue
    body = m.group(1)
    if 'ref:' in body: continue   # this speaker uses Chatterbox (tools/voices_chatterbox.py)
    g = lambda k, d=None: (re.search(k + r"\s*:\s*'?([\w.+]+)'?", body) or [None, d])[1]
    VOICE['narr' if os.path.basename(f) == 'narrator.js' else os.path.basename(f)[:-3]] = (g('kokoro'), float(g('speed', 1)), float(g('pause', 0)))
k = Kokoro(f'{HERE}/kokoro/kokoro-v1.0.onnx', f'{HERE}/kokoro/voices-v1.0.bin')
def style(v):
    if '+' not in v: return v
    a, b = v.split('+'); return k.get_voice_style(a) * 0.6 + k.get_voice_style(b) * 0.4
def trim(a, thr=0.02, win=480):
    n = len(a) // win; r = np.sqrt((a[:n * win].reshape(n, win) ** 2).mean(1)); i = np.where(r > thr)[0]
    return a[max(0, i[0] * win - 240):(i[-1] + 1) * win + 600] if len(i) else a
lines = json.load(open(f'{EP}/lines.json')); mf = f'{EP}/voice/manifest.json'
man = json.load(open(mf)) if os.path.exists(mf) else {}
os.makedirs(f'{EP}/voice', exist_ok=True)
for row in lines:
    lid, who, text = row[0], row[1], row[2]
    if ONLY and lid not in ONLY: continue
    if who not in VOICE: continue
    v, sp, pause = VOICE[who]
    if len(row) > 4: sp = row[4]
    lang = 'en-gb' if v.startswith('b') else 'en-us'
    parts = [p for p in re.split(r'(?<=[.?!…])\s+', text) if p.strip()] if pause > 0 else [text]
    chunks = []; sr = 24000
    for i, p in enumerate(parts):
        a, sr = k.create(p, voice=style(v), speed=sp * (0.94 if i == len(parts) - 1 and len(parts) > 1 else 1), lang=lang)
        chunks += [trim(a), np.zeros(int(sr * pause * (1.3 if p.endswith('…') or p.endswith('...') else 1)), dtype=a.dtype)]
    audio = np.concatenate(chunks[:-1] if len(chunks) > 1 else chunks)
    tmp = f'{EP}/voice/_{lid}.wav'; sf.write(tmp, audio, sr)
    out = f'{EP}/voice/{lid}.mp3'
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-ac', '1', '-b:a', '128k', out], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
    os.remove(tmp); man[lid] = round(d, 3); print(lid, who, v, man[lid])
json.dump(man, open(mf, 'w'), indent=0)
