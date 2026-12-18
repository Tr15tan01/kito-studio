# Natural neural voices with Kokoro (offline): python voices_kokoro.py <episode-folder>
# Each speaker's voice comes from characters/<name>.js  ->  voice: { kokoro: '<voice>', speed: <n> }
import sys, json, subprocess, os, re, glob, soundfile as sf
from kokoro_onnx import Kokoro
EP = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = {}
for f in glob.glob(f'{HERE}/../characters/*.js'):
    m = re.search(r"voice:\s*\{\s*kokoro:\s*'([\w]+)'\s*,\s*speed:\s*([\d.]+)", open(f).read())
    if m: VOICE['narr' if os.path.basename(f) == 'narrator.js' else os.path.basename(f)[:-3]] = (m.group(1), float(m.group(2)))
k = Kokoro(f'{HERE}/kokoro/kokoro-v1.0.onnx', f'{HERE}/kokoro/voices-v1.0.bin')
lines = json.load(open(f'{EP}/lines.json')); man = {}
os.makedirs(f'{EP}/voice', exist_ok=True)
for row in lines:
    lid, who, text = row[0], row[1], row[2]
    v, sp = VOICE[who]
    if len(row) > 4: sp = row[4]          # optional per-line speed override
    audio, sr = k.create(text, voice=v, speed=sp, lang='en-us' if not v.startswith('b') else 'en-gb')
    tmp = f'{EP}/voice/_{lid}.wav'; sf.write(tmp, audio, sr)
    out = f'{EP}/voice/{lid}.mp3'
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-ac', '1', '-b:a', '128k', out], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
    os.remove(tmp); man[lid] = round(d, 3); print(lid, who, v, man[lid])
json.dump(man, open(f'{EP}/voice/manifest.json', 'w'), indent=0)
