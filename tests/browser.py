"""Run against npm start with a fresh context and the system Chromium."""
from pathlib import Path
import json
import os
import shutil
import urllib.request
import urllib.error
from playwright.sync_api import sync_playwright
import pymupdf
from docx import Document

url = 'http://127.0.0.1:8137/'
screens = Path('docs/screens')
screens.mkdir(exist_ok=True)
for route in ['.git/config','assets/../server.mjs','api/draft','desktop/main.cjs','../LICENSE']:
    try:
        urllib.request.urlopen(url+route)
        raise AssertionError(route)
    except urllib.error.HTTPError as err:
        assert err.code in (403,404)

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'),
                           args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    c = b.new_context(viewport=dict(width=1400,height=970),has_touch=True,reduced_motion='reduce')
    p = c.new_page()
    p.set_default_timeout(16000)
    def wait_for(condition):
        for _ in range(100):
            if p.evaluate(condition): return
            p.wait_for_timeout(50)
        raise AssertionError(condition)
    errors, external = [], []
    p.on('pageerror',lambda exc:errors.append(str(exc)))
    p.on('request',lambda r:external.append(r.url) if r.url.startswith('http') and not r.url.startswith(url) else None)
    p.on('dialog',lambda dialog:dialog.accept())
    def nav(view):
        p.locator('[data-view="'+view+'"]').first.click()
    def capture(name):
        p.evaluate('document.fonts.ready')
        p.evaluate('window.scrollTo(0,0)')
        if os.getenv('CAPTURE'):
            p.screenshot(path=screens/(name+'.png'))
    def no_overflow():
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),p.evaluate('[innerWidth,document.documentElement.scrollWidth]')
    def download(sel):
        with p.expect_download() as d:
            p.click(sel)
        return d.value.path()
    def upload(sel,obj):
        p.set_input_files(sel,dict(name='package.json',mimeType='application/json',buffer=json.dumps(obj).encode()))
    def access():
        if not p.evaluate("typeof axe !== 'undefined'"):
            p.evaluate(Path('node_modules/axe-core/axe.min.js').read_text()+';true')
        issues=p.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(x=>[x.id,x.nodes.length,x.nodes[0].target,x.nodes[0].failureSummary])""")
        assert not issues,issues
    p.goto(url)
    wait_for("document.querySelector('.local').textContent.includes('Offline ready')")
    access();capture('library')
    # Chromium may spend tens of seconds releasing 1,166 SVG documents.
    # Keep the full decode check independent of the timed UI interactions.
    pictures=b.new_context(service_workers='block')
    preview=pictures.new_page()
    preview.on('pageerror',lambda exc:errors.append(str(exc)))
    preview.on('request',lambda r:external.append(r.url) if r.url.startswith('http') and not r.url.startswith(url) else None)
    preview.goto(url)
    count=preview.evaluate('''async()=>{
      const {drawings}=await import('./assets/drawings.js')
      const {imageURL}=await import('./shared/media.js')
      const ids=Object.keys(drawings)
      for(let n=0;n<ids.length;n+=6){
        await Promise.all(ids.slice(n,n+6).map(async id=>{
          const im=new Image();im.src=imageURL({id});await im.decode()
          if(!im.naturalWidth)throw Error(id)
        }))
      }
      return ids.length
    }''')
    pictures.close()
    assert count>=1000
    print(count,'local pictures decoded')

    p.click('#theme');p.reload()
    assert p.locator('body').evaluate("el=>el.classList.contains('dark')")
    p.click('#theme')
    p.click('[data-grade="0"]')
    nav('Exam Studio')
    assert p.input_value('#gradeSelect')=='0'
    access()
    p.select_option('#gradeSelect','9')
    p.select_option('#cat','Illustrated')
    p.fill('#count','8')
    p.click('#build')
    assert p.locator('.exam-paper img').count()==8
    capture('illustrated')
    p.click('.exam-paper [data-image="0"]')
    p.fill('.picker input[type=search]','classroom')
    p.click('[data-pic=classroom]')
    p.click('#applyPic')
    p.click('.exam-paper [data-image="0"]')
    p.set_input_files('.picker input[type=file]','icon512.png')
    p.locator('#crop').wait_for()
    p.locator('#crop input').first.fill('135')
    p.fill('#alt','School icon <safe>')
    p.fill('#size','105')
    p.click('#applyPic')
    assert p.locator('.exam-paper img').first.get_attribute('src').startswith('data:image/jpeg;')
    # A pending save must refresh a library opened before the commit.
    p.evaluate('''()=>new Promise(ready=>navigator.locks.request('eth.restore',()=>{
        ready()
        return new Promise(release=>window.finishBackup=release)
    }))''')
    p.click('#save')
    assert p.is_disabled('#save')
    nav('Saved Exams')
    assert not p.locator('[data-open="0"]').count()
    p.evaluate('window.finishBackup()')
    p.click('[data-open="0"]')
    assert p.locator('.exam-paper img').first.get_attribute('alt')=='School icon <safe>'
    wait_for("[...document.querySelectorAll('.exam-paper img')].every(x=>x.complete&&x.naturalWidth)")
    data=json.loads(p.evaluate("localStorage.getItem('eth5')"))[0]['items']
    for sel in ['#print','#key','#docx','#docKey']:
        path=download(sel)
        if sel in ['#print','#key']:
            with pymupdf.open(path,filetype='pdf') as doc:
                assert sum(len(pg.get_images()) for pg in doc)==8
                for pg in doc:
                    assert len(pg.get_images())>0
                    assert pg.get_pixmap().width>500
                    assert all(25<=rect[0] and rect[2]<=570 and rect[3]<800 for rect in [x['bbox'] for x in pg.get_image_info()])
                if sel=='#key':
                    text=' '.join(pg.get_text() for pg in doc)
                    for i,q in enumerate(data):
                        assert f"{i+1}. {'ABCD'[q['options'].index(q['correct'])]} - {q['correct']}" in text
        else:
            doc=Document(path)
            assert len(doc.inline_shapes)==8
            assert 'School icon &lt;safe&gt;' in doc._element.xml
    with pymupdf.open(stream=p.pdf(format='A4'),filetype='pdf') as doc:
        assert all(pg.get_text().strip() for pg in doc)
    p.locator('summary').filter(has_text='Share teacher').click()
    pack=json.loads(download('#packSheet').read_text())
    upload('#importPaper',pack)
    wait_for("document.querySelector('#importPaper').files.length===0")
    p.click('#cards');p.click('#flip')
    assert p.inner_text('.reveal')==data[0]['correct']
    p.click('#exitSlides')
    p.click('#convert');p.select_option('#format','race');p.click('#saveGame')
    wait_for("localStorage.getItem('eth.games')!==null")
    assert len(json.loads(p.evaluate("localStorage.getItem('eth.games')")))==1
    game=json.loads(download('#exportGame').read_text())
    upload('#readGame',game)
    wait_for("document.querySelector('#readGame').files.length===0")
    p.click('#playGame');p.wait_for_selector('.track')
    assert p.locator('[data-pick]').count()==3
    p.click('#leave')
    assert p.input_value('#format')=='race'
    nav('Classroom');p.click('#publishClass')
    task=json.loads(download('#send').read_text())
    assert len(task['questions'])==8 and all('correct' not in q for q in task['questions'])
    p.goto(url+'?student');upload('#task',task)
    p.wait_for_selector('#take img')
    assert p.locator('#take img').count()==8
    p.fill('#code','T1')
    for i,q in enumerate(data):
        p.check(f'[name="a{i}"][value="{q["options"].index(q["correct"])}"]')
    before=p.locator('#take fieldset').all_text_contents()
    p.click('#teacherLanguage')
    wait_for("document.documentElement.dir==='rtl' && document.querySelector('#submitFile').textContent==='تنزيل الإجابات'")
    assert p.input_value('#code')=='T1' and p.locator('#take fieldset').all_text_contents()==before
    assert p.locator('#take :checked').count()==8
    no_overflow()
    response=json.loads(download('#submitFile').read_text())
    p.click('#teacherLanguage')
    wait_for("document.documentElement.dir==='ltr'")
    assert p.inner_text('#submitFile')=='Download responses'
    task['questions'][0]['image']['data']='https://example.invalid/remote.jpg'
    upload('#task',task);wait_for("document.querySelector('#take').textContent.includes('Invalid task')")
    p.goto(url);nav('Classroom');upload('#receive',response)
    wait_for("document.querySelector('#report').textContent.includes('accepted')")
    nav('Analytics');assert '100%' in p.inner_text('#work')
    nav('Listening');p.click('#recordVoice')
    wait_for("document.querySelector('#endVoice').disabled===false")
    p.wait_for_timeout(300);p.click('#endVoice')
    p.wait_for_selector('audio[src^="blob:"]')
    p.click('#compare')
    assert p.locator('#prior audio').get_attribute('src').startswith('blob:')
    p.click('#eraseVoice')
    assert p.locator('audio[src]').count()==0
    nav('Source Lab')
    p.fill('#source','The children discovered flowers. Six gardeners looked after the plants.')
    p.click('#toListening')
    assert p.input_value('#source').startswith('The children') and p.locator('#drafts fieldset').count()==0
    nav('Source Lab');p.click('#offline');p.click('#use');p.wait_for_selector('.exam-paper')
    print('Browser exports, media, classroom, creator and source review passed')
    nav('Game Creator');access()
    p.fill('#gameTitle','Word practice')
    p.fill('#goal','Select the correct word.')
    p.click('details summary')
    p.fill('#words','One = 1\nTwo = 2\nThree = 3\nFour = 4')
    p.click('#makeWords')
    for mode in ['cards','quiz','goal','race']:
        p.select_option('#format',mode)
        p.click('#playGame')
        if mode=='cards':
            p.click('#flipCard'); p.locator('#board button').first.click()
        else:
            p.evaluate('''()=>{for(const el of document.querySelectorAll('[data-pick]')){if(document.querySelector('#board').inert)break;el.click()}}''')
        p.wait_for_selector('#nextRound')
        p.click('#leave')
    p.select_option('#format','recall');p.click('#playGame')
    p.click('#pauseGame');p.click('dialog button')
    p.fill('#board input',dict(One='1',Two='2',Three='3',Four='4')[p.inner_text('#board .prompt')])
    p.click('#checkRecall');p.wait_for_selector('#nextRound');p.click('#leave')
    nav('Kids Zone');access();capture('worlds')
    completed=p.evaluate(Path('tests/activities.js').read_text())
    assert len(set(completed))==100
    print('100 activity completions and restarts passed')
    p.click('#map');p.click('#locale');access();capture('arabic')
    p.click('[data-world="0"]');access()
    p.locator('[data-game="ar-find"]').first.click();access()
    assert p.locator('html').get_attribute('dir')=='rtl'
    p.click('#map');p.click('#locale')
    p.click('[data-world="9"]')
    p.evaluate('Math.random=()=>.99999')
    p.locator('[data-game="trace-ar"]').first.tap()
    p.locator('.pen').scroll_into_view_if_needed()
    capture('handwriting')
    p.locator('.pen').scroll_into_view_if_needed()
    client=c.new_cdp_session(p)
    path=p.evaluate("""()=>{const s=document.querySelector('.stroke');return Array.from({length:31},(_,i)=>{const v=s.getPointAtLength(i*s.getTotalLength()/30).matrixTransform(s.getScreenCTM());return {x:v.x,y:v.y}})}""")
    for i,point in enumerate(path):
        client.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',touchPoints=[point]))
    client.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    p.wait_for_selector('#nextRound')
    p.select_option('#practiceLetter','ق')
    assert p.locator('.stroke').count()==3
    p.click('#leave');nav('Parents');capture('parents')
    assert len(json.loads(download('#reportFile').read_text())['activities'])==100
    p.click('#resetProgress')
    wait_for("localStorage.getItem('eth.v7.progress')==='{}'")
    assert p.evaluate("localStorage.getItem('eth.v7.progress')")=='{}'
    print('RTL, axe checks, touch tracing, report and reset passed')
    for w in [320,390,768,1024,1440]:
        p.set_viewport_size(dict(width=w,height=840))
        p.goto(url);no_overflow()
        nav('Exam Studio');no_overflow()
        nav('Kids Zone');no_overflow()
        p.click('#locale');no_overflow()
        if w==390:capture('phone')
        p.click('#locale')
    c.set_offline(True)
    for route,sel in [('','.grades'),('?student','#task'),('?kids','.worlds'),('generator.html','#exam')]:
        p.goto(url+route)
        p.wait_for_selector(sel)
    p.goto(url);nav('Saved Exams');p.click('[data-open="0"]')
    p.wait_for_selector('.exam-paper img')
    assert not errors and not external,(errors,external)
    print('Screen-width sweep, offline modes, persistence and network boundaries passed')
