# Natural neural voices with Kokoro (offline): python voices_kokoro.py <episode-folder>
# Each speaker's voice comes from characters/<name>.js  ->  voice: { kokoro: '<voice>', speed: <n> }
import sys, json, subprocess, os, soundfile as sf
from kokoro_onnx import Kokoro
EP = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = {'narr': ('bm_george', 1.08), 'kito': ('am_fenrir', 1.0), 'boss': ('am_michael', 1.02), 'sales': ('am_puck', 1.05)}
k = Kokoro(f'{HERE}/kokoro/kokoro-v1.0.onnx', f'{HERE}/kokoro/voices-v1.0.bin')
lines = json.load(open(f'{EP}/lines.json')); man = {}
os.makedirs(f'{EP}/voice', exist_ok=True)
for row in lines:
    lid, who, text = row[0], row[1], row[2]
    v, sp = VOICE[who]
    if len(row) > 4: sp = row[4]          # optional per-line speed override
    audio, sr = k.create(text, voice=v, speed=sp, lang='en-us' if not v.startswith('b') else 'en-gb')
    tmp = f'/tmp/kv_{lid}.wav'; sf.write(tmp, audio, sr)
    out = f'{EP}/voice/{lid}.mp3'
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', tmp, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-ac', '1', '-b:a', '128k', out], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
    man[lid] = round(d, 3); print(lid, who, v, man[lid])
json.dump(man, open(f'{EP}/voice/manifest.json', 'w'), indent=0)
