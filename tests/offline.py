"""V8 cache migration, keyboard navigation and scanner-to-revision workflow."""
from playwright.sync_api import sync_playwright
import shutil,os,json,io
from PIL import Image,ImageDraw
base='http://127.0.0.1:8137/'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'))
 c=b.new_context(viewport=dict(width=1440,height=960))
 p=c.new_page();p.set_default_timeout(9000)
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.on('dialog',lambda d:d.accept())
 def nav(name):p.locator('[data-view="'+name+'"]').first.click()
 def wait(cond):
  for _ in range(160):
   if p.evaluate(cond):return
   p.wait_for_timeout(50)
  raise AssertionError((cond,errors,p.inner_text('#app')[:400]))
 def capture(name):
  if os.getenv('CAPTURE'):p.screenshot(path='docs/screens/'+name+'.png')
 def download(sel):
  with p.expect_download() as d:p.click(sel)
  return d.value.path().read_bytes()
 p.goto(base+'style.css')
 p.evaluate("async()=>{await caches.open('eth-v7:'+location.origin+'/:old');await caches.open('eth-v7:'+location.origin+'/other/:old')}")
 p.goto(base)
 wait("document.querySelector('.local').textContent.includes('Offline ready')")
 keys=p.evaluate("caches.keys()")
 assert len(keys)==2 and any('other/' in key for key in keys) and any('eth-v8:' in key for key in keys),keys
 capture('workspace')
 c.set_offline(True)
 p.reload();p.wait_for_selector('.grades')
 p.keyboard.press('Control+k');p.fill('.command input','Exam studio');p.keyboard.press('Enter')
 p.fill('#count','6');p.click('#build')
 nav('Classroom');p.click('#publishClass')
 p.wait_for_selector('#send')
 data=json.loads(p.evaluate("localStorage.getItem('eth.classes')"))[0]
 nav('Scanner')
 raw=download('#blank')
 wrong=Image.open(io.BytesIO(raw)).convert('RGB')
 draw=ImageDraw.Draw(wrong);draw.rectangle((90,1288,900,1322),'white')
 def submit(img):
  buf=io.BytesIO();img.save(buf,format='PNG')
  p.set_input_files('#photo',dict(name='photo.png',mimeType='image/png',buffer=buf.getvalue()))
 submit(wrong);wait("document.querySelector('#guide').textContent.includes('ID unreadable')")
 good=Image.open(io.BytesIO(raw)).convert('RGB')
 draw=ImageDraw.Draw(good)
 for i,q in enumerate(data['items'][:5]):
  x=165+78*((q['options'].index(q['correct'])+(i%2))%4)
  y=321+i*49
  draw.ellipse((x-13,y-13,x+13,y+13),'black')
 submit(good);p.wait_for_selector('#paperCode')
 assert p.locator('#marks select').last.input_value()=='-2'
 p.fill('#paperCode','S1');p.check('#reviewed');p.click('#gradePaper')
 assert p.is_visible('#paperCode')
 p.locator('#marks select').last.select_option('-1')
 assert not p.is_checked('#reviewed'), 'Changing any row requires fresh confirmation'
 p.click('#gradePaper')
 assert not p.evaluate("JSON.parse(localStorage['eth.classes'])[0].rows.length")
 p.check('#reviewed');p.click('#gradePaper')
 wait("JSON.parse(localStorage['eth.classes'])[0].rows.length===1")
 nav('Classroom')
 p.get_by_text('Activity roster').click()
 p.fill('#roster','s1, S2');p.click('#saveRoster')
 p.get_by_text('Missing · S2',exact=True).wait_for()
 p.get_by_text('Private gradebook backup').click()
 snapshot=download('#backupClass')
 p.get_by_text('Manage activity').click()
 p.click('#deleteClass')
 p.wait_for_selector('#send',state='detached')
 p.set_input_files('#restoreClass',dict(name='backup.json',mimeType='application/json',buffer=snapshot))
 p.wait_for_selector('#send')
 nav('Analytics');p.get_by_text('Missing · S2',exact=True).wait_for()
 p.select_option('#learner','0');p.wait_for_selector('#practice')
 assert 'S2' not in p.inner_text('#reportPrint')
 capture('insights')
 assert b'S1' in download('#csv')
 p.click('#practice');p.wait_for_selector('.exam-paper')
 assert p.locator('.exam-paper .question').count()==3
 for width in (320,768,1280):
  p.set_viewport_size(dict(width=width,height=880))
  for name,sel in [('Library','.grades'),('Planner','#agenda'),('Resources','#installed'),('Presentations','#stage'),('Classroom Live','#setup'),('Local AI','#detect'),('Source Lab','#doc')]:
   nav(name);p.wait_for_selector(sel)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,name,p.evaluate('document.documentElement.scrollWidth'))
 nav('Resources');p.click('#example');p.wait_for_selector('#installResource')
 p.select_option('#resourceKind','game');p.fill('#resourceQuery','library')
 assert p.locator('[data-sample]').count()==1
 p.locator('[data-sample]').click();p.click('#installResource')
 p.wait_for_selector('[data-use]')
 p.locator('[data-use]').first.click()
 assert p.input_value('#format')=='tiles' and p.input_value('#gameTitle')=='At the library'
 nav('Classroom')
 p.get_by_text('Grade an external paper').click()
 p.select_option('#paperChoices','5')
 p.fill('#externalKey','EA');p.click('#externalPaper')
 p.wait_for_selector('#send',state='detached')
 assert not p.locator('#send').count()
 nav('Scanner')
 p.evaluate("""async()=>{
   const {sheet,bubble}=await import('./teacher/omr.js')
   const c=JSON.parse(localStorage['eth.classes'])[0]
   const cv=sheet(c), ctx=cv.getContext('2d')
   for(const [i,j] of [[0,4],[1,0]]){ctx.beginPath();ctx.arc(...bubble(i,j),13,0,7);ctx.fill()}
   window.mockCamera=async config=>{
     if(config.audio!==false)throw Error('Unexpected audio request')
     const stream=cv.captureStream(4)
     window.track=stream.getTracks()[0]
     const timer=setInterval(()=>{if(track.readyState==="ended")clearInterval(timer);else ctx.fillRect(0,0,1,1)},100)
     return stream
   }
   navigator.mediaDevices.getUserMedia=mockCamera
 }""")
 p.click('#openCamera');p.wait_for_selector('#snap:enabled')
 p.click('#teacherLanguage');wait("document.documentElement.dir==='rtl'")
 assert 'المربعات الأربعة' in p.inner_text('#cameraStatus')
 p.click('#snap');p.wait_for_selector('#paperCode')
 assert 'تطابق' in p.inner_text('#guide') and 'محدد' in p.inner_text('#marks')
 assert 'فارغ' in p.locator('#marks select').first.inner_text()
 p.click('#teacherLanguage');wait("document.documentElement.dir==='ltr'")
 assert 'Sheet ID matched' in p.inner_text('#guide')
 assert p.evaluate("track.readyState==='ended'")
 assert p.locator('#marks select').first.input_value()=='4'
 p.fill('#paperCode','CODE5');p.check('#reviewed');p.click('#gradePaper')
 wait("JSON.parse(localStorage['eth.classes'])[0].rows.length===1")
 p.click('#openCamera');p.wait_for_selector('#snap:enabled')
 p.select_option('#activity','1')
 assert p.evaluate("track.readyState==='ended'")
 p.evaluate("()=>{navigator.mediaDevices.getUserMedia=async()=>{throw Error('denied')}}")
 p.click('#openCamera');p.get_by_text('Camera unavailable.',exact=False).wait_for()
 assert p.is_enabled('#openCamera')
 p.evaluate("()=>{navigator.mediaDevices.getUserMedia=()=>new Promise(r=>window.grant=r)}")
 p.click('#openCamera');nav('Library')
 p.evaluate('async()=>grant(await mockCamera({audio:false}))')
 wait("track.readyState==='ended'")
 print('External Grid 2, synthetic camera, capture and navigation cleanup, permission refusal and late grant passed')
 nav('Classroom');p.get_by_text('Activity roster').click()
 other=c.new_page();other.goto(base)
 other.evaluate("const rows=JSON.parse(localStorage['eth.classes']);rows[0].title='Edited elsewhere';localStorage['eth.classes']=JSON.stringify(rows)")
 p.fill('#roster','X2');p.click('#saveRoster')
 wait("document.querySelector('#toast').textContent.includes('another tab')")
 assert p.evaluate("JSON.parse(localStorage['eth.classes'])[0].title==='Edited elsewhere'")
 nav('Exam Studio');p.click('#save')
 wait("!!localStorage.eth5 && JSON.parse(localStorage.eth5)[0].items.length>0")
 def stale_action(selector,key):
  before=other.evaluate('key => localStorage.getItem(key)',key)
  p.evaluate("document.querySelector('#toast').textContent=''")
  p.click(selector)
  wait("document.querySelector('#toast').textContent.includes('Saved work changed in another tab')")
  assert other.evaluate('key => localStorage.getItem(key)',key)==before
 other.evaluate("const list=JSON.parse(localStorage.eth5);list[0].meta.title='Second tab';localStorage.eth5=JSON.stringify(list)")
 stale_action('#save','eth5')
 nav('Saved Exams')
 p.get_by_text('Second tab',exact=True).wait_for()
 other.evaluate("const list=JSON.parse(localStorage.eth5);list[0].meta.title='Latest exam';localStorage.eth5=JSON.stringify(list)")
 stale_action('[data-delete="0"]','eth5')
 nav('Saved Exams');p.click('[data-open="0"]')
 p.click('#convert');p.fill('#gameTitle','My draft');p.fill('#goal','Pick each matching option.')
 p.click('#saveGame');p.wait_for_selector('[data-library="0"]')
 other.evaluate("const list=JSON.parse(localStorage['eth.games']);list[0].title='Other game';localStorage['eth.games']=JSON.stringify(list)")
 stale_action('#saveGame','eth.games')
 assert p.input_value('#gameTitle')=='My draft'
 stale_action('[data-trash="0"]','eth.games')
 assert json.loads(download('#exportGame'))['title']=='My draft'
 other.close()
 print('Offline tabs blocked stale exam and game saves and deletes without losing the editable draft')
 nav('Resources');p.click('#example');p.click('#installResource');p.wait_for_selector('[data-use="1"]')
 nav('Backups')
 snapshot=download('#saveWorkspace')
 assert 'Edited elsewhere' in snapshot.decode() and 'The garden' in snapshot.decode()
 p.evaluate("""async()=>{
    const {erase}=await import('./shared/vault.js')
    await erase('resources')
    localStorage.removeItem('eth.classes')
    localStorage.removeItem('eth5')
    localStorage.setItem('unrelated','kept')
 }""")
 def inspect(data):
  p.set_input_files('#workspaceFile',dict(name='workspace.json',mimeType='application/json',buffer=data))
 inspect(snapshot.replace(b'Edited elsewhere',b'Altered elsewhere'))
 wait("document.querySelector('#backupStatus').innerText.includes('Damaged')")
 assert p.is_hidden('#restoreWorkspace')
 p.click('#teacherLanguage');wait("document.documentElement.dir==='rtl'")
 assert 'تالف' in p.inner_text('#backupStatus') and 'مكان خاص' in p.inner_text('#workspaceBackup')
 p.click('#teacherLanguage');wait("document.documentElement.dir==='ltr'")
 inspect(snapshot);p.wait_for_selector('#restoreWorkspace')
 p.evaluate("""()=>{
    const original=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
      if(k==='eth.classes')throw new DOMException('Quota test','QuotaExceededError')
      return original.call(this,k,v)
    }
    window.restoreSet=()=>{Storage.prototype.setItem=original}
 }""")
 download('#restoreWorkspace')
 wait("document.querySelector('#backupStatus').innerText.includes('Quota test')")
 assert p.evaluate("""async()=>!localStorage.eth5&&!localStorage['eth.classes']&&!(await (await import('./shared/vault.js')).get('resources'))""")
 p.evaluate("restoreSet()")
 with p.expect_navigation():download('#restoreWorkspace')
 p.wait_for_selector('.grades')
 assert p.evaluate("JSON.parse(localStorage['eth.classes']).length===2 && localStorage.unrelated==='kept' && JSON.parse(localStorage.eth5).length>0")
 nav('Resources');p.wait_for_selector('[data-use]')
 print('Private workspace restore, tamper rejection, quota rollback and unrelated-key retention passed')
 nav('Library');p.click('#teacherLanguage')
 wait("document.documentElement.dir==='rtl' && document.querySelector('#teacherLanguage').textContent==='English'")
 assert p.inner_text('#heading')=='مكتبة المناهج'
 p.reload();p.wait_for_selector('html[lang=ar] .grades')
 p.keyboard.press('Control+k');p.fill('.command input','استوديو الاختبارات');p.keyboard.press('Enter')
 p.wait_for_selector('#build');assert p.inner_text('#build')=='إنشاء اختبار جديد'
 p.fill('#title','Grade 4');p.fill('#count','4');p.click('#build')
 assert p.inner_text('.exam-paper h2')=='Grade 4'
 p.click('#teacherLanguage');wait("document.documentElement.lang==='en'")
 assert p.input_value('#title')=='Grade 4' and p.inner_text('#build')=='Generate new exam'
 p.click('#teacherLanguage');wait("document.documentElement.dir==='rtl'")
 for width in (320,768,1280):
  p.set_viewport_size(dict(width=width,height=900))
  for name,sel in [('Library','.grades'),('Exam Studio','#build'),('Source Lab','#ocrMode'),('Backups','#saveWorkspace'),('Resources','#resourceGrade')]:
   nav(name);p.wait_for_selector(sel)
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(width,name)
 nav('Source Lab');p.select_option('#ocrMode','auto')
 assert p.input_value('#ocrMode')=='auto'
 nav('Kids Zone');p.wait_for_selector('#leave');p.click('#leave')
 wait("document.documentElement.dir==='rtl' && document.querySelector('.grades')")
 print('Teacher RTL switching, offline persistence, mixed content, search, child return and 15 layouts passed')
 assert not errors,errors
 print('Scoped migration, offline scanner worker, review gate, filters, CSV, targeted revision and responsive routes passed')
