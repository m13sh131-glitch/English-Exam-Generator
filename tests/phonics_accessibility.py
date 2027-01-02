import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=shutil.which('chromium'))
 p=b.new_page(reduced_motion='reduce')
 p.set_default_timeout(5500)
 p.goto('http://127.0.0.1:8137/?phonics')
 p.wait_for_selector('.islet')
 p.evaluate(Path('node_modules/axe-core/axe.min.js').read_text()+';true')
 for sel in ['', '[data-world-ph="1"]','#gamesPh','[data-game="12"]','#teachPh']:
    if sel:p.click(sel)
    p.wait_for_timeout(250)
    issues=p.evaluate("""async()=> (await axe.run(document.querySelector('#phonics'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary.slice(-165)])""")
    assert not issues,(sel,issues)
    print(sel,"axe passed")
 b.close()
