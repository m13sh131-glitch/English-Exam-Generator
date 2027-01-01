"""Test group reuse, private history, gradebook retention and scoped erasure."""
import json,os,shutil
from browser_state import eventually
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    p=b.new_page()
    p.set_default_timeout(10000)
    p.on('dialog',lambda d:d.accept())
    p.on('pageerror',lambda e:print(str(e)[:100]))
    def nav(view):p.locator('[data-view="'+view+'"]').first.click()
    def file(id):
        with p.expect_download() as ev:p.click(id)
        return ev.value.path().read_text()
    p.goto('http://127.0.0.1:8137/')
    p.get_by_text('Offline ready',exact=True).wait_for()
    p.context.set_offline(True)
    nav('Exam Studio')
    p.fill('#count','3')
    p.click('#build')
    nav('Classroom')
    for code,title in [('Blue','Marine'),('Green','Garden'),('Green','Trees')]:
        p.fill('#ct',title)
        p.click('#publishClass')
        p.get_by_text('Activity roster',exact=True).click()
        if title=='Trees':
            p.select_option('#knownClasses','GREEN')
            p.click('#copyClass')
            assert p.input_value('#roster')=='S1\nS2'
        else:
            p.fill('#groupCode',code)
            p.fill('#roster','S1 S2')
        p.click('#saveRoster')
        p.wait_for_selector('#groupLearner')
        assert p.input_value('#groupCode')==code.upper()
        task=json.loads(file('#send'))
        assert 'roster' not in task and 'group' not in task
        response=dict(type='response6',answers=[0,1,2],id=task['id'],code='s1')
        p.set_input_files('#receive',dict(name='upload.json',mimeType='application/json',buffer=json.dumps(response).encode()))
        expect(p.locator('#report')).to_contain_text('accepted')
    expect(p.locator('#groupTotals')).to_contain_text('Submitted · 2')
    nav('Analytics')
    expect(p.locator('#reportPrint')).to_contain_text('Garden')
    assert 'Marine' not in p.inner_text('#reportPrint')
    nav('Classroom')
    p.get_by_text('Activity roster',exact=True).click()
    p.select_option('#groupLearner',label='S2')
    expect(p.locator('#groupTotals')).to_contain_text('Trees, Garden')
    csv=file('#groupCSV')
    assert 'GREEN' in csv and 'Marine' not in csv
    p.select_option('#groupLearner','0')
    p.click('#forgetCode')
    eventually(p,"JSON.parse(localStorage['eth.classes'])[0].rows.length===0")
    records=p.evaluate("JSON.parse(localStorage['eth.classes'])")
    assert len(records)==3
    assert records[-1]['rows'][0]['code']=='s1'
    assert all(not r['rows'] and r['roster']==['S2'] for r in records[:-1])
    p.get_by_text('Private gradebook backup',exact=True).click()
    data=json.loads(file('#backupClass'))
    assert data['data']['classes'][0]['group']=='GREEN'
    print('Two classes, three activities, scoped histories, private roster reuse, missing work, CSV, deletion and backup passed')
    b.close()
