#!/usr/bin/env python3
"""Talla les preses de veu (una per cas o càpsula i idioma) en una frase per fitxer i en fa el manifest.

Les veus es generen amb OpenRouter · google/gemini-3.8-flash-tts (una presa per cas i idioma, un paràgraf per frase)
i es transcriuen amb OpenRouter · openai/whisper-large-v3 (marques de temps per segment). Aquest script:
  1. calcula l'envolupant d'energia de la presa (10 ms);
  2. busca els silencis i, amb programació dinàmica, tria els talls entre frases: silencis llargs, que coincideixin
     amb una frontera de segment de Whisper i que deixin trossos amb la durada que toca segons el nombre de caràcters;
  3. desa cada frase a assets/audio/<idioma>/<id>.mp3;
  4. escriu assets/audio/<idioma>/manifest.json amb, per a cada frase, la durada, l'envolupant per a la sincronia
     labial (25 valors per segon, 0–9) i els subtítols per frase (cues alineats amb Whisper dins de cada tros).

Ús: python3 tools/build_voices.py <carpeta amb les preses .wav o .mp3> <whisper.json>
    (les preses es diuen <idioma>-<cas>.wav, p. ex. ca-c1.wav, i <idioma>-capsula-raN.wav)
"""
import json, os, re, subprocess, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 24000
HOP = 240  # 10 ms


def lines_for(lang):
    """Frases de cada cas (ordre de la presa) i de cada càpsula, des de les dades de l'app."""
    js = f"""
    const {{ CASES }} = await import('{ROOT}/data/{lang}/cases.js');
    const out = {{}};
    for (const c of CASES) {{
      const ids = [...c.intro.map((_, i) => 'intro' + i), ...c.anamnesis.options.map((_, i) => 'a' + i), 'bye'];
      const txt = [...c.intro, ...c.anamnesis.options.map(o => o.a), c.bye];
      out[c.id] = ids.map((k, i) => [c.id + '-' + k, txt[i]]);
    }}
    console.log(JSON.stringify(out));"""
    cases = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js]))
    nar = json.load(open(f'{ROOT}/video/narration.json'))
    for key, c in nar.items():
        if c.get('lang', 'ca') != lang:
            continue
        base = key.replace('-es', '')
        cases[base] = [(f'{base}-{i}', t) for i, t in enumerate(c['lines'])]
    return cases


def load(path):
    if path.endswith('.mp3'):
        raw = subprocess.check_output(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', path, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
        return np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    w = wave.open(path)
    return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def envelope(a):
    n = len(a) // HOP
    fr = a[:n * HOP].reshape(n, HOP)
    return 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)


def silences(db, thr, min_len=18):
    """Trams de silenci (en trames de 10 ms) de com a mínim min_len trames."""
    quiet = db < thr
    out, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if j - i >= min_len:
                out.append((i, j))
            i = j
        else:
            i += 1
    return out


def split(db, texts, segs, anchors=None):
    """Tria len(texts)-1 talls entre silencis. Retorna [(inici, final)] de veu (trames) per frase."""
    thr = db.max() - 38
    voiced = np.nonzero(db >= thr)[0]
    first, last = voiced[0], voiced[-1] + 1
    gaps = [g for g in silences(db, thr) if g[0] > first and g[1] < last]
    bounds = [(segs[k][1] + segs[k + 1][0]) / 2 * 100 for k in range(len(segs) - 1)]  # fronteres Whisper (trames)
    chars = np.array([len(t) for t in texts], float)
    speech = (db[first:last] >= thr).sum()
    rate = speech / chars.sum()  # trames de veu per caràcter
    N, G = len(texts), len(gaps)
    if G < N - 1:
        raise SystemExit(f'pocs silencis ({G}) per a {N} frases')

    def chunk_cost(a, b, i):
        """cost del tros que va de la veu a (trama) a b (trama) per a la frase i"""
        v = (db[a:b] >= thr).sum()
        e = chars[i] * rate
        return 8 * ((v - e) / max(e, 40)) ** 2

    def gap_bonus(g):
        a, b = gaps[g]
        mid = (a + b) / 2
        near = min((abs(mid - x) for x in bounds), default=999)
        return 0.6 * min((b - a) / 80, 1.5) + (0.5 if near < 35 else 0)

    INF = 1e18
    # dp[k][g]: cost mínim fent el tall k (0-index) al silenci g
    dp = np.full((N - 1, G), INF)
    bk = np.zeros((N - 1, G), int)
    anchors = {int(k): v * 100 for k, v in (anchors or {}).items()}

    def allowed(k, g):  # revisió manual: el tall k ha de caure prop del temps indicat (s)
        return k not in anchors or abs((gaps[g][0] + gaps[g][1]) / 2 - anchors[k]) < 70

    for g in range(G):
        dp[0][g] = chunk_cost(first, gaps[g][0], 0) - gap_bonus(g) if allowed(0, g) else INF
    for k in range(1, N - 1):
        for g in range(k, G):
            best, arg = INF, -1
            if not allowed(k, g):
                continue
            for h in range(k - 1, g):
                if dp[k - 1][h] >= INF:
                    continue
                c = dp[k - 1][h] + chunk_cost(gaps[h][1], gaps[g][0], k)
                if c < best:
                    best, arg = c, h
            dp[k][g] = best - gap_bonus(g)
            bk[k][g] = arg
    tot = [dp[N - 2][g] + chunk_cost(gaps[g][1], last, N - 1) for g in range(G)]
    g = int(np.argmin(tot))
    cuts = [g]
    for k in range(N - 2, 0, -1):
        g = bk[k][g]
        cuts.append(g)
    cuts = cuts[::-1]
    spans, a = [], first
    for g in cuts:
        spans.append((a, gaps[g][0]))
        a = gaps[g][1]
    spans.append((a, last))
    # retalla cada tros a la seva veu real
    out = []
    for a, b in spans:
        v = np.nonzero(db[a:b] >= thr)[0]
        out.append((a + v[0], a + v[-1] + 1))
    return out


def cues(text, a, b, db, segs):
    """Subtítols d'una frase: les frases curtes (punt, interrogant, exclamació, punt i coma) amb temps alineats.
    Si Whisper hi té tantes fronteres com frases, es fan servir; si no, es reparteix per caràcters dins la veu."""
    parts = [p.strip() for p in re.split(r'(?<=[.!?;:…])\s+', text) if p.strip()]
    t0, t1 = a / 100, b / 100
    inner = [s for s in segs if s[0] >= t0 - 0.3 and s[1] <= t1 + 0.3]
    if len(inner) == len(parts) and len(parts) > 1:
        times = [(max(s[0], t0), min(s[1], t1)) for s in inner]
    else:
        tot = sum(len(p) for p in parts)
        times, acc = [], t0
        for p in parts:
            d = (t1 - t0) * len(p) / tot
            times.append((acc, acc + d))
            acc += d
    return [[round(x - t0 + 0.05, 2), round(y - t0 + 0.05, 2), p] for (x, y), p in zip(times, parts)]


def env_string(db_slice):
    """Envolupant per a la boca: 25 valors per segon (0 tancada … 9 molt oberta)."""
    n = len(db_slice) // 4
    if n == 0:
        return ''
    v = db_slice[:n * 4].reshape(n, 4).max(1)
    lo, hi = v.max() - 30, v.max()
    q = np.clip((v - lo) / (hi - lo) * 9.99, 0, 9).astype(int)
    return ''.join(map(str, q))


def write_line(a, db, s, e, lid, text, outdir, man, segs):
    s0, e0 = max(0, s - 6), min(len(db), e + 12)
    seg = a[s0 * HOP:e0 * HOP]
    fade = np.ones_like(seg)
    k = min(240, len(seg) // 4)
    fade[:k] = np.linspace(0, 1, k); fade[-k:] = np.linspace(1, 0, k)
    pcm = (np.clip(seg * fade, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-b:a', '48k', f'{outdir}/{lid}.mp3'], input=pcm, check=True)
    man['files'][lid] = {'d': round(len(seg) / SR, 2), 'env': env_string(db[s0:e0]), 'cues': cues(text, s, e, db, segs)}


def main():
    src, wj = sys.argv[1], sys.argv[2]
    W = json.load(open(wj))
    for lang in ('ca', 'es'):
        L = lines_for(lang)
        outdir = f'{ROOT}/assets/audio/{lang}'
        os.makedirs(outdir, exist_ok=True)
        man = {'model': 'google/gemini-3.8-flash-tts', 'align': 'openai/whisper-large-v3', 'files': {}}
        for base, items in L.items():
            name = f'{lang}-{base}'
            path = next((f'{src}/{name}{ext}' for ext in ('.wav', '.mp3') if os.path.exists(f'{src}/{name}{ext}')), None)
            if not path:
                print('falta la presa', name)
                continue
            a = load(path)
            db = envelope(a)
            # la presa completa es talla amb el text que s'hi va llegir (#old: frases reescrites després i regravades a part)
            said = W.get(name + '#old', {})
            spans = split(db, [said.get(i, t) for i, t in items], W[name], W.get(name + '#anchors'))
            for (lid, text), (s, e) in zip(items, spans):
                if lid not in said: write_line(a, db, s, e, lid, text, outdir, man, W[name])
            print(name, ' | '.join(f'{s / 100:.1f}-{e / 100:.1f}' for s, e in spans))
            # preses parcials (frases reescrites després): <idioma>-<cas>-irr amb les respostes 3 i 5 de l'anamnesi
            part = f'{src}/{name}-irr.wav'
            if os.path.exists(part):
                ids = W.get(f'{name}-irr#ids') or [f'{base}-a3', f'{base}-a5']
                sub = [(i, t) for i, t in items if i in ids]
                a = load(part); db = envelope(a)
                for (lid, text), (s, e) in zip(sub, split(db, [t for _, t in sub], W.get(f'{name}-irr', []))):
                    write_line(a, db, s, e, lid, text, outdir, man, W.get(f'{name}-irr', []))
                print(name + '-irr', ids)
        json.dump(man, open(f'{outdir}/manifest.json', 'w'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
