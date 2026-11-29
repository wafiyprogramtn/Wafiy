"""Generate narration per beat with Kokoro and build the episode timeline.

usage: python pipeline/tts.py episodes/ep01-costco
"""
import json, sys, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

FPS = 30
SR_OUT = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ep = sys.argv[1]
script = json.load(open(os.path.join(ep, "script.json")))
voice = script.get("voice", "af_heart")
lang = script.get("lang", "en-us")
speed = script.get("speed", 1.0)

k = Kokoro(os.path.join(ROOT, "models/kokoro-v1.0.onnx"), os.path.join(ROOT, "models/voices-v1.0.bin"))

def resample(x, sr_in, sr_out):
    from scipy.signal import resample_poly
    from math import gcd
    g = gcd(sr_in, sr_out)
    return resample_poly(x, sr_out // g, sr_in // g).astype(np.float32)

def trim(x, thr=0.004):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(0.02 * SR_OUT)); b = min(len(x), idx[-1] + int(0.06 * SR_OUT))
    return x[a:b]

HEAD = 0.20      # silence at scene start
BEAT_GAP = 0.40  # silence between beats
TAIL = 0.55      # silence at scene end
CHAPTER_HEAD, CHAPTER_TAIL = 0.55, 0.9

track = []
t = 0.0
timeline = {"fps": FPS, "title": script["title"], "scenes": []}
cache_dir = os.path.join(ep, "build", "tts"); os.makedirs(cache_dir, exist_ok=True)

def frames(sec):
    return int(round(sec * FPS))

for sc in script["scenes"]:
    is_ch = sc["type"] == "chapter"
    head = CHAPTER_HEAD if is_ch else HEAD
    tail = CHAPTER_TAIL if is_ch else TAIL
    if not sc["beats"]:  # silent scene (end screen): fixed length
        head, tail = 0.0, float(sc.get("props", {}).get("seconds", 15))
    scene_start = t
    track.append(np.zeros(int(head * SR_OUT), np.float32)); t += head
    beats = []
    for i, text in enumerate(sc["beats"]):
        cache = os.path.join(cache_dir, f"{sc['id']}_{i}.wav")
        key = f"{voice}|{speed}|{text}"
        keyf = cache + ".key"
        if os.path.exists(cache) and os.path.exists(keyf) and open(keyf).read() == key:
            a, _ = sf.read(cache, dtype="float32")
        else:
            s, sr = k.create(text, voice=voice, speed=speed, lang=lang)
            a = trim(resample(np.asarray(s, np.float32), sr, SR_OUT))
            sf.write(cache, a, SR_OUT); open(keyf, "w").write(key)
        beats.append({"text": text, "start": frames(t - scene_start), "dur": frames(len(a) / SR_OUT)})
        track.append(a); t += len(a) / SR_OUT
        if i < len(sc["beats"]) - 1:
            track.append(np.zeros(int(BEAT_GAP * SR_OUT), np.float32)); t += BEAT_GAP
    track.append(np.zeros(int(tail * SR_OUT), np.float32)); t += tail
    # snap scene boundary to a frame so audio and video stay locked
    end_f = frames(t)
    pad = end_f / FPS - t
    if pad > 0:
        track.append(np.zeros(int(round(pad * SR_OUT)), np.float32)); t += pad
    timeline["scenes"].append({"id": sc["id"], "type": sc["type"], "props": sc.get("props", {}),
                               "start": frames(scene_start), "dur": end_f - frames(scene_start), "beats": beats})
    print(f"{sc['id']:12s} {t:7.1f}s")

voice_track = np.concatenate(track)
timeline["total"] = frames(t)
os.makedirs(os.path.join(ep, "build"), exist_ok=True)
sf.write(os.path.join(ep, "build", "voice.wav"), voice_track, SR_OUT)
json.dump(timeline, open(os.path.join(ep, "build", "timeline.json"), "w"), indent=1)
print("total", round(t / 60, 2), "min")
