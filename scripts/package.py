"""Assemble allowlisted web and unpackaged desktop artifacts for review."""
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZipInfo
base = Path('desktop-stage')
version = json.loads(Path('package.json').read_text())['version']
assets = set(re.findall(r"'\./([^'?]+)(?:\?[^']*)?'", Path('student-sw.js').read_text()))
common = {'LICENSE', 'PDFJS-LICENSE.txt', 'student-sw.js'}
for subdir in ('assets', 'teacher', 'shared', 'student', 'kids'):
    for path in Path(subdir).iterdir():
        if path.suffix in ('.txt','.json'):
            common.add(path.as_posix())
        elif path.as_posix() not in assets:
            raise ValueError(f'Missing offline entry for {path}')
out = Path('artifacts')
out.mkdir(exist_ok=True)
for target, extra in [('web',set()),('desktop-source',{'app.ico','main.cjs','preload.cjs','native.cjs','package.json','package-lock.json'})]:
    archive = out / f'English-Teacher-Hub-{version}-{target}.zip'
    with ZipFile(archive,'w') as z:
        for name in sorted(assets | common | extra):
            source = (Path('desktop') if name in extra else Path('.')) / name
            if (base/name).read_bytes() != source.read_bytes():
                raise ValueError(f'Stale staged file {name}')
            z.writestr(ZipInfo(name),source.read_bytes(),compress_type=ZIP_DEFLATED)
    with ZipFile(archive) as z:
        assert z.testzip() is None
        print(archive, len(z.namelist()), 'files', archive.stat().st_size, 'bytes')
