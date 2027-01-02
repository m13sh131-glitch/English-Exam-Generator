"""Optional authoring only. Fetch published metadata and a compact Apache-2.0
ONNX checkpoint. No inference service, credentials, executable code or user data.
"""
import json
import hashlib
from pathlib import Path
import sys
from urllib.request import urlopen

def fetch(path, limit):
    with urlopen('https://huggingface.co/' + path, timeout=45) as stream:
        body = stream.read(limit + 1)
        if len(body)>limit:
            raise ValueError('Input too large')
        return body

target = Path(sys.argv[1])
target.mkdir(exist_ok=True)
(target/'LICENSE').write_bytes(Path('docs/evidence/beta.5/Apache-2.0.txt').read_bytes())
checksums = {
    'onnx/model_fp16.onnx': 'cafb38ee0d39629c1e228fd7f120bb8dbec896342880f3ac8318cfc10e3f19ff',
    'voices/af_msa.bin': '129d447a7c9bdce1d5b6cb5ecb789bbfd9f427b7775131a97dfa5638583b3b92',
}
for model,ref in [
    ('oddadmix/Nabra-7M-Distill','03b95013d3dcd8be6f0b0412a157d25518c7b756'),
    ('oddadmix/Nabra-7M-Distill-ONNX','bbac0f1e6b001bfae89871be366a4b000180deb2')]:

    info = json.loads(fetch('api/models/'+model+'/revision/'+ref, 300000))
    if info['sha'] != ref:
        raise ValueError('Unexpected revision')
    license_id = info.get('cardData',{}).get('license')
    print(model, ref, license_id, flush=True)
    card = fetch(model+'/raw/'+ref+'/README.md', 200000).decode()
    for line in card.splitlines():
        if any(word in line.lower() for word in ['license', 'commercial','female','speaker','voice','usage','redistrib','distill','training data']):
            print(line[:240])
    if license_id != 'apache-2.0':
        raise ValueError('Review the published license before use')
    (target/(model.split('/')[1]+'.md')).write_text(card)
    if model.endswith('ONNX'):
        for file, size in [('onnx/model_fp16.onnx',19000000),('voices/af_msa.bin',600000)]:
            raw = fetch(model+'/resolve/'+ref+'/'+file,size)
            if hashlib.sha256(raw).hexdigest() != checksums[file]:
                raise ValueError('Unexpected model input')
            print(file,len(raw),checksums[file])
            (target/Path(file).name).write_bytes(raw)
