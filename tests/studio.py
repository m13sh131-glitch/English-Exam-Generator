"""Run against npm start. Set WITH_OCR=1 when using npm run ocr."""
import io, os, shutil, json
from pathlib import Path
from playwright.sync_api import sync_playwright
from docx import Document
import pymupdf

base='http://127.0.0.1:8137/'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=shutil.which('chromium'))
 c=b.new_context(viewport={'width':1440,'height':990})
 p=c.new_page()
 errors=[]
 p.on("dialog",lambda d:d.accept())
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.set_default_timeout(8000)
 def nav(name):p.locator('[data-view="'+name+'"]').first.click()
 def capture(name):
  if os.getenv('CAPTURE'):p.screenshot(path='docs/screens/'+name+'.png')
 def download(sel):
  with p.expect_download() as d:p.click(sel)
  return d.value.path().read_bytes()
 def upload(sel,name,data):
  p.set_input_files(sel,dict(name=name,mimeType='application/octet-stream',buffer=data))
 def wait(expr):
  for i in range(160):
   if p.evaluate(expr):return
   p.wait_for_timeout(50)
  raise AssertionError((expr,p.inner_text('#app')[:400],errors))
 def axe():
  if not p.evaluate("typeof axe !== 'undefined'"):p.evaluate(Path('node_modules/axe-core/axe.min.js').read_text()+';true')
  issues=p.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary])""")
  assert not issues,issues
 p.goto(base)
 nav('Source Lab')
 doc=Document()
 doc.add_heading('Spring',level=1)
 doc.add_paragraph('Flowers bring bees into gardens. Students discover new plants near school.')
 table=doc.add_table(rows=1,cols=2)
 table.cell(0,0).text='Word'
 table.cell(0,1).text='Meaning'
 buf=io.BytesIO();doc.save(buf)
 upload('#doc','test.docx',buf.getvalue())
 wait("document.querySelector('#source').value.includes('Word | Meaning')")
 pdf=pymupdf.open()
 for text in ['First text','Flowers bring bees into gardens.','Students discover new plants near school.']:
  page=pdf.new_page();page.insert_text((30,55),text,fontsize=18)
 p.fill('#pages','2-3')
 upload('#doc','lesson.pdf',pdf.tobytes())
 wait("document.querySelector('#source').value.includes('Page 3')")
 assert 'First text' not in p.input_value('#source')
 if os.getenv('WITH_OCR'):
  pix=pdf[1].get_pixmap(matrix=pymupdf.Matrix(2,2))
  upload('#doc','page.png',pix.tobytes('png'))
  wait("document.querySelector('#source').value.trim().startsWith('Flowers bring')")
 upload('#doc','lesson.md',b'# Spring\nFlowers bring bees into gardens. Students discover new plants near school.\n# Summer\nThe ocean is warm.')
 wait("document.querySelector('#chapter').length===3")
 p.select_option('#chapter','0');p.click('#offline')
 p.wait_for_selector('#drafts fieldset')
 assert 'lesson.md' in p.inner_text('#drafts')
 p.click('#use');p.wait_for_selector('.exam-paper')
 p.fill('#count','24');p.click('#build');p.click('#blueprint');p.click('#prepare')
 p.click('[data-model=B]');p.click('[data-variant=C]')
 assert p.input_value('#model')=='C'
 p.click('#designer');p.wait_for_selector('#press:enabled')
 p.select_option('#paper','Letter');p.select_option('#columns','2')
 p.fill('#prompt','Edited question');p.press('#prompt','Tab')
 p.click('#undo');assert p.input_value('#prompt')!='Edited question'
 p.click('#redo');wait("document.querySelector('#layoutState').textContent.includes('Autosaved')")
 capture('designer')
 project=json.loads(download('#project'))
 assert project['data']['items'][0]['question']=='Edited question'
 p.click('#down');p.click('#recover');p.wait_for_selector('#press:enabled')
 paper=download('#htmlPaper')
 assert b'Edited question' in paper
 proof=c.new_page();proof.set_content(paper.decode())
 pages=proof.locator('.folio').count()
 with pymupdf.open(stream=proof.pdf(prefer_css_page_size=True),filetype='pdf') as doc:
  assert len(doc)==pages and all(pg.get_text().strip() for pg in doc),(len(doc),pages)
  assert abs(doc[0].rect.width-612)<2
 proof.close()
 p.click('#acceptLayout');p.wait_for_selector('.exam-paper')
 print('DOCX, PDF, Markdown, versions and paginated print passed',flush=True)
 assert not errors,errors
 nav('Source Lab');p.fill('#objective','Locate facts in a text.');p.click('#planLesson')
 p.fill('#plan-group','Room 4')
 p.click('#savePlan');wait("document.querySelector('#planMessage').innerText.includes('Saved')")
 p.click('#resources');assert 'True or false' in p.input_value('#packText')
 p.get_by_text('Backup and recovery').click()
 archive=download('#exportPlans')
 p.click('#deletePlans')
 upload('#importPlans','backup.json',archive)
 p.wait_for_selector('.agenda')
 assert p.input_value('#plan-group')=='Room 4'
 axe()
 p.click('#openSource');assert p.input_value('#objective')=='Locate facts in a text.'
 p.click('#localAI');p.click('#detect')
 wait("document.querySelector('#response').textContent.includes('unavailable')")
 assert not errors,errors
 print('Planner, review pack, restore and optional engine failure passed',flush=True)
