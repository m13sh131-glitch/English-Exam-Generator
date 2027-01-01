"""Run against npm start. Set WITH_OCR=1 when using npm run ocr."""
import io, os, shutil, json
from pathlib import Path
from playwright.sync_api import sync_playwright
from docx import Document
import pymupdf

base='http://127.0.0.1:8137/'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'))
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
 png=Path('icon192.png').read_bytes()
 doc.add_picture(io.BytesIO(png))
 buf=io.BytesIO();doc.save(buf)
 upload('#doc','test.docx',buf.getvalue())
 wait("document.querySelector('#source').value.includes('Word | Meaning')")
 assert 'word/media/' in p.inner_text('#sourceMedia')
 assert p.locator('#sourceMedia a').get_attribute('href').startswith('data:image/png;')
 pdf=pymupdf.open()
 for text in ['First text','Flowers bring bees into gardens.','Students discover new plants near school.']:
  page=pdf.new_page();page.insert_text((30,55),text,fontsize=18)
 pdf[1].insert_image(pymupdf.Rect(25,90,135,200),stream=png)
 p.fill('#pages','2-3')
 upload('#doc','lesson.pdf',pdf.tobytes())
 wait("document.querySelector('#source').value.includes('Page 3')")
 assert 'First text' not in p.input_value('#source')
 assert p.locator('#sourcePreviews canvas').count()==2
 assert 'lesson.pdf · Page 2' in p.inner_text('#sourceMedia')
 if os.getenv('WITH_OCR'):
  pix=pdf[1].get_pixmap(matrix=pymupdf.Matrix(2,2))
  upload('#doc','page.png',pix.tobytes('png'))
  wait("document.querySelector('#source').value.trim().startsWith('Flowers bring')")
  mixed=pymupdf.open()
  mixed.insert_pdf(pdf,from_page=0,to_page=0)
  scan=mixed.new_page()
  scan.insert_image(scan.rect,stream=pix.tobytes('png'))
  p.fill('#pages','1-2')
  p.select_option('#ocrMode','auto')
  upload('#doc','mixed.pdf',mixed.tobytes())
  wait("document.querySelector('#source').value.includes('Page 2 · OCR')")
  result=p.input_value('#source')
  assert 'First text' in result and 'Flowers bring' in result and 'Page 1 · OCR' not in result
  p.select_option('#ocrMode','off')
 upload('#doc','lesson.md',b'# Spring\nFlowers bring bees into gardens. Students discover new plants near school.\n# Summer\nThe ocean is warm.')
 wait("document.querySelector('#chapter').length===3")
 p.select_option('#chapter','0');p.click('#offline')
 p.wait_for_selector('#drafts fieldset')
 assert 'lesson.md' in p.inner_text('#drafts')
 p.click('#use');p.wait_for_selector('.exam-paper')
 p.select_option('#cat','Illustrated');p.fill('#count','24');p.click('#build');p.click('#blueprint');p.click('#prepare')
 p.click('[data-model=B]');p.click('[data-variant=C]')
 assert p.input_value('#model')=='C'
 p.click('#designer');p.wait_for_selector('#press:enabled')
 p.select_option('#paper','Letter');p.select_option('#columns','2')
 p.fill('#prompt','Edited question');p.press('#prompt','Tab')
 p.click('#undo');assert p.input_value('#prompt')!='Edited question'
 p.click('#redo');wait("document.querySelector('#layoutState').textContent.includes('Autosaved')")
 p.locator('#inspector summary').first.click()
 p.fill('#table','Words|المعنى\nGarden|حديقة');p.press('#table','Tab')
 p.fill('#section','Part A · الاختبار');p.press('#section','Tab')
 p.select_option('#lines','2')
 p.fill('#marks','3');p.press('#marks','Tab')
 p.wait_for_selector('#visualPDF:enabled')
 capture('designer')
 project=json.loads(download('#project'))
 assert project['data']['items'][0]['question']=='Edited question'
 p.click('#down');wait("document.querySelector('#layoutState').textContent.includes('Autosaved')")
 p.click('#recover');p.wait_for_selector('#press:enabled')
 paper=download('#htmlPaper')
 assert b'Edited question' in paper
 proof=c.new_page();proof.set_content(paper.decode())
 pages=proof.locator('.folio').count()
 with pymupdf.open(stream=proof.pdf(prefer_css_page_size=True),filetype='pdf') as doc:
  assert len(doc)==pages and all(pg.get_text().strip() for pg in doc),(len(doc),pages)
  assert abs(doc[0].rect.width-612)<2
 assert b'data-block' not in paper and b'draggable' not in paper
 def check_pdf(raw, count, key=False):
  with pymupdf.open(stream=raw,filetype='pdf') as doc:
   assert len(doc)==count and not doc.is_repaired
   text=' '.join(page.get_text() for page in doc)
   assert 'Edited question' in text and ('Answer key' in text)==key, text[:400]
   assert 'الاختبار' in text or 'الاختبار'[::-1] in text, text[:400]
   assert ('حديقة' in text or 'حديقة'[::-1] in text) != key
   assert all(page.get_text().strip() for page in doc)
   assert any(page.search_for('Edited') for page in doc)
   for page in doc:
    assert abs(page.rect.width-612)<1 and abs(page.rect.height-792)<1
    assert page.get_images() and page.get_pixmap(colorspace=pymupdf.csGRAY).samples.count(255)<page.rect.width*page.rect.height*.995
 def check_word(raw,key,count):
  word=Document(io.BytesIO(raw))
  section=word.sections[0]
  assert abs(section.page_width.inches-8.5)<0.01 and abs(section.left_margin.mm-12)<0.1
  assert len(word.inline_shapes)==24
  xml=word._element.xml
  assert xml.count('<w:pageBreakBefore')==count-1
  assert 'Edited question' in xml and 'الاختبار' in xml and '[3]' in xml
  assert ('حديقة' in xml)==(not key) and ('Answer key' in xml)==key
  assert ('○ A.' in xml)==(not key)
 p.select_option('#zoom','1.5')
 assert p.evaluate("document.querySelector('#layoutPaper .folio').getBoundingClientRect().width") > 1200
 check_pdf(download('#visualPDF'),pages)
 p.select_option('#zoom','0')
 check_word(download('#wordPaper'),False,pages)
 p.click('#proof');p.wait_for_selector('#press:enabled')
 key_pages=p.locator('#layoutPaper .folio').count()
 check_word(download('#wordPaper'),True,key_pages)
 proof.close()
 p.click('#acceptLayout');p.wait_for_selector('.exam-paper')
 assert p.locator('.exam-paper').count()==pages
 check_pdf(download('#key'),key_pages,True)
 check_word(download('#docx'),False,pages)
 print('DOCX, PDF, Markdown, versions and paginated print passed',flush=True)
 assert not errors,errors
 # A slow digest must not let a pending save recreate the planner after deletion.
 assert p.evaluate('''async()=>{
  const {put, erase, get} = await import('./shared/vault.js')
  await Promise.all([put('planner', []), erase('planner')])
  return (await get('planner'))===null && (await get('planner', true))===null
 }''')
 nav('Source Lab');p.fill('#objective','Locate facts in a text.');p.click('#planLesson')
 p.fill('#plan-group','Room 4')
 p.click('#savePlan');wait("document.querySelector('#planMessage').innerText.includes('Saved')")
 p.click('#resources');assert 'True or false' in p.input_value('#packText')
 p.get_by_text('Backup and recovery').click()
 archive=download('#exportPlans')
 assert p.evaluate('''()=>{
  document.querySelector('#deletePlans').click()
  return document.querySelector('#importPlans').disabled && document.querySelector('#savePlan').disabled
 }''')
 wait("document.querySelector('#planMessage').innerText==='Planner cleared.'")
 assert p.locator('.agenda').count()==0 and p.input_value('#plan-group')==''
 p.fill('#classFilter','Unrelated')
 p.fill('#week','2018-01-01')
 upload('#importPlans','backup.json',archive)
 wait("document.querySelector('#planMessage').innerText==='Planner restored.'")
 p.wait_for_selector('.agenda')
 assert p.input_value('#week')==p.input_value('#plan-date') and p.input_value('#classFilter')==''
 assert p.input_value('#plan-group')=='Room 4'
 axe()
 p.click('#openSource');assert p.input_value('#objective')=='Locate facts in a text.'
 p.click('#localAI');p.click('#detect')
 wait("document.querySelector('#response').textContent.includes('unavailable')")
 assert not errors,errors
 print('Planner, review pack, restore and optional engine failure passed',flush=True)
 # A synthetic local adapter exercises stream parsing and review without a model or external calls.
 def engine(route):
  data=route.request.post_data_json
  if data.get('action')=='models':
   route.fulfill(json={'models':['test-local'],'tasks':['Vocabulary']})
  else:
   pairs=[{'word':word,'clue':'Clue '+word} for word in ['sun','moon','star','earth']]
   body=json.dumps({'response':json.dumps({'pairs':pairs}),'done':True})+'\n'
   route.fulfill(body=body,content_type='application/x-ndjson')
 p.route('**/inference',engine)
 p.click('#detect');p.fill('#context','sun moon star earth')
 p.click('#generateAI');p.click('#inspect')
 assert p.input_value('#format')=='tiles'
 p.click('#playGame')
 p.wait_for_selector('#undoTile')
 answer=p.inner_text('#board .prompt').split()[-1]
 p.locator('#board [data-pick]').first.click();p.click('#undoTile')
 for char in answer:
  p.locator('#board [data-pick]:enabled').filter(has_text=char).first.click()
 p.click('#checkTiles');p.wait_for_selector('#nextRound')
 p.click('#leave')
 p.select_option('#format','dictation');p.click('#playGame')
 p.wait_for_selector('#hear')
 p.evaluate("()=>{speechSynthesis.getVoices=()=>[{lang:'en',localService:false}]}")
 p.click('#hear')
 assert 'No local voice' in p.inner_text('.transcript')
 p.fill('#board input',p.inner_text('#board .prompt').split()[-1])
 p.click('#checkRecall');p.wait_for_selector('#nextRound')
 p.click('#leave')
 p.unroute('**/inference')
 print('Simulated vocabulary review, answer tiles, undo and local dictation fallback passed',flush=True)
 nav('Resources');p.click('#example');p.click('#installResource')
 p.wait_for_selector('[data-use]')
 p.click('#installResource');wait("document.querySelector('#notice').innerText.includes('Already')")
 p.click('[data-use]');assert p.input_value('#plan-title')=='The garden'
 nav('Presentations')
 p.select_option('#pickSlide','1')
 p.fill('#notes','Notes for testing')
 p.click('#slidePicture');p.fill('.picker input[type=search]','classroom')
 p.click('[data-pic=classroom]');p.click('#applyPic')
 p.click('#storeDeck')
 capture('presentation')
 html=download('#htmlDeck')
 assert b'Notes for testing' not in html
 out=c.new_page();out.set_content(html.decode())
 out.keyboard.press('ArrowRight')
 out.locator('section:visible .revealSlide').click()
 assert out.is_visible('section:visible .solution')
 out.close()
 p.get_by_text('Share a teacher deck',exact=False).click()
 deck=download('#packDeck')
 import tempfile,subprocess,sys
 from pptx import Presentation
 with tempfile.TemporaryDirectory() as folder:
  source=Path(folder)/'deck.json'
  dest=Path(folder)/'slides.pptx'
  source.write_bytes(deck)
  subprocess.run([sys.executable,'scripts/slides.py',str(source),str(dest)],check=True)
  ppt=Presentation(dest)
  assert len(ppt.slides)==25 and 'Notes for testing' in ppt.slides[1].notes_slide.notes_text_frame.text
  assert any(x.shape_type==13 for x in ppt.slides[1].shapes)
 nav('Resources');upload('#resourceFile','deck.json',deck)
 p.click('#installResource');p.click('[data-use="1"]')
 p.select_option('#pickSlide','1')
 assert p.input_value('#notes')=='Notes for testing'
 assert not errors,errors
 print('Catalog, duplicate rejection, HTML reveal, PPTX and deck reinstall passed',flush=True)
