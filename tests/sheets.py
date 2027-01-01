"""Exercise extra student pages through project restore, export and real layout."""
import os, shutil, io, json
from playwright.sync_api import sync_playwright,expect
from docx import Document
import pymupdf

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    page=browser.new_page(viewport={'width':1440,'height':980})
    page.set_default_timeout(9000)
    page.on('dialog',lambda d:d.accept())
    page.on('pageerror',lambda e:print(str(e)[:320]))
    def ready():
        page.wait_for_selector('#visualPDF:enabled')
    def save(sel):
        ready()
        with page.expect_download() as d:page.click(sel)
        return d.value.path().read_bytes()
    def update(sel,value):
        page.fill(sel,value)
        page.press(sel,'Tab')
        ready()
    def add(kind):
        page.select_option('#shapeKind',label=kind)
        page.click('#newObject')
        ready()
    page.goto('http://127.0.0.1:8137/')
    page.locator('[data-view="Exam Studio"]').first.click()
    page.fill('#count','3')
    page.click('#build')
    page.click('#designer')
    ready()
    original=page.locator('#layoutPaper .folio').count()
    page.click('#worksheetEditor summary')
    page.click('#addSheet')
    ready()
    assert page.locator('.drawing').count()==1
    add('Text')
    update('#objectText','Write here · اكتب هنا <safe>')
    update('#objectw','70')
    update('#objecty','55')
    update('#objectx','90')
    assert page.input_value('#objectx')=='5'
    update('#objectx','10')
    page.click('#backLayer')
    ready()
    assert page.input_value('#layerIndex')=='0'
    page.click('#frontLayer')
    ready()
    assert page.input_value('#layerIndex')=='1'
    obj=page.locator('.drawing .object').last
    obj.scroll_into_view_if_needed()
    rect=obj.bounding_box()
    page.mouse.move(rect['x']+7,rect['y']+7)
    page.mouse.down()
    page.mouse.move(rect['x']+65,rect['y']+18,steps=7)
    page.mouse.up()
    ready()
    x=int(page.input_value('#objectx'))
    assert x>10 and x%5==0,x
    add('Ellipse')
    update('#objecty','75')
    update('#objectw','15')
    page.click('#duplicateSheet')
    ready()
    assert page.locator('.drawing').count()==2
    page.click('#undo')
    ready()
    assert page.locator('.drawing').count()==1
    page.click('#redo')
    ready()
    page.click('#template')
    expect(page.locator('#layoutState')).to_contain_text('Saved page settings')
    serialized=save('#project')
    assert len(json.loads(serialized)['data']['layout']['sheets'])==2
    page.click('#removeSheet')
    ready()
    page.set_input_files('#loadDesign',dict(name='project.json',mimeType='application/json',buffer=serialized))
    expect(page.locator('.drawing')).to_have_count(2)
    paper=save('#htmlPaper').decode()
    assert 'Write here' in paper and '&lt;safe&gt;' in paper and '<safe>' not in paper
    with pymupdf.open(stream=save('#visualPDF'),filetype='pdf') as doc:
        assert len(doc)==original+2 and all(pg.search_for('Write') for pg in list(doc)[-2:])
    xml=Document(io.BytesIO(save('#wordPaper')))._element.xml
    assert xml.count('Write here')==2 and 'undefined' not in xml
    update('#attach','1')
    assert page.locator('.folio').count()==original+1
    assert page.locator('.folio').first.locator('.drawing').count()==1
    assert page.locator('.folio').first.locator('.block').count()>0
    import sys
    from pathlib import Path
    sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
    from text_pdf import render
    with pymupdf.open(stream=render(browser, save('#htmlPaper')),filetype='pdf') as doc:
        assert len(doc)==original+1 and doc.is_pdf
        assert doc.xref_get_key(doc.pdf_catalog(),'StructTreeRoot')[0]=='xref'
        assert all(pg.search_for('Write here') and pg.get_drawings() and pg.get_fonts() for pg in doc)
        assert all(t['type']==0 for pg in doc for t in pg.get_texttrace())
        assert all(pg.rect.contains(pymupdf.Rect(w[:4])) for pg in doc for w in pg.get_text('words'))
    assert Document(io.BytesIO(save('#wordPaper')))._element.xml.count('Write here')==2
    page.click('#proof')
    ready()
    assert page.locator('.drawing').count()==0
    assert b'Write here' not in save('#htmlPaper')
    browser.close()
    print('Grid drag, bounds, layers, page copies, undo, templates, restore and 3 independent student exports passed')
