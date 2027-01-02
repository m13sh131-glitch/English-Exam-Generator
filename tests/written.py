"""Student papers are blind. Only the teacher assigns marks."""
import io, json, os, shutil
import pymupdf
from visual import compare_print
from docx import Document
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    p = b.new_page()
    p.set_default_timeout(7000)
    p.on('dialog', lambda d: d.accept())
    errors = []
    p.on('pageerror', lambda err: errors.append(str(err)))

    def nav(name):
        p.locator('[data-view="' + name + '"]').first.click()

    def download(sel):
        with p.expect_download() as d:
            p.click(sel)
        return d.value.path().read_bytes()

    p.goto('http://127.0.0.1:8137/')
    nav('Classroom')
    p.click('#writtenEditor summary')
    p.fill('#writingTitle', 'Paper')
    for i, (kind, prompt, key) in enumerate([
            ('Short answer', 'Name a fruit.', 'private rubric 123'),
            ('Guided composition', 'Write a letter.', 'two sentences'),
            ('True or false', 'Apples grow on trees.', 'True'),
            ('Matching', 'Match the words.', 'cat|animal\nred|colour')]):
        if i:
            p.click('#addWritten')
        p.locator('.responseKind').nth(i).select_option(kind)
        p.locator('.writtenPrompt').nth(i).fill(prompt)
        p.locator('.writtenKey').nth(i).fill(key)
        p.locator('.writtenPoints').nth(i).fill('2')
    p.click('#saveWritten')
    expect(p.locator('#writtenEdition')).to_be_visible()
    assert not p.locator('#send').count()
    for edition in ['student', 'teacher']:
        p.select_option('#writtenEdition', edition)
        pages = download('#written-html').decode()
        word = Document(io.BytesIO(download('#written-docx')))._element.xml
        raw = download('#written-pdf')
        compare_print(b, pages, raw, edition)
        with pymupdf.open(stream=raw, filetype='pdf') as pdf:
            text = ' '.join(page.get_text() for page in pdf)
        for data in (pages, word, text):
            data = ' '.join(data.split())
            assert 'Name a fruit' in data and 'Match the words' in data, data[:120]
            assert ('private rubric 123' in data) == (edition == 'teacher')
    p.get_by_text('Enter written marks', exact=True).click()
    p.fill('#writtenCode', 'S1')
    p.click('#submitWritten')
    expect(p.locator('#writtenStatus')).to_contain_text('every written response')
    for el, value in zip(p.locator('.scoreWritten').all(), ['1.5', '1', '2', '2']):
        el.fill(value)
    p.click('#submitWritten')
    expect(p.locator('#writtenStatus')).to_contain_text('6.5 / 8')
    p.get_by_text('Private gradebook backup', exact=True).click()
    backup = download('#backupClass')
    assert json.loads(backup)['data']['classes'][0]['rows'][0]['credit'] == [1.5, 1, 2, 2]
    p.set_input_files('#restoreClass', dict(name='paper.json', mimeType='application/json', buffer=backup))
    expect(p.locator('#work')).to_contain_text('1 results')
    nav('Scanner')
    expect(p.locator('#work')).to_contain_text('teacher marking')
    nav('Analytics')
    expect(p.locator('#work')).to_contain_text('6.5 / 8')
    assert b'6.5' in download('#csv')
    assert not errors, errors
    print('Written responses, two editions across HTML, DOCX, PDF, half marks, restore and analytics passed')
    def saved_title(page, scope=''):
        return page.evaluate("""async id=>{
          const data=await (await import('./shared/vault.js')).get('writtenDraft:'+id)
          return data?.title || null
        }""",scope)

    # Disposable, shared, offline profile. Drafts must never enter a student paper.
    context = b.new_context()
    first, second = context.new_page(), context.new_page()
    allow = True
    for tab in (first, second):
        tab.on('pageerror', lambda err: errors.append(str(err)))
        tab.on('dialog', lambda d: d.accept() if allow else d.dismiss())
        tab.set_default_timeout(10000)
        tab.goto('http://127.0.0.1:8137/')
        tab.get_by_text('Offline ready', exact=True).wait_for()
        tab.locator('[data-view="Classroom"]').first.click()
        tab.click('#writtenEditor summary')
        expect(tab.locator('#writingTitle')).to_be_enabled()
    context.set_offline(True)
    status=first.locator('#draftStatus')
    first.fill('#writingTitle', 'Autumn')
    first.fill('#mixedScript', 'Read once.')
    first.fill('.writtenPrompt', 'A private prompt')
    first.fill('.writtenSkill', 'Writing')
    first.fill('.writtenKey', '<img src=x> Private guide')
    first.fill('.writtenPoints', '3')
    first.click('#addWritten')
    first.locator('.responseKind').last.select_option('Guided composition')
    first.locator('.writtenPrompt').last.fill('An incomplete one')
    first.locator('.writtenPoints').last.fill('')
    expect(status).to_contain_text('Draft saved')
    second.fill('#writingTitle', 'Different draft')
    expect(second.locator('#draftStatus')).to_contain_text('another tab')
    expect(second.locator('#writingTitle')).to_have_value('Different draft')
    with second.expect_download() as recovered:
        second.click('#copyDraft')
    assert json.loads(recovered.value.path().read_bytes())['title']=='Different draft'
    second.fill('.writtenPrompt','This must not publish')
    second.fill('.writtenKey','Private')
    second.click('#saveWritten')
    expect(second.locator('#writingMessage')).to_contain_text('another tab')
    assert second.evaluate("localStorage.getItem('eth.classes')") is None
    second.close()
    first.reload()
    first.locator('[data-view="Classroom"]').first.click()
    first.click('#writtenEditor summary')
    expect(first.locator('#draftInfo')).to_contain_text('Autumn')
    expect(first.locator('#writingTitle')).to_have_value('')
    expect(first.locator('#writingTitle')).to_be_disabled()
    allow=False
    first.click('#discardDraft')
    first.click('#recoverDraft')
    expect(first.locator('#writingTitle')).to_have_value('')
    allow=True
    first.click('#recoverDraft')
    expect(first.locator('#writingTitle')).to_have_value('Autumn')
    expect(first.locator('#mixedScript')).to_have_value('Read once.')
    expect(first.locator('.writtenSkill').first).to_have_value('Writing')
    expect(first.locator('.writtenKey').first).to_have_value('<img src=x> Private guide')
    expect(first.locator('.writtenPoints').last).to_have_value('')
    expect(first.locator('.responseKind').last).to_have_value('Guided composition')
    first.locator('.removeWritten').last.click()
    first.click('#undoDraft')
    expect(first.locator('.writtenPrompt').last).to_have_value('An incomplete one')
    first.click('#redoDraft')
    expect(first.locator('.writtenPrompt')).to_have_count(1)
    expect(status).to_contain_text('Draft saved')
    first.evaluate("""()=>{
        const original=IDBObjectStore.prototype.put
        window.endFault=()=>IDBObjectStore.prototype.put=original
        IDBObjectStore.prototype.put=function(value,key){
          if(String(key).startsWith('writtenDraft:')){
            if(window.quotaFault)throw new DOMException('No draft space','QuotaExceededError')
            this.transaction.abort()
            return
          }
          return original.apply(this,arguments)
        }
    }""")
    first.fill('#writingTitle', 'Retry paper')
    expect(status).to_contain_text('not saved')
    assert saved_title(first) == 'Autumn'
    first.evaluate('window.quotaFault=true')
    first.click('#retryDraft')
    expect(status).to_contain_text('No draft space')
    assert saved_title(first)=='Autumn'
    first.evaluate('void endFault()')
    first.click('#retryDraft')
    expect(status).to_contain_text('Draft saved')
    assert saved_title(first)=='Retry paper'
    allow=False
    first.click('#saveWritten')
    assert saved_title(first)=='Retry paper'
    allow=True
    first.click('#saveWritten')
    expect(first.locator('#writtenEdition')).to_be_visible()
    assert saved_title(first) is None
    first.click('#writtenEditor summary')
    first.fill('#writingTitle','Linked draft')
    expect(status).to_contain_text('Draft saved')
    key=first.evaluate("JSON.parse(localStorage['eth.classes'])[0].id")
    assert saved_title(first,key)=='Linked draft'
    assert 'Linked draft' not in first.evaluate("localStorage['eth.classes']")
    first.click('#discardDraft')
    expect(first.locator('#writingTitle')).to_have_value('')
    assert saved_title(first,key) is None
    assert not errors,errors
    print('Offline prompt draft, overlapping tabs, cancellation, undo, redo, aborted transaction, quota error, retry, publication and discard passed')
    b.close()
