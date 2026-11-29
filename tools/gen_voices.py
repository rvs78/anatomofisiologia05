"""Genera les veus dels pacients (MP3 estàtics) amb Piper, un model de veu obert i gratuït.

Ús:
  pip install piper-tts onnxruntime
  python3 tools/gen_voices.py [--voices DIR] [ids...]     (sense ids: totes les frases)

Veus: per defecte les catalanes de Piper publicades a GitHub (ca-upc_ona-x-low, femenina; ca-upc_pau-x-low, masculina):
  https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-ca-upc_ona-x-low.tar.gz
  https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-ca-upc_pau-x-low.tar.gz
Si teniu accés a HuggingFace, podeu posar a DIR models millors amb el mateix nom de fitxer o editar VOICES
(p. ex. ca_ES-upc_ona-medium o Matxa del projecte AINA) i tornar a executar l'script.
Les frases surten de data/cases.js (intro, respostes d'anamnesi i comiat) i de video/narration.json (càpsules).
"""
import os, sys, json, subprocess, tempfile, concurrent.futures as cf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'audio'); os.makedirs(OUT, exist_ok=True)
args = sys.argv[1:]
VDIR = '/tmp/voices'
if '--voices' in args:
    i = args.index('--voices'); VDIR = args[i + 1]; del args[i:i + 2]
VOICES = {'ona': 'ca-upc_ona-x-low.onnx', 'pau': 'ca-upc_pau-x-low.onnx'}
LENGTH = {'ona': 1.0, 'pau': 1.0}   # length_scale: >1 més lent


def load_cases():
    js = "import('%s').then(m => console.log(JSON.stringify(m.CASES)))" % ('file://' + os.path.join(ROOT, 'data', 'cases.js'))
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, check=True).stdout)


def jobs():
    out = []
    for c in load_cases():
        v = c['voice']
        for i, t in enumerate(c['intro']): out.append((f"{c['id']}-intro{i}", t, v))
        for i, o in enumerate(c['anamnesis']['options']): out.append((f"{c['id']}-a{i}", o['a'], v))
        out.append((f"{c['id']}-bye", c['bye'], v))
    nar = os.path.join(ROOT, 'video', 'narration.json')
    if os.path.exists(nar):
        for cap, lines in json.load(open(nar)).items():
            for i, t in enumerate(lines['lines']): out.append((f"{cap}-{i}", t, lines.get('voice', 'ona')))
    return out


def tts(job):
    jid, text, voice = job
    with tempfile.TemporaryDirectory() as td:
        wav = os.path.join(td, 'o.wav')
        subprocess.run([sys.executable, '-m', 'piper', '-m', os.path.join(VDIR, VOICES[voice]), '-f', wav, '--length-scale', str(LENGTH[voice]), '--sentence-silence', '0.25'],
                       input=text.encode('utf-8'), check=True, capture_output=True)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-af',
                        'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,highpass=f=70,loudnorm=I=-17:TP=-2',
                        '-ac', '1', '-ar', '22050', '-b:a', '48k', os.path.join(OUT, jid + '.mp3')], check=True)
    return jid, voice, len(text)


if __name__ == '__main__':
    J = jobs()
    if args: J = [j for j in J if j[0] in args or any(j[0].startswith(a) for a in args)]
    mpath = os.path.join(OUT, 'manifest.json')
    man = json.load(open(mpath)).get('files', {}) if os.path.exists(mpath) else {}
    chars = 0
    with cf.ThreadPoolExecutor(4) as ex:
        for jid, voice, n in ex.map(tts, J): man[jid] = voice; chars += n
    json.dump({'engine': 'piper', 'voices': VOICES, 'files': dict(sorted(man.items()))}, open(mpath, 'w'), indent=1, ensure_ascii=False)
    print(len(J), 'clips,', chars, 'caràcters')
