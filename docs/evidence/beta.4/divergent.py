"""An older client edits a gradebook outside the beta.4 lock.
Use a synthetic, temporary profile, offline. Keep the other tab's draft open.
"""
from playwright.sync_api import expect, sync_playwright
import os
import shutil

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    c=b.new_context()
    a,d=c.new_page(),c.new_page()
    url='http://127.0.0.1:8137/'
    for p in (a,d):
        p.set_default_timeout(10000)
        p.on('dialog',lambda dialog:dialog.accept())
    def nav(p,tool):
        p.locator(f'[data-view="{tool}"]').first.click()
    def old(title):
        a.evaluate("""title=>{
            const grade=JSON.parse(localStorage['eth.classes'])
            grade[0].title=title
            localStorage['eth.classes']=JSON.stringify(grade)
        }""",title)
    def backup(title):
        with a.expect_download() as ev:
            a.click('#saveWorkspace')
        data=ev.value.path().read_bytes()
        assert title.encode() in data
        a.set_input_files('#workspaceFile',dict(name='review.json',mimeType='application/json',buffer=data))
        expect(a.locator('#restoreWorkspace')).to_be_visible()
        expect(a.locator('#backupStatus')).to_contain_text('Activities · 1')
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
    old('Legacy')
    d.goto(url)
    nav(d,'Classroom')
    d.click('#markPanel summary')
    d.fill('#writtenCode','A7')
    d.fill('.scoreWritten','0.5')
    d.click('#submitWritten')
    expect(d.locator('#writtenStatus')).to_contain_text('another tab')
    expect(d.locator('.scoreWritten')).to_have_value('0.5')
    nav(a,'Backups')
    backup('Legacy')
    old('Intervening')
    with a.expect_download():
        a.click('#restoreWorkspace')
    expect(a.locator('#backupStatus')).to_contain_text('Workspace changed')
    assert a.evaluate("JSON.parse(localStorage['eth.classes'])[0].title")=='Intervening'
    old('Legacy')
    backup('Legacy')
    with a.expect_navigation(),a.expect_download():
        a.click('#restoreWorkspace')
    a.wait_for_selector('.grades')
    expect(d.locator('#writtenCode')).to_have_value('A7')
    expect(d.locator('.scoreWritten')).to_have_value('0.5')
    d.click('#submitWritten')
    expect(d.locator('#writtenStatus')).to_contain_text('0.5 / 1')
    record=d.evaluate("JSON.parse(localStorage['eth.classes'])[0]")
    assert record['title']=='Legacy' and len(record['rows'])==1
    assert record['rows'][0]['code']=='A7' and record['rows'][0]['credit']==[0.5]
    print('Offline divergent legacy profile blocked, draft retained, intervening edit preserved, reviewed restore and retry passed')
    b.close()
