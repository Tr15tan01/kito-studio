# Human-sounding voices with Chatterbox (Resemble AI, MIT licence; trained on real speech):
#   tools/cbvenv/bin/python tools/voices_chatterbox.py <episode-folder> [lineId ...]   (ids may be comma-separated)
# Setup once: python3.11 -m venv tools/cbvenv && tools/cbvenv/bin/pip install chatterbox-tts==0.1.7
#   (the models download from huggingface.co on the first run; tools/kvenv + tools/kokoro are needed for the voice prompts).
# Each character keeps its Kokoro timbre: a ~8 s Kokoro clip of characters/<name>.js voice.ref is the voice prompt, and
# Chatterbox supplies natural rhythm and intonation. Several takes per line; Whisper transcribes each take and the take
# whose words match the script best (at a plausible pace) is kept.
# lines.json rows: [id, speaker, text, speed?, phonemes-or-speed?, preset?, {say, ex, cfg, takes}?]
#   phonemes are ignored here (write a respelling in the 7th column's "say" instead); preset 'angry' = high exaggeration.
#   voice.ex in the character file sets how expressive that character is (0.25 flat ... 1.0 very emotional).
import sys, json, subprocess, os, re, random, zlib, numpy as np, torch, soundfile as sf
EP = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ONLY = {i for a in sys.argv[2:] for i in a.split(',') if i}
js = "import {CHARACTERS as C} from './characters/index.js'; console.log(JSON.stringify(Object.fromEntries(Object.entries(C).map(([k,v])=>[k,v.voice]))))"
VOICE = json.loads(subprocess.run(['node', '--no-warnings', '--input-type=module', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
torch.set_num_threads(os.cpu_count() or 4)

# ---- voice prompts (Kokoro, cached in tools/cbref/)
REF = f'{HERE}/cbref'; os.makedirs(REF, exist_ok=True)
KOK = """
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
v, sp, text, out, d = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]
k = Kokoro(d + '/kokoro-v1.0.onnx', d + '/voices-v1.0.bin')
st = (lambda v: sum(k.get_voice_style(n) * float(w) for n, w in (x.split(':') for x in v.split(','))) if ':' in v else v)(v)
a, sr = k.create(text, voice=st, speed=sp, lang='en-gb' if v.startswith('b') else 'en-us'); sf.write(out, a, sr)
"""
def ref_for(who):
    V = VOICE[who]; text = V.get('ref'); assert text, f'characters/{who}.js needs voice.ref'
    tag = re.sub(r'[^a-z0-9]+', '_', f"{who}_{V['kokoro']}_{V.get('speed', 1)}_{zlib.crc32(text.encode()) % 99999}".lower())
    path = f'{REF}/{tag}.wav'
    if not os.path.exists(path):
        subprocess.run([f'{HERE}/kvenv/bin/python', '-c', KOK, V['kokoro'], str(V.get('speed', 1.0)), text, path, f'{HERE}/kokoro'], check=True)
    return path

# ---- models
from chatterbox.tts import ChatterboxTTS
from transformers import pipeline
tts = ChatterboxTTS.from_pretrained(device='cpu')
asr = pipeline('automatic-speech-recognition', model='openai/whisper-base.en', device='cpu')
norm = lambda s: re.sub(r'\s+', ' ', re.sub(r"[^a-z0-9' ]", ' ', s.lower().replace('’', "'"))).strip().split()
def wer(ref, hyp):
    r, h = norm(ref), norm(hyp); d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1): prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
    return d[len(h)] / max(1, len(r))
def trim(a, sr, thr=0.012):
    n = len(a) // 240; r = np.sqrt((a[:n * 240].reshape(n, 240) ** 2).mean(1)); i = np.where(r > thr)[0]
    return a[max(0, i[0] * 240 - 480):min(len(a), (i[-1] + 1) * 240 + 2400)] if len(i) else a

def take(lid, part, say, script, who, ex, cfg, n):
    """up to n takes of one phrase; Whisper checks each, the best match at a natural pace wins"""
    words = len(norm(script)); best = None
    for k in range(n):
        seed = (sum(map(ord, lid)) * 7919 + part * 15485863 + k * 104729) % 2**31; torch.manual_seed(seed); random.seed(seed); np.random.seed(seed)
        wav = tts.generate(say, audio_prompt_path=ref_for(who), exaggeration=ex, cfg_weight=cfg, temperature=0.8)
        a = trim(wav.squeeze(0).numpy().astype(np.float32), tts.sr); d = len(a) / tts.sr
        hyp = asr({'raw': a, 'sampling_rate': tts.sr})['text']
        rate = words / max(d, 0.2)   # words per second: natural speech is about 1.5-4
        score = wer(script, hyp) + 0.15 * max(0, rate - 4.2) + 0.15 * max(0, 1.3 - rate) + (0.5 if d > 1.2 + words * 0.75 else 0)
        print(f'  {lid}{"/" + str(part) if part else ""} take {k}: {d:.2f}s wer {wer(script, hyp):.2f} rate {rate:.1f}  "{hyp.strip()}"', flush=True)
        if best is None or score < best[0] - 1e-6: best = (score, a, k, hyp.strip())
        if score == 0 and k >= 1: break
    return best
def phrases(s):  # '...' / '…' followed by more words = a dramatic pause, which Chatterbox rushes: each phrase becomes its own take
    bits = re.split(r'(\.\.\.|…)\s+', s.strip())
    return [p for p in (bits[i] + (bits[i + 1] if i + 1 < len(bits) else '') for i in range(0, len(bits), 2)) if p.strip()]

lines = json.load(open(f'{EP}/lines.json')); mf = f'{EP}/voice/manifest.json'
man = json.load(open(mf)) if ONLY and os.path.exists(mf) else {}
log = json.load(open(f'{EP}/voice/takes.json')) if os.path.exists(f'{EP}/voice/takes.json') else {}
os.makedirs(f'{EP}/voice', exist_ok=True)
for row in lines:
    lid, who, text = row[0], row[1], row[2]
    if ONLY and lid not in ONLY: continue
    V = VOICE[who]; o = row[6] if len(row) > 6 and isinstance(row[6], dict) else {}
    angry = len(row) > 5 and row[5] == 'angry'
    say = o.get('say', text); ex = o.get('ex', 0.95 if angry else V.get('ex', 0.5)); cfg = o.get('cfg', 0.3 if angry else 0.5)
    parts, sparts = phrases(text), phrases(say)
    if len(parts) != len(sparts): parts, sparts = [text], [say]
    gap = np.zeros(int(o.get('pause', 0.42) * tts.sr), np.float32); chunks, picks = [], []
    for i, (pt, ps) in enumerate(zip(parts, sparts)):
        b = take(lid, i, ps, pt, who, ex, cfg, o.get('takes', 4)); chunks += [b[1], gap]; picks.append(b)
    best = (round(sum(b[0] for b in picks), 3), np.concatenate(chunks[:-1]), '+'.join(str(b[2]) for b in picks), ' / '.join(b[3] for b in picks))
    tmp = f'{EP}/voice/_{lid}.wav'; sf.write(tmp, best[1], tts.sr)
    out = f'{EP}/voice/{lid}.mp3'
    loud = 'loudnorm=I=-13:TP=-1' if angry else 'loudnorm=I=-16:TP=-1.5'
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', tmp, '-af', 'highpass=f=70,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,' + loud,
                    '-ar', '44100', '-ac', '1', '-b:a', '128k', out], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], capture_output=True, text=True).stdout)
    os.remove(tmp); man[lid] = round(d, 3); log[lid] = {'take': best[2], 'heard': best[3], 'score': round(best[0], 3)}
    print(lid, who, f'take {best[2]}', man[lid], f'"{best[3]}"', flush=True)
json.dump(man, open(mf, 'w'), indent=0); json.dump(log, open(f'{EP}/voice/takes.json', 'w'), indent=0)
