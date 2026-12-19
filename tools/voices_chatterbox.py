# Realistic, emotional voices with Chatterbox (offline, voice cloning):
#   HF_HUB_DISABLE_XET=1 tools/cbvenv/bin/python tools/voices_chatterbox.py <episode-folder> [lineId,lineId...]
# A character uses it with  voice: { ref: '<file>.wav', ex: <0.25..1>, cfg: <0.2..0.7> }  in characters/<name>.js
# (ref = a ~10 s clip in characters/voices/; ex = emotion exaggeration, higher = more intense;
#  cfg = pacing guidance, lower = slower and more deliberate). Speakers without `ref` are left to voices_kokoro.py.
# A lines.json row may end with an options object: [id, who, text, _, speed, {"ex": 0.8, "cfg": 0.3, "takes": 4}].
# Every line is generated in several takes; each take is transcribed with Whisper and the take that says the
# text most exactly wins (ties: the take closest to the median length, so no rushed or dragged outliers).
# Setup: uv venv -p 3.11 tools/cbvenv && VIRTUAL_ENV=tools/cbvenv uv pip install chatterbox-tts faster-whisper "setuptools<81"
import sys, json, subprocess, os, re, glob
import numpy as np, soundfile as sf, torch
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel

EP = sys.argv[1]; ONLY = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else None
HERE = os.path.dirname(os.path.abspath(__file__)); CH = f'{HERE}/../characters'
VOICE = {}
for f in glob.glob(f'{CH}/*.js'):
    m = re.search(r"voice:\s*\{([^}]*)\}", open(f).read())
    if not m or 'ref:' not in m.group(1): continue
    g = lambda k, d=None: (re.search(k + r"\s*:\s*'?([\w.+-]+)'?", m.group(1)) or [None, d])[1]
    VOICE[os.path.basename(f)[:-3]] = (f'{CH}/voices/{g("ref")}', float(g('ex', 0.5)), float(g('cfg', 0.5)))

norm = lambda s: re.sub(r"[^a-z0-9' ]", ' ', s.lower().replace('’', "'").replace("in'", 'ing')).split()
def wer(ref, hyp):
    r, h = norm(ref), norm(hyp); d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(h) + 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (r[i - 1] != h[j - 1]))
    return d[len(h)] / max(1, len(r))

lines = json.load(open(f'{EP}/lines.json')); mf = f'{EP}/voice/manifest.json'
man = json.load(open(mf)) if os.path.exists(mf) else {}
todo = [r for r in lines if r[1] in VOICE and (not ONLY or r[0] in ONLY)]
if not todo: sys.exit('no lines with a Chatterbox voice')
tts = ChatterboxTTS.from_pretrained(device='cuda' if torch.cuda.is_available() else 'cpu')
asr = WhisperModel('small.en', device='cpu', compute_type='int8')
os.makedirs(f'{EP}/voice', exist_ok=True)
for row in todo:
    lid, who, text = row[:3]; opt = row[5] if len(row) > 5 and isinstance(row[5], dict) else {}
    ref, ex, cfg = VOICE[who]; ex = opt.get('ex', ex); cfg = opt.get('cfg', cfg)
    takes = []
    for k in range(opt.get('takes', 3)):
        torch.manual_seed(1000 * k + 7)
        a = tts.generate(text, audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg).squeeze().numpy()
        tmp = f'{EP}/voice/_{lid}_{k}.wav'; sf.write(tmp, a, tts.sr)
        hyp = ' '.join(s.text for s in asr.transcribe(tmp, beam_size=5)[0])
        takes.append((wer(text, hyp), len(a) / tts.sr, tmp, hyp))
    med = float(np.median([t[1] for t in takes]))
    best = min(takes, key=lambda t: (round(t[0], 3), abs(t[1] - med)))
    out = f'{EP}/voice/{lid}.mp3'
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', best[2], '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-ac', '1', '-b:a', '128k', out], check=True)
    for t in takes: os.remove(t[2])
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
    man[lid] = round(d, 3); json.dump(man, open(mf, 'w'), indent=0)
    print(f'{lid:4s} {who:5s} ex={ex} cfg={cfg} {man[lid]:.2f}s  wer={best[0]:.2f}  "{best[3].strip()}"  (takes: {", ".join(f"{t[0]:.2f}/{t[1]:.1f}s" for t in takes)})', flush=True)
