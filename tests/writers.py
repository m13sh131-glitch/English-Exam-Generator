"""Exercise two live offline forms. Both requests wait behind the restore lock."""
import os, shutil
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    c=b.new_context()
    a,d=c.new_page(),c.new_page()
    for p in (a,d):
        p.on('dialog',lambda dlg:dlg.accept())
        p.set_default_timeout(9000)
    a.goto('http://127.0.0.1:8137/')
    a.get_by_text('Offline ready',exact=True).wait_for()
    a.locator('[data-view="Classroom"]').first.click()
    a.click('#writtenEditor summary')
    a.fill('#writingTitle','Concurrency')
    a.fill('.writtenPrompt','Name a fruit.')
    a.fill('.writtenKey','Apple')
    a.click('#saveWritten')
    a.wait_for_selector('#writtenEdition')
    c.set_offline(True)
    d.goto(a.url)
    d.locator('[data-view="Classroom"]').first.click()
    for p in (a,d):
        p.get_by_text('Enter written marks',exact=True).click()
    def race(one,two):
        a.evaluate("""()=>new Promise(resolve=>navigator.locks.request('eth.restore',()=>{
            resolve();return new Promise(r=>window.release=r)
        }))""")
        for p,code in [(a,one),(d,two)]:
            p.fill('#writtenCode',code)
            p.fill('.scoreWritten','0.5')
            p.click('#submitWritten')
        assert a.evaluate("async()=> (await navigator.locks.query()).pending.filter(x=>x.name==='eth.restore').length")==2
        a.evaluate('()=>window.release()')
        for p in (a,d):
            expect(p.locator('#submitWritten')).to_be_enabled()
    # Force the second renderer to observe the old baseline during the
    # lock handoff, even when the browser has already synchronized storage.
    d.evaluate("""()=>{
      const prior=localStorage.getItem('eth.classes'), get=Storage.prototype.getItem
      window.lag=2
      Storage.prototype.getItem=function(key){
        if(key==='eth.classes' && window.lag>0){window.lag--;return prior}
        return get.call(this,key)
      }
      window.restoreRead=()=>{Storage.prototype.getItem=get}
    }""")
    race('S1','S2')
    assert d.evaluate('window.lag') == 0
    d.evaluate('window.restoreRead()')
    for p in (a,d):
        expect(p.locator('#writtenStatus')).to_contain_text('0.5 / 1')
    def rows():
        return a.evaluate("JSON.parse(localStorage['eth.classes'])[0].rows")
    assert sorted(r['code'] for r in rows())==['S1','S2']
    race('S3','s3')
    drafts=[p for p in (a,d) if p.input_value('#writtenCode')]
    assert len(drafts)==1, [(p.input_value('#writtenCode'),p.inner_text('#writtenStatus')) for p in (a,d)]
    rejected=drafts[0]
    expect(rejected.locator('#writtenStatus')).to_contain_text('Duplicate')
    expect(rejected.locator('.scoreWritten')).to_have_value('0.5')
    rejected.fill('#writtenCode','S4')
    rejected.click('#submitWritten')
    expect(rejected.locator('#writtenStatus')).to_contain_text('S4')
    assert sorted(r['code'].upper() for r in rows())==['S1','S2','S3','S4']
    assert all(r['credit']==[.5] for r in rows())
    print('Shared lock, simultaneous submissions, duplicate conflict and draft retry passed')
    b.close()
