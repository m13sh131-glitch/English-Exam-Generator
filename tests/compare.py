"""Alternating, fresh-profile benchmark. Run from a Git checkout with beta.3 history."""
import io, json, os, shutil, subprocess, tempfile, time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from statistics import median, quantiles
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

BASE='13c3bfef530430fab5f8da12a9d66df2a5c1ea29'
BUDGET={'Library': 1200, 'Offline reload':900, '20 bank filters':350,
        'Generate 100':1500, 'Designed PDF':4000, 'Editable DOCX':2500,
        'Open game':1000, 'OMR sheet':120, 'Subresources (KiB)':160, 'Heap (MiB)':8}
class Static(SimpleHTTPRequestHandler):
    def log_message(self,*_):pass

def elapsed(t):
    return round((time.perf_counter()-t)*1000,2)

def measure(browser, url):
    context=browser.new_context(viewport={'width':1440,'height':960})
    page=context.new_page()
    page.set_default_timeout(15000)
    page.add_init_script('''let seed=5231; Math.random=()=>((seed=seed*16807%2147483647)/2147483647)''')
    page.goto(url)
    page.wait_for_selector('.grades .shelf')
    row=page.evaluate('''()=>({
        'Library':performance.getEntriesByType('navigation')[0].loadEventEnd,
        'Subresources (KiB)':performance.getEntriesByType('resource').reduce((s,r)=>s+r.encodedBodySize,0)/1024,
        'Heap (MiB)':performance.memory.usedJSHeapSize/1048576
    })''')
    page.get_by_text('Offline ready',exact=True).wait_for()
    page.evaluate("async()=>{if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.oncontrollerchange=r)}")
    context.set_offline(True)
    page.reload()
    page.wait_for_selector('.grades .shelf')
    row['Offline reload']=page.evaluate("performance.getEntriesByType('navigation')[0].loadEventEnd")
    def nav(view):
        page.locator('[data-view="'+view+'"]').first.click()
    nav('Question Bank')
    page.wait_for_selector('#search')
    row['20 bank filters']=page.evaluate("""()=>{
      const input=document.querySelector('#search')
      const start=performance.now()
      for(let i=0;i<4;i++)for(const word of ['t','th','the','there','']){
        input.value=word
        input.dispatchEvent(new Event('input'))
      }
      return performance.now()-start
    }""")
    nav('Exam Studio')
    page.fill('#count','100')
    row['Generate 100']=page.evaluate("""()=>{
      const start=performance.now()
      document.querySelector('#build').click()
      if(document.querySelectorAll('.exam-paper .question').length!==100)throw Error('Incorrect count')
      return performance.now()-start
    }""")
    page.fill('#count','12')
    page.click('#build')
    page.click('#designer')
    page.wait_for_selector('#visualPDF:enabled')
    for key,selector in [('Designed PDF','#visualPDF'),('Editable DOCX','#wordPaper')]:
        start=time.perf_counter()
        with page.expect_download() as event:
            page.evaluate("id=>document.querySelector(id).click()",selector)
        assert event.value.path().stat().st_size>700
        row[key]=elapsed(start)
    row['OMR sheet']=page.evaluate("""async()=>{
      const {sheet,bubble,analyze,paperItems}=await import('./teacher/omr.js')
      const c={id:'a12345678900abcdef1234567890abce',title:'Test',model:'A',items:paperItems(4,'ABCD'.repeat(10)),paperChoices:4}
      const cv=sheet(c),ctx=cv.getContext('2d')
      for(let i=0;i<40;i++){ctx.beginPath();ctx.arc(...bubble(i,i%4),13,0,7);ctx.fill()}
      const pixels=ctx.getImageData(0,0,cv.width,cv.height)
      const start=performance.now()
      const state=analyze(pixels,c.id,40,undefined,4)
      if(state.rows.length!==40) throw Error('Incorrect row count')
      return performance.now()-start
    }""")
    nav('Kids Zone')
    page.wait_for_selector('.worlds')
    row['Open game']=page.evaluate("""()=>{
      const start=performance.now()
      document.querySelector('[data-world="0"]').click()
      document.querySelector('[data-game]').click()
      if(!document.querySelector('#board')?.offsetHeight)throw Error('Game layout failed')
      return performance.now()-start
    }""")
    context.close()
    return {k:round(v,2) for k,v in row.items()}

def run():
    head=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
    n=int(os.getenv('PAIRS','5'))
    rows={'beta.3':[],'beta.4':[]}
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
        for label,ref in zip(rows,[BASE,head]):
            data=subprocess.check_output(['git','archive','--format=zip',ref])
            with ZipFile(io.BytesIO(data)) as z:z.extractall(Path(temp)/label)
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
                                   args=['--enable-precise-memory-info'])
        with ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory=temp)) as server:
            Thread(target=server.serve_forever,daemon=True).start()
            for i in range(n):
                for label in list(rows)[::1 if i%2==0 else -1]:
                    row=measure(browser,f'http://127.0.0.1:{server.server_port}/{label}/')
                    print(i,label,row,flush=True)
                    rows[label].append(row)
            server.shutdown()
        browser.close()
        if n<3:return
        Path('artifacts').mkdir(exist_ok=True)
        Path('artifacts/performance.json').write_text(json.dumps(dict(head=head,baseline=BASE,engine=browser.version,rows=rows),indent=2))
        lines=['# Browser performance comparison','',f'Chromium {browser.version}, Linux loopback, {n} alternating pairs. Commits `{BASE[:12]}` and `{head[:12]}`. Each sample uses a new browser context at 1440 × 960. Run `python tests/compare.py`. Values are medians [lower, upper quartile] in milliseconds unless indicated. Budgets are local investigation thresholds, not user-facing promises.','',
               '| Workload | beta.3 | beta.4 | Budget | Result |','|---|---|---|---|---|']
        for key,limit in BUDGET.items():
            values=[]
            for cases in rows.values():
                times=[r[key] for r in cases]
                lo,mid,hi=quantiles(times,method='inclusive')
                values.append(f'{mid:.2f} [{lo:.2f}, {hi:.2f}]')
            lines.append(f'| {key} | '+ ' | '.join(values)+f' | {limit} | '+('within' if mid<=limit else 'investigate')+' |')
        lines+=['','Library and offline reload measure navigation load events. Offline reload follows service worker control. Encoded subresources and approximate JavaScript heap are sampled on the initial library. Filter and generation timings cover synchronous UI work. Export timings include a browser download of a 12-question designed paper. OMR measures full-size Grid 2 recognition without camera or decoding. Game opening includes the first board layout. Small differences can reflect scheduling, cache warmth, fonts or garbage collection.','']
        Path('docs/PERFORMANCE.md').write_text('\n'.join(lines))
if __name__=='__main__':run()
