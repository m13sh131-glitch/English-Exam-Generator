"""Inventory control labels in a blank profile. Run from repository root.
Pass --update to refresh the baseline after manual inspection.
"""
import json
import os
from pathlib import Path
import shutil
import sys
from playwright.sync_api import sync_playwright

out = Path(__file__).with_name('teacher-controls.json')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    p = browser.new_page(reduced_motion='reduce')
    p.set_default_timeout(12000)
    p.on('dialog', lambda d: d.dismiss())
    p.goto('http://127.0.0.1:8137/')
    p.wait_for_selector('nav [data-view]')
    labels = {}
    views = p.locator('nav [data-view]').evaluate_all('els=>els.map(x=>x.dataset.view)')
    for view in views:
        p.locator(f'nav [data-view="{view}"]').first.click()
        p.wait_for_timeout(350)
        rows = p.evaluate("""async()=>{
            const {arabic}=await import('./teacher/arabic.js')
            const found={}
            const sel='nav [data-view],#app button[id],#app label,#app summary,#app [aria-label],#app [data-safety],#app [placeholder],#app .panel > h2'
            for(const el of document.querySelectorAll(sel)){
                if(el.closest('.paper,.folio,.quizopt,.zone,#drafts,#editor,#stage,fieldset,#reportBody')) continue
                const text=[...el.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent.trim())
                for(const s of [...text, el.getAttribute('placeholder'), el.getAttribute('aria-label')]){
                    if(s && /[a-z]{2}/i.test(s) && !/[ء-ي]/.test(s))found[s]=arabic(s)
                }
            }
            return found
        }""")
        for key, value in rows.items():
            entry=labels.setdefault(key, {'lookup':value, 'views':[]})
            if key not in views or not entry['views']:
                entry['views'].append(view if key not in views else 'navigation')
    browser.close()
missing = sorted(k for k,v in labels.items() if k==v['lookup'])
print(len(views), 'routes,',len(labels),'English strings,',len(missing),'unchanged by lookup')
print(missing)
if '--update' in sys.argv:
    out.write_text(json.dumps(labels,ensure_ascii=False,sort_keys=True,indent=2)+'\n')
else:
    known=json.loads(out.read_text())
    unexpected=[s for s in missing if s not in known or known[s]['lookup']!=s]
    assert not unexpected,unexpected
