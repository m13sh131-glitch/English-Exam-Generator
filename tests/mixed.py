import json,shutil,os
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    t=b.new_page()
    t.set_default_timeout(8000)
    t.on('dialog',lambda d:d.accept())
    url='http://127.0.0.1:8137/'
    t.goto(url)
    t.locator('[data-view="Classroom"]').first.click()
    t.click('#writtenEditor summary')
    t.fill('#writingTitle','Test')
    t.fill('.writtenPrompt','Name a fruit')
    t.fill('.writtenKey','Private rubric')
    t.click('#addWritten')
    t.locator('.responseKind').last.select_option('Multiple choice')
    t.locator('.writtenPrompt').last.fill('Which is a fruit?')
    t.locator('.writtenKey').last.fill('pear\ncoal\nsilver\nair\nwater')
    t.click('#saveWritten')
    with t.expect_download() as event:t.click('#digitalTask')
    task=event.value.path().read_bytes()
    assert b'Private rubric' not in task and b'correct' not in task
    s=b.new_page()
    s.set_default_timeout(8000)
    s.on('dialog',lambda d:d.accept())
    s.goto(url+'?student')
    s.set_input_files('#task',dict(name='task.json',mimeType='application/json',buffer=task))
    s.fill('#code','A1')
    s.fill('[name=w0]','apple <b>safe</b>')
    s.get_by_text('pear',exact=False).last.click()
    with s.expect_download() as response:s.click('#submitFile')
    data=json.loads(response.value.path().read_bytes())
    data['credit']=[1,0]
    t.click('#markPanel summary')
    if os.getenv('WITH_LIVE'):
        t.click('#inbox')
        expect(t.locator('#inboxInfo')).to_contain_text('2h')
        pin=t.inner_text('#inboxInfo').split(' · ')[1]
        lobby=b.new_page()
        lobby.goto('http://127.0.0.1:8138/')
        lobby.click('summary')
        lobby.fill('#pin',pin)
        lobby.set_input_files('#responseFile',dict(name='response.json',mimeType='application/json',buffer=json.dumps(data).encode()))
        lobby.click('#handin')
        expect(lobby.locator('#sent')).to_contain_text('Received')
        t.click('#inbox')
        t.click('#incoming button')
        expect(t.locator('#mixedReview')).to_contain_text('apple <b>safe</b>')
        t.click('#closeInbox')
    # An inbox response may already display the same text. Wait for the
    # asynchronous file import to replace it before entering a manual mark.
    data['code']='B2'
    t.set_input_files('#mixedImport',dict(name='review.json',mimeType='application/json',buffer=json.dumps(data).encode()))
    expect(t.locator('#mixedReview')).to_contain_text('apple <b>safe</b>')
    expect(t.locator('#writtenCode')).to_have_value('B2')
    expect(t.locator('.scoreWritten').last).to_have_value('1')
    t.locator('.scoreWritten').first.fill('0.5')
    t.click('#submitWritten')
    expect(t.locator('#writtenStatus')).to_contain_text('1.5 / 2')
    assert t.evaluate("JSON.parse(localStorage['eth.classes'])[0].rows[0].code")=='B2'
    assert t.evaluate("JSON.parse(localStorage['eth.classes'])[0].rows[0].responses[0]")=='apple <b>safe</b>'
    print('Mixed task privacy, 5 choices, safe written response, manual scores and ignored forged credits passed')
    b.close()
