"""Open a synthetic review locally and check the import without storing decisions."""
import json, os, shutil, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

subprocess.run(['node','scripts/educator-review.mjs'],check=True)
with sync_playwright() as w, tempfile.TemporaryDirectory() as temp:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    p=b.new_page(viewport=dict(width=390,height=844))
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.context.set_offline(True)
    # Packet order changes as new reading assignments enter review.
    illustrated = next(f for f in sorted(Path('artifacts/reviews').glob('grade-1-part-*.html'))
                       if '<img ' in f.read_text())
    p.set_content(illustrated.read_text())
    assert p.evaluate("document.images.length>0 && [...document.images].every(x=>x.complete&&x.naturalWidth)")
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    p.fill('#reviewer','FIXTURE_1')
    p.locator('select').first.select_option('revise')
    p.click('#save')
    expect(p.locator('output')).to_contain_text('Complete the answer')
    row=p.locator('fieldset').first
    row.locator('[type=radio]').first.check()
    row.locator('[name=reason]').fill('Synthetic regression')
    row.locator('[name=evidence]').fill('Synthetic only')
    with p.expect_download() as event:
        p.click('#save')
    data=Path(temp)/'response.json'
    event.value.save_as(data)
    report=json.loads(subprocess.check_output(['node','scripts/educator-review.mjs',str(data)]))
    assert len(report['decisions'])==1 and report['decisions'][0]['outcome']=='Second review required'
    assert not errors,errors
    print('Offline illustrated packet, narrow layout, validation, response download and reconciliation passed')
    b.close()
