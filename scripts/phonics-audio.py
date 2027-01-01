"""Optional rebuild with espeakng-loader 0.2.4 and FFmpeg. No models or network calls."""
import base64, ctypes as c, json, subprocess
from pathlib import Path
import espeakng_loader

data=json.loads(subprocess.check_output(['node','--input-type=module','-e',
   "import {sounds} from './kids/phonics-data.js'; console.log(JSON.stringify(sounds))"]))
lib=espeakng_loader.load_library()
rate=lib.espeak_Initialize(2,0,espeakng_loader.get_data_path().encode(),0)
assert rate>0 and lib.espeak_SetVoiceByName(b'ar')==0
audio=[]
lib.espeak_Synth.argtypes=[c.c_char_p,c.c_size_t,c.c_uint,c.c_int,c.c_uint,c.c_uint,c.c_void_p,c.c_void_p]
@c.CFUNCTYPE(c.c_int,c.POINTER(c.c_short),c.c_int,c.c_void_p)
def callback(ptr,count,events):
    if ptr and count:
        audio.append(c.string_at(ptr,2*count))
    return 0
lib.espeak_SetSynthCallback(callback)
lib.espeak_SetParameter(1,138,0)
phon={'dʒ':'dZ','sˤ':'s[','dˤ':'dH','tˤ':'t[','ðˤ':'Z','ʔ':'?','ʕ':'A','ħ':'H','ɣ':'Q',
      'x':'X','r':'R','ð':'D','θ':'T','ʃ':'S','ː':':'}
bank,manifest={},[]
for row in data:
    key=row['id']
    codes=row['ipa']
    for source,replacement in phon.items():
        codes=codes.replace(source,replacement)
    # Phoneme mode bypasses the word and abbreviation dictionary, including isolated letters.
    raw=('[[%s]]'%codes).encode()
    audio.clear()
    assert lib.espeak_Synth(raw,len(raw)+1,0,1,0,257,0,0)==0
    pcm=b''.join(audio)
    samples=memoryview(pcm).cast('h')
    bounds=[i for i,v in enumerate(samples) if abs(v)>48]
    if not bounds:raise ValueError(key)
    clip=pcm[2*max(0,bounds[0]-460):2*(bounds[-1]+740)]
    part=key.split('-')[1]
    ratio=1.0
    if part in ['0','1','2','3','4','5']:
        target=.32 if int(part)<3 else .63
        ratio=len(clip)/(rate*2*target)
    result=subprocess.run(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0',
         '-af',f'atempo={max(.5,min(1.7,ratio))},apad=pad_dur=0.04','-codec:a','libmp3lame','-b:a','48k','-f','mp3','pipe:1'],input=clip,capture_output=True,check=True)
    assert len(result.stdout)>700,key
    bank[key]=base64.b64encode(result.stdout).decode('ascii')
    manifest.append(dict(id=key,written=row['text'],expectedIPA=row['ipa'],input=codes,
        source='eSpeak NG Arabic, phoneme input',license='Synthetic output · project license (engine GPL-3.0-or-later, not distributed)',
        location='assets/phonics-audio.js#'+key,status='Synthetic, unverified'))
Path('assets/phonics-audio.js').write_text('export default '+json.dumps(bank,indent=0)+'\n')
Path('docs/evidence/beta.4/audio-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=1)+'\n')
print(len(manifest),'local audio entries generated')
