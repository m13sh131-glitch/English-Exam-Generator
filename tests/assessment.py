"""Teacher blueprint, review and private partial-credit workflow."""
import json, os, shutil
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    p=b.new_page()
    p.set_default_timeout(10000)
    p.on('dialog',lambda d:d.accept())
    def nav(name):p.locator('[data-view="'+name+'"]').first.click()
    def download(sel):
        with p.expect_download() as d:p.click(sel)
        return d.value.path().read_text()
    p.goto('http://127.0.0.1:8137/')
    nav('Exam Studio')
    p.fill('#count','4')
    p.click('#build')
    p.click('#assessmentReview summary')
    assert len(json.loads(download('#qualityFile'))['byItem'])==4
    p.click('#blueprint')
    for el in p.locator('input[id^=weight]').all():el.fill('2')
    p.click('#prepare')
    expect(p.locator('#models')).to_contain_text('does not match')
    p.fill('#targetMarks','8')
    p.click('#prepare')
    assert json.loads(download('#specFile'))['marks']==8
    p.click('[data-model=C]')
    nav('Classroom')
    p.click('#publishClass')
    task=json.loads(download('#send'))
    correct=p.evaluate("JSON.parse(localStorage['eth.classes'])[0].items.map(q=>q.options.indexOf(q.correct))")
    assert not any('correct' in q for q in task['questions'])
    response=dict(type='response6',answers=correct,id=task['id'],code='S1',credit=[0]*4)
    p.set_input_files('#receive',dict(name='work.json',mimeType='application/json',buffer=json.dumps(response).encode()))
    expect(p.locator('#report')).to_contain_text('accepted')
    nav('Analytics')
    expect(p.locator('#work')).to_contain_text('8 / 8')
    p.get_by_text('Teacher credit',exact=True).click()
    p.fill('#creditPoints','0.5')
    p.click('#saveCredit')
    expect(p.locator('#work')).to_contain_text('6.5 / 8')
    assert '6.5' in download('#csv')
    assert p.evaluate("JSON.parse(localStorage['eth.classes'])[0].rows[0].answers")==correct
    print('Exam validation, specification mismatch, weighted forms, teacher-only credit and CSV passed')
