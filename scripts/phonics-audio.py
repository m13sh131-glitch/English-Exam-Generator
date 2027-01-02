"""Offline authoring of unverified MSA reference and coach MP3s.

Run from the project root with a verified local input directory, ONNX Runtime
1.22.1, NumPy and FFmpeg. The model's excitation is stochastic. Review each
new render separately, including any changes to the IPA or model adapter.
"""
from pathlib import Path
import base64
import hashlib
import json
import re
import subprocess
import sys

import numpy as np
import onnxruntime as ort

# Model token IDs (Nabra config and extra Arabic symbols). Unmapped input fails closed.
VOCAB = {' ': 16, 'ʔ': 148, 'a': 43, 'l': 54, 'i': 51, 'f': 48, 'u': 63,
         'ː': 158, 'r': 60, 's': 61, 'd': 46, 'n': 56, 'b': 44, 'ð': 81,
         't': 62, 'j': 52, 'ħ': 8, 'm': 55, 'ʒ': 147, 'θ': 119, 'ʕ': 7,
         'w': 65, 'z': 68, 'q': 59, 'h': 50, 'ʃ': 131, 'k': 53, 'ɣ': 139,
         'ɑ': 69, 'ɪ': 102, 'ʊ': 135, 'ˈ': 156, 'χ': 142, '.': 4, ',': 3, '!': 5, '?': 6}
PROMPTS = [
    ('hello','أهلًا يا بطل!', 'ʔahlan jaː batˤal!'),
    ('learn','هيا نتعلم حرفًا جديدًا!', 'hajjaː nataʕallamu ħarfan dʒadiːdaː!'),
    ('listen','استمع جيدًا.', 'ʔistamiʕ dʒajjidan.'),
    ('repeat','الآن ردد خلفي.', 'ʔalʔaːna raddid xalfiː.'),
    ('good','أحسنت!', 'ʔaħsant!'),
    ('great','رائع جدًا!', 'raːʔiʕun dʒiddan!'),
    ('super','ممتاز يا بطل!', 'mumtaːz jaː batˤal!'),
    ('retry','هيا نحاول مرة أخرى.', 'hajjaː nuħaːwilu marratan ʔuxraː.'),
    ('progress','أنت تتقدم بشكل رائع!', 'ʔanta tataqaddamu biʃaklin raːʔiʕ!'),
    ('ready','هل أنت مستعد للمغامرة؟', 'hal ʔanta mustaʕiddun lilmuɣaːmara?'),
    ('write','هيا نكتب الحرف معًا.', 'hajjaː naktubu lħarfa maʕan.'),
    ('choose','اختر الصوت الصحيح.', 'ʔixtari sˤsˤawta sˤsˤaħiːħ.'),
    ('closed','أين الحرف الساكن؟', 'ʔajna lħarfu ssaːkin?'),
    ('found','أحسنت، لقد وجدت الإجابة!', 'ʔaħsant, laqad wadʒadta lʔidʒaːba!'),
]
SOURCE = 'oddadmix/Nabra-7M-Distill-ONNX'
REVISION = 'bbac0f1e6b001bfae89871be366a4b000180deb2'
RATE = 24000

def checked(folder, name, expected):
    path = folder / name
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError('Unexpected model or voice file: ' + name)
    return path

def phonemes(ipa):
    # No dedicated emphatic token exists. Try vowel backing adjacent to
    # emphatics. These approximations need individual specialist review.
    def word(w):
        chars = list(w.replace('x','χ'))
        for k, c in enumerate(chars):
            if c != 'ˤ':
                continue
            vowels = [i for i,v in enumerate(chars) if v in 'aiu']
            if vowels:
                i = min(vowels, key=lambda i:abs(i-k))
                chars[i] = dict(a='ɑ',i='ɪ',u='ʊ')[chars[i]]
        text = ''.join(chars).replace('ˤ','')
        nuclei = list(re.finditer('[aiuɑɪʊ]ː?',text))
        if not nuclei:
            return text
        heavy = [m for m in nuclei if m.group().endswith('ː')]
        stress = (heavy[-1] if heavy else nuclei[max(0,len(nuclei)-3)]).start()
        return text[:stress]+'ˈ'+text[stress:]
    return ' '.join(word(w) for w in ipa.split())

def encode(pcm):
    # Normalize the generated signal, cap peaks and fade only boundary samples.
    if not np.isfinite(pcm).all() or np.max(np.abs(pcm)) < .02:
        raise ValueError('Missing signal')
    pcm = pcm - np.mean(pcm)
    pcm *= min(.81/np.max(np.abs(pcm)), .111/np.sqrt(np.mean(pcm**2)))
    rise = np.linspace(0,1,120)
    pcm[:120] *= rise
    pcm[-120:] *= rise[::-1]
    active = np.flatnonzero(np.abs(pcm) > .015)
    length = (active[-1]-active[0])/RATE
    if length < .12 or len(pcm) > RATE*10:
        raise ValueError('Check duration')
    raw = subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-f','f32le','-ar',str(RATE),
        '-ac','1','-i','pipe:0','-codec:a','libmp3lame','-b:a','64k','-write_xing','0',
        '-id3v2_version','0','-f','mp3','pipe:1'],input=pcm.astype('<f4').tobytes(),
        stdout=subprocess.PIPE,check=True).stdout
    # MPEG-2 Layer III at 24 kHz, 64 kbit/s. 192 bytes and 576 samples per frame.
    if not raw or len(raw)%192:
        raise ValueError('Unexpected MP3 framing')
    return raw, round(length*1000), len(raw)//192*24

def main(folder):
    model = checked(folder,'model_fp16.onnx','cafb38ee0d39629c1e228fd7f120bb8dbec896342880f3ac8318cfc10e3f19ff')
    voice = checked(folder,'af_msa.bin','129d447a7c9bdce1d5b6cb5ecb789bbfd9f427b7775131a97dfa5638583b3b92')
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    opts.inter_op_num_threads = 1
    opts.log_severity_level = 3
    engine = ort.InferenceSession(str(model),opts,providers=['CPUExecutionProvider'])
    style = np.fromfile(voice,dtype='<f4').reshape(510,256)
    sounds = json.loads(subprocess.check_output(['node','--input-type=module','-e',
        "import {sounds} from './kids/phonics-data.js';console.log(JSON.stringify(sounds))"]))
    manifest, bank, prompts = [], {}, {}
    def render(key,text,ipa,coach=False):
        phon = phonemes(ipa)
        ids = [0]+[VOCAB[c] for c in phon]+[0]
        # Condition duration during synthesis. Never resample an existing word.
        pattern = key.split('-')[-1]
        speed = 1.04 if pattern in ['0','1','2'] else .75 if pattern in ['3','4','5'] else .93
        pcm = engine.run(None,dict(input_ids=np.array([ids],dtype=np.int64),
            style=style[len(phon)-1][None,:],speed=np.array([speed],dtype=np.float32)))[0].flatten()
        raw, active, ms = encode(pcm)
        b64 = base64.b64encode(raw).decode('ascii')
        if coach:
            prompts[key] = dict(text=text,audio=b64)
        else:
            bank[key] = b64
        manifest.append(dict(id=key,written=text,expectedIPA=ipa,input=phon,speed=speed,
            provider='Nabra 7M Distill, local ONNX Runtime',voice='af_msa',source=SOURCE+'@'+REVISION,
            license='Apache-2.0 model and voice. Synthetic output, project MIT terms where applicable.',
            location='assets/phonics-audio.js#'+key,status='Synthetic, unverified',
            emphaticApproximation='ˤ' in ipa,durationMs=ms,signalSpanMs=active,
            sha256=hashlib.sha256(raw).hexdigest()))
    for row in sounds:
        render(row['id'], row['text'], row['ipa'])
        if len(bank)%50==0:
            print(len(bank), 'rendered', flush=True)
    for row in PROMPTS:
        render(*row,coach=True)
    by_id = {row['id']:row for row in manifest}
    for i in range(28):
        for k in range(3):
            a,b = by_id[f'{i}-{k}'],by_id[f'{i}-{k+3}']
            if b['signalSpanMs']-a['signalSpanMs']<65 or b['durationMs']<=a['durationMs']:
                raise ValueError((a['id'],a['signalSpanMs'],b['signalSpanMs']))
    if len(bank)!=418 or len(prompts)!=14:
        raise ValueError('Incomplete inventory')
    Path('assets/phonics-audio.js').write_text('export default '+json.dumps(bank,indent=0)+'\n'
        +'export const prompts = '+json.dumps(prompts,ensure_ascii=False,indent=0)+'\n')
    Path('docs/evidence/beta.5/audio-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=1)+'\n')
    print(len(bank),'references and',len(prompts),'prompts. All synthetic and unverified.')

if __name__ == '__main__':
    main(Path(sys.argv[1]))
