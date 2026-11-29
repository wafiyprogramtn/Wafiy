"""Sound design + music + final mix.

usage: python pipeline/audio.py episodes/ep01-costco
Inputs : build/voice.wav, build/cues.json
Output : build/mix.wav (48 kHz stereo, -14 LUFS, -1 dBTP)
"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
import pyloudnorm as pyln

SR = 48000
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- helpers
def t_axis(d):
    return np.arange(int(d * SR)) / SR

def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)

def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'lowpass', fs=SR, output='sos'), x, axis=0)

def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'highpass', fs=SR, output='sos'), x, axis=0)

def st(x, pan=0.0):
    """mono -> stereo with constant-power pan (-1..1)"""
    a = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)], 1)

def norm(x, peak=0.9):
    m = np.max(np.abs(x)) + 1e-9
    return x * (peak / m)

def make_ir(dur=1.4, decay=3.0, seed=1):
    r = np.random.default_rng(seed)
    t = t_axis(dur)
    env = np.exp(-decay * t)
    L = r.standard_normal(len(t)) * env
    R = r.standard_normal(len(t)) * env
    ir = np.stack([L, R], 1)
    ir = lp(ir, 6000)
    ir[: int(0.012 * SR)] = 0
    return ir / np.sqrt(np.sum(ir ** 2))

IR_S = make_ir(0.8, 6.0, 2)
IR_L = make_ir(2.2, 2.2, 3)

def reverb(x, ir=IR_S, wet=0.2):
    if x.ndim == 1:
        x = st(x)
    y = np.stack([fftconvolve(x[:, 0], ir[:, 0]), fftconvolve(x[:, 1], ir[:, 1])], 1)
    out = np.zeros_like(y)
    out[: len(x)] += x * (1 - wet)
    out += y * wet
    return out


# ---------------------------------------------------------------- SFX
def whoosh(dur=0.55, bands=(250, 420, 700, 1150, 1900, 3100, 5000), level=1.0, seed=0, pan_sweep=True):
    r = np.random.default_rng(seed)
    t = t_axis(dur); n = len(t); u = t / dur
    env = np.sin(np.pi * u) ** 2 * (1 - 0.3 * u)
    pos = np.sin(np.pi * u ** 0.8) * (len(bands) - 1)  # sweeps up then down
    out = np.zeros(n)
    for k, f in enumerate(bands):
        layer = bp(r.standard_normal(n), f / 1.5, min(f * 1.5, SR / 2 - 100))
        w = np.exp(-((pos - k) ** 2) / 1.2)
        out += layer * w
    out = norm(out * env) * level
    if pan_sweep:
        a = (np.clip(-0.6 + 1.2 * u, -1, 1) + 1) * np.pi / 4
        return np.stack([out * np.cos(a), out * np.sin(a)], 1)
    return st(out)

def pop(seed=0):
    r = np.random.default_rng(seed)
    f0 = 480 * (1 + 0.25 * r.random())
    t = t_axis(0.16)
    f = f0 * (1 + 0.8 * np.exp(-t / 0.012))
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.045)
    click = hp(r.standard_normal(len(t)), 2500) * np.exp(-t / 0.002) * 0.4
    return reverb(st(norm(body + click), r.uniform(-0.3, 0.3)), IR_S, 0.18)

def click():
    def one():
        t = t_axis(0.05)
        return hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / 0.0025) + np.sin(2 * np.pi * 3200 * t) * np.exp(-t / 0.006) * 0.5
    a = one(); out = np.zeros(int(0.12 * SR)); out[: len(a)] += a; out[int(0.07 * SR): int(0.07 * SR) + len(a)] += a * 0.6
    return st(norm(out), 0.2)

def ticks(dur=1.4, n=22):
    out = np.zeros(int((dur + 0.1) * SR))
    for k in range(n):
        tk = dur * (1 - (1 - k / n) ** (1 / 3))
        t = t_axis(0.03)
        s = np.sin(2 * np.pi * (1900 + 35 * k) * t) * np.exp(-t / 0.006) + hp(rng.standard_normal(len(t)), 4000) * np.exp(-t / 0.0015) * 0.3
        i = int(tk * SR); out[i: i + len(s)] += s * (0.6 + 0.4 * k / n)
    return reverb(st(norm(out)), IR_S, 0.12)

def bell_tone(f, dur=1.6, partials=((1, 1, 1.0), (2.0, 0.45, 0.6), (3.01, 0.25, 0.45), (4.2, 0.15, 0.3), (5.43, 0.08, 0.2))):
    t = t_axis(dur)
    out = np.zeros(len(t))
    for m, a, d in partials:
        out += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (d * 0.7))
    out *= np.minimum(1, t / 0.002)
    return out

def ding():
    return reverb(st(norm(bell_tone(1318.5)), 0.1), IR_L, 0.25)

def coin():
    a = bell_tone(1975.5, 0.12) * 0.7
    b = bell_tone(2637.0, 0.9)
    out = np.zeros(int(1.0 * SR)); out[: len(a)] += a; i = int(0.075 * SR); out[i: i + len(b)] += b
    return reverb(st(norm(out), 0.15), IR_S, 0.2)

def bell():
    a = bell_tone(1568, 1.0); b = bell_tone(2349, 1.4)
    out = np.zeros(int(1.6 * SR)); out[: len(a)] += a * 0.8; i = int(0.13 * SR); out[i: i + len(b)] += b
    return reverb(st(norm(out)), IR_L, 0.2)

def impact(big=False):
    d = 1.8 if big else 1.1
    t = t_axis(d)
    f = 42 + 110 * np.exp(-t / 0.05)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.55 if big else 0.35))
    nz = lp(rng.standard_normal(len(t)), 700) * np.exp(-t / 0.07)
    crack = hp(rng.standard_normal(len(t)), 2000) * np.exp(-t / 0.012) * 0.25
    out = norm(np.tanh(1.6 * (sub + 0.5 * nz + crack)))
    return reverb(st(out), IR_L, 0.35 if big else 0.22)

def riser(dur=0.75):
    t = t_axis(dur); u = t / dur
    nz = np.zeros(len(t))
    for k, f in enumerate([600, 1200, 2400, 4800]):
        nz += bp(rng.standard_normal(len(t)), f / 1.4, min(f * 1.4, 20000)) * np.clip(u * 4 - k * 0.6, 0, 1)
    f = 250 + 900 * u ** 2
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    env = u ** 2.2 * np.minimum(1, (dur - t) / 0.02)
    return reverb(st(norm((nz * 0.6 + tone) * env)), IR_S, 0.15)

def rise():
    t = t_axis(0.42); u = t / 0.42
    f = 380 + 520 * u
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** 1.5
    return reverb(st(norm(s), -0.1), IR_S, 0.2)

def build_sfx_bank():
    bank = {
        'whoosh': [whoosh(0.55, seed=i) for i in range(4)],
        'whoosh_soft': [lp(whoosh(0.5, seed=10 + i, level=0.8), 2500) for i in range(4)],
        'swoosh': [whoosh(0.28, bands=(1400, 2300, 3800, 6200, 9000), seed=20 + i) for i in range(4)],
        'pop': [pop(i) for i in range(6)],
        'click': [click()], 'ticks': [ticks()], 'ding': [ding()], 'coin': [coin()], 'bell': [bell()],
        'impact': [impact(False)], 'boom': [impact(True)], 'riser': [riser(0.75)], 'riser_short': [riser(0.5)], 'rise': [rise()],
    }
    # perceived level per type (linear, relative to voice at ~-16 LUFS)
    level = {'whoosh': 0.20, 'whoosh_soft': 0.13, 'swoosh': 0.10, 'pop': 0.26, 'click': 0.35, 'ticks': 0.14, 'ding': 0.13,
             'coin': 0.13, 'bell': 0.16, 'impact': 0.34, 'boom': 0.40, 'riser': 0.16, 'riser_short': 0.12, 'rise': 0.10}
    return bank, level


# ---------------------------------------------------------------- music
BPM = 92
BEAT = 60 / BPM
BAR = 4 * BEAT
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
CHORDS = [  # (bass, chord tones)
    (45, [57, 60, 64, 67]),   # Am7
    (41, [53, 57, 60, 64]),   # Fmaj7
    (48, [55, 59, 60, 64]),   # Cmaj7
    (43, [55, 59, 62, 64]),   # G6
]

def saw(f, t, cutoff=3500):
    out = np.zeros(len(t)); k = 1
    while k * f < cutoff and k < 40:
        out += np.sin(2 * np.pi * f * k * t + k) / k; k += 1
    return out

def pad_bar(ci):
    d = BAR + 1.2
    t = t_axis(d)
    L = np.zeros(len(t)); R = np.zeros(len(t))
    for j, m in enumerate(CHORDS[ci][1]):
        for det, pan in ((-0.09, -0.6), (0.0, 0.0), (0.09, 0.6)):
            v = saw(mtof(m + det), t)
            a = (pan + 1) * np.pi / 4
            L += v * np.cos(a); R += v * np.sin(a)
    env = np.minimum(1, t / 0.35) * np.clip((d - t) / 1.2, 0, 1) ** 1.5
    x = np.stack([L * env, R * env], 1)
    x = lp(x, 1400, 2)
    return x

def pluck(f, d=0.5):
    t = t_axis(d)
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) + 0.08 * np.sin(6 * np.pi * f * t)) * np.exp(-t / 0.16) * np.minimum(1, t / 0.003)

PATTERNS = [[0, 2, 1, 3, 2, 1, 3, 2], [0, 1, 2, 3, 2, 3, 1, 2], [3, 2, 1, 0, 1, 2, 3, 1]]

def arp_bar(ci, pat):
    out = np.zeros(int((BAR + 1.0) * SR))
    for i, k in enumerate(PATTERNS[pat]):
        m = CHORDS[ci][1][k] + 12
        s = pluck(mtof(m)) * (0.8 if i % 2 else 1.0)
        a = int(i * BEAT / 2 * SR); out[a: a + len(s)] += s
    return out

def bass_bar(ci):
    out = np.zeros(int((BAR + 0.5) * SR))
    f = mtof(CHORDS[ci][0])
    for b, ln in ((0, 1.6), (2.5, 1.2)):
        t = t_axis(ln * BEAT)
        s = np.tanh(1.5 * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t))) * np.minimum(1, t / 0.01) * np.clip((len(t) / SR - t) / 0.08, 0, 1)
        a = int(b * BEAT * SR); out[a: a + len(s)] += s
    return out

def kick():
    t = t_axis(0.45)
    f = 48 + 110 * np.exp(-t / 0.03)
    return np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16))

def hat(seed):
    t = t_axis(0.06)
    return hp(np.random.default_rng(seed).standard_normal(len(t)), 7000) * np.exp(-t / 0.012)

def clap(seed):
    t = t_axis(0.25)
    r = np.random.default_rng(seed)
    return bp(r.standard_normal(len(t)), 900, 3000) * (np.exp(-t / 0.05) + 0.5 * np.exp(-np.maximum(0, t - 0.012) / 0.01) * (t > 0.012))

def drums_bar(seed, light=False):
    out = np.zeros(int((BAR + 0.5) * SR))
    K = kick()
    for b in (0, 2) if not light else (0,):
        a = int(b * BEAT * SR); out[a: a + len(K)] += K * 0.9
    for i in range(8):
        h = hat(seed * 10 + i) * (0.16 if i % 2 else 0.08)
        a = int(i * BEAT / 2 * SR); out[a: a + len(h)] += h
    if not light:
        for b in (1, 3):
            c = clap(seed + b) * 0.35
            a = int(b * BEAT * SR); out[a: a + len(c)] += c
    return out

def music(total, quiet_spans):
    """quiet_spans: list of (t0,t1) where drums are dropped (chapter cards get a breath)."""
    n = int((total + 3) * SR)
    pad = np.zeros((n, 2)); arp = np.zeros(n); bass = np.zeros(n); drm = np.zeros(n)
    pads = [pad_bar(i) for i in range(4)]
    nbars = int(total / BAR) + 2
    for b in range(nbars):
        t0 = b * BAR; a = int(t0 * SR)
        ci = b % 4
        cyc = b % 32
        def put(buf, x):
            e = min(len(buf), a + len(x)); buf[a:e] += x[: e - a]
        put(pad, pads[ci])
        if b >= 2:
            put(arp, arp_bar(ci, (b // 8) % 3) * (min(1, (b - 1) / 3)))
        if b >= 4 and not (24 <= cyc < 26):
            put(bass, bass_bar(ci))
        quiet = any(q0 - 0.2 < t0 + BAR / 2 < q1 + 0.2 for q0, q1 in quiet_spans)
        if b >= 8 and not (24 <= cyc < 28):
            put(drm, drums_bar(b, light=quiet))
    # echo on arp (dotted eighth), panned
    dly = int(BEAT * 0.75 * SR)
    arpL = arp.copy(); arpR = arp.copy()
    for k in range(1, 4):
        g = 0.33 ** k
        if k % 2: arpR[dly * k:] += arp[:-dly * k] * g
        else: arpL[dly * k:] += arp[:-dly * k] * g
    arpS = lp(np.stack([arpL, arpR], 1), 3800)
    mix = pad * 0.10 + arpS * 0.16 + st(lp(bass, 600)) * 0.28 + st(drm) * 0.30
    mix = reverb(mix, IR_L, 0.18)[:n]
    mix = mix[: int(total * SR)]
    # fade in / out
    t = np.arange(len(mix)) / SR
    mix *= (np.minimum(1, t / 2.5) * np.minimum(1, (total - t) / 3.0))[:, None]
    return mix


# ---------------------------------------------------------------- mix
def env_follow(x, att=0.01, rel=0.35):
    a = np.exp(-1 / (att * SR)); r = np.exp(-1 / (rel * SR))
    # vectorised-ish: process at 1 kHz control rate
    hop = SR // 1000
    m = np.abs(x)[: len(x) // hop * hop].reshape(-1, hop).max(1)
    out = np.zeros_like(m); v = 0.0
    a2 = np.exp(-1 / (att * 1000)); r2 = np.exp(-1 / (rel * 1000))
    for i, s in enumerate(m):
        c = a2 if s > v else r2
        v = c * v + (1 - c) * s; out[i] = v
    return np.pad(np.repeat(out, hop), (0, len(x) - len(out) * hop))

def limiter(x, ceiling=0.89, rel=0.08):
    hop = 48
    peak = np.abs(x).max(1)
    m = peak[: len(peak) // hop * hop].reshape(-1, hop).max(1)
    need = np.minimum(1, ceiling / (m + 1e-9))
    # look-ahead 1 block, release smoothing
    need = np.minimum(need, np.concatenate([need[1:], [1]]))
    g = np.zeros_like(need); v = 1.0; r = np.exp(-1 / (rel * SR / hop))
    for i, n_ in enumerate(need):
        v = n_ if n_ < v else r * v + (1 - r) * n_
        g[i] = v
    g = np.pad(np.repeat(g, hop), (0, len(x) - len(g) * hop), constant_values=1)
    return x * g[:, None]


def main(ep):
    b = os.path.join(ep, 'build')
    voice, sr = sf.read(os.path.join(b, 'voice.wav'), dtype='float32')
    assert sr == SR
    cues = json.load(open(os.path.join(b, 'cues.json')))
    total = len(voice) / SR
    meter = pyln.Meter(SR)

    # voice: clean + level to -16 LUFS
    v = hp(voice.astype(np.float64), 75)
    v = v * 10 ** ((-16 - meter.integrated_loudness(v)) / 20)
    V = st(v)

    # SFX bus
    bank, level = build_sfx_bank()
    sfx = np.zeros((len(v) + SR * 3, 2))
    counter = {}
    for c in cues['cues']:
        name = c['s']
        if name not in bank: continue
        k = counter.get(name, 0); counter[name] = k + 1
        clip = bank[name][k % len(bank[name])] * level[name] * c['g']
        a = int(c['t'] * SR)
        if a < 0: clip = clip[-a:]; a = 0
        e = min(len(sfx), a + len(clip)); sfx[a:e] += clip[: e - a]
    sfx = sfx[: len(v)]

    # music + ducking
    quiet = [(s['t'], s['t'] + s['d']) for s in cues['scenes'] if s['type'] in ('chapter',)]
    mus = music(total, quiet)
    mus = mus * 10 ** ((-16 - meter.integrated_loudness(mus)) / 20)
    ve = env_follow(v, 0.02, 0.5)
    active = np.clip((ve - 0.01) / 0.03, 0, 1)
    duck_db = -17 * active + -10 * (1 - active)
    # chapter / end screen: let music breathe a bit more
    t = np.arange(len(v)) / SR
    for s in cues['scenes']:
        if s['type'] in ('chapter', 'endscreen'):
            m = (t >= s['t']) & (t < s['t'] + s['d'])
            duck_db[m] = np.minimum(duck_db[m] + 3, -7)
    # smooth gain changes
    from scipy.ndimage import uniform_filter1d
    duck_db = uniform_filter1d(duck_db, int(0.25 * SR))
    mus = mus[: len(v)] * (10 ** (duck_db / 20))[:, None]

    mix = V + sfx + mus
    mix = mix * 10 ** ((-14 - meter.integrated_loudness(mix)) / 20)
    mix = limiter(mix, 0.89)
    print('final LUFS', round(meter.integrated_loudness(mix), 2), 'peak', round(float(np.abs(mix).max()), 3))
    sf.write(os.path.join(b, 'mix.wav'), mix.astype(np.float32), SR)
    sf.write(os.path.join(b, 'music_only.wav'), (mus * 3).astype(np.float32), SR)

if __name__ == '__main__':
    main(sys.argv[1])
