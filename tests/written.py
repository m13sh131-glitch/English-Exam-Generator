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
