"""Older clients can write marks without updating the revision. Use a private, offline fixture."""
from playwright.sync_api import expect, sync_playwright
from browser_state import eventually
import json
import os
import shutil

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    c = b.new_context(reduced_motion='reduce')
    a, d = c.new_page(), c.new_page()
    url = 'http://127.0.0.1:8137/'
    for p in (a, d):
        p.set_default_timeout(10000)
    accept = True
    a.on('dialog',lambda dialog: dialog.accept() if accept else dialog.dismiss())
    d.on('dialog',lambda dialog: dialog.accept())

    def nav(page, tool):
        page.locator(f'[data-view="{tool}"]').first.click()

    def change(title):
        d.evaluate("""title=>{
            const grade=JSON.parse(localStorage['eth.classes'])
            grade[0].title=title
            localStorage['eth.classes']=JSON.stringify(grade)
        }""",title)
        eventually(a,"JSON.parse(localStorage['eth.classes'])[0].title===" + json.dumps(title))

    status = a.locator('#gradeStatus')
    def verify():
        a.click('#inspectGrades')
        expect(a.locator('#gradeDetails')).to_contain_text('Legacy · 0')
        with a.expect_download() as ev:
            a.click('#saveGrades')
        data = ev.value.path().read_bytes()
        assert b'Legacy' in data and b'eth-classes/8' in data
        def upload(body):
            a.set_input_files('#checkGrades',dict(name='copy.json',mimeType='application/json',buffer=body))
        upload(data.replace(b'Legacy',b'Legacy2'))
        expect(status).to_contain_text('exact copy')
        expect(a.locator('#acceptGrades')).to_be_hidden()
        upload(data)
        expect(a.locator('#acceptGrades')).to_be_visible()

    a.goto(url)
    a.get_by_text('Offline ready',exact=True).wait_for()
    c.set_offline(True)
    nav(a,'Classroom')
    a.click('#writtenEditor summary')
    a.fill('#writingTitle','First')
    a.fill('.writtenPrompt','Describe the weather.')
    a.fill('.writtenKey','A complete sentence')
    a.click('#saveWritten')
    a.wait_for_selector('#writtenEdition')
    nav(a,'Backups')
    a.click('#inspectGrades')
    expect(status).to_contain_text('No gradebook conflict')
    d.goto(url)
    change('Legacy')
    nav(d,'Classroom')
    d.click('#markPanel summary')
    d.fill('#writtenCode','A7')
    d.fill('.scoreWritten','0.5')
    d.click('#submitWritten')
    expect(d.locator('#writtenStatus')).to_contain_text('another tab')
    verify()
    accept = False
    a.click('#acceptGrades')
    expect(a.locator('#acceptGrades')).to_be_visible()
    accept = True
    change('Intervening')
    a.click('#acceptGrades')
    expect(status).to_contain_text('another tab')
    change('Legacy')
    verify()
    # Change only the IDB baseline from the other page.
    d.evaluate("""()=>new Promise((resolve,reject)=>{
        const db=indexedDB.open('eth.workspace')
        db.onsuccess=()=>{
          const tx=db.result.transaction('records','readwrite')
          tx.objectStore('records').put('missing','legacy.revision.eth.classes')
          tx.oncomplete=()=>{db.result.close();resolve()}
          tx.onabort=()=>reject(tx.error)
        }
    })""")
    a.click('#acceptGrades')
    expect(status).to_contain_text('another tab')
    verify()
    a.evaluate("""()=>{
        const put=IDBObjectStore.prototype.put
        IDBObjectStore.prototype.put=function(value,key){
          if(key==='legacy.revision.eth.classes'){
            IDBObjectStore.prototype.put=put
            throw new DOMException('Quota reached','QuotaExceededError')
          }
          return put.apply(this,arguments)
        }
    }""")
    a.click('#acceptGrades')
    expect(status).to_contain_text('Quota reached')
    verify()
    raw = a.evaluate("localStorage['eth.classes']")
    a.click('#acceptGrades')
    expect(status).to_contain_text('Gradebook accepted')
    assert raw == a.evaluate("localStorage['eth.classes']")
    a.reload()
    nav(a,'Backups')
    a.click('#inspectGrades')
    expect(status).to_contain_text('No gradebook conflict')
    expect(d.locator('.scoreWritten')).to_have_value('0.5')
    d.click('#submitWritten')
    expect(d.locator('#writtenStatus')).to_contain_text('0.5 / 1')
    assert d.evaluate("JSON.parse(localStorage['eth.classes'])[0].rows.map(r=>r.code)") == ['A7']
    a.click('#teacherLanguage')
    expect(a.locator('#inspectGrades')).to_have_text('فحص تعارض سجل الدرجات')
    nav(a, 'Question Bank')
    expect(a.locator('#search')).to_have_attribute('placeholder', 'البحث في الأسئلة')
    a.fill('#search','My search')
    a.click('#teacherLanguage')
    expect(a.locator('#search')).to_have_attribute('placeholder', 'Search questions')
    expect(a.locator('#search')).to_have_value('My search')
    print('Verified exact copy, cancel, both intervening writes, quota, offline restart and draft retry')
    b.close()
