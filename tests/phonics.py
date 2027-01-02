"""Local Arabic reference and UI tests. No linguistic approval is inferred."""
from browser_state import eventually
from playwright.sync_api import sync_playwright,expect
import os,shutil,time
from pathlib import Path
url='http://127.0.0.1:8137/'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--use-fake-device-for-media-stream'])
 c=b.new_context(viewport={'width':1366,'height':980},reduced_motion='reduce')
 p=c.new_page()
 errors=[]
 p.on('dialog',lambda d:d.accept())
 p.on('pageerror',lambda e:errors.append(str(e)[:180]))
 p.set_default_timeout(9500)
 def capture(name):
    if os.getenv('CAPTURE'):p.screenshot(path='docs/screens/phonics-'+name+'.png')
 p.goto(url)
 start=time.perf_counter()
 p.click('#launchPhonics')
 expect(p.locator('.islet')).to_have_count(28)
 p.evaluate('document.fonts.ready')
 print('Map load including initial click, ms',round((time.perf_counter()-start)*1000))
 capture('map')
 for i in range(28):
    p.click('[data-world-ph="'+str(i)+'"]')
    assert p.locator('.cardsPh button').count()==7
    assert p.locator('.wordsPh button svg').count()==5
    assert p.locator('.shapesPh b').count()==4
    assert p.evaluate("Array.from(document.querySelectorAll('.cardsPh b')).every(el=>el.getBoundingClientRect().width>0 && el.scrollHeight<=el.parentNode.clientHeight+1)")
    p.click('#phBack')
 print('All 28 lessons opened')
 p.click('[data-world-ph="1"]')
 p.click('[data-sound="1-3"]')
 expect(p.locator('#cue')).to_contain_text('ردد')
 expect(p.locator('#demoPh')).to_contain_text('بَا')
 capture('pond')
 p.click('.wordsPh [data-sound="1-w1"]')
 expect(p.locator('#demoPh')).to_contain_text('بَاب')
 p.click('#silence')
 p.click('#beginTake')
 expect(p.locator('.micPh')).to_contain_text('غير متاح')
 c.grant_permissions(['microphone'])
 p.click('#beginTake')
 expect(p.locator('#stopTake')).to_be_enabled()
 p.wait_for_timeout(520)
 p.click('#stopTake')
 expect(p.locator('.micPh audio')).to_be_visible()
 p.click('#discardTake')
 expect(p.locator('.micPh audio')).to_be_hidden()
 for width,height in [(320,640),(390,844),(768,1024),(1024,768),(1366,960)]:
    p.set_viewport_size(dict(width=width,height=height))
    assert p.evaluate("document.querySelector('#phonics').scrollWidth<=innerWidth+1"),width
    if width==390:capture('phone')
 print('Touch layouts, local microphone permission denial, mock capture and deletion passed')
 result=p.evaluate("""async()=>{
 const {default:refs,prompts}=await import('./assets/phonics-audio.js')
 const ctx=new AudioContext(),lengths={}
 const cues=Object.fromEntries(Object.entries(prompts).map(([id,p])=>[id,p.audio]))
 for(const [key,text] of Object.entries({...refs,...cues})){
    const data=Uint8Array.from(atob(text),c=>c.charCodeAt(0))
    const buffer=await ctx.decodeAudioData(data.buffer)
    if(!buffer.getChannelData(0).some(x=>Math.abs(x)>.02)) throw Error('Empty '+key)
    lengths[key]=buffer.duration
 }
 for(let i=0;i<28;i++)for(let j=0;j<3;j++)if(lengths[i+'-'+j]>=lengths[i+'-'+(j+3)])throw Error('Length '+i)
 await ctx.close()
 return Object.keys(lengths).length
 }""")
 assert result==432
 print('418 references and 14 Noura MP3 buffers decoded with signal and 84 short/long duration pairs ordered')
 p.evaluate("navigator.serviceWorker.ready.then(()=>true)")
 p.reload()
 p.wait_for_selector('#launchPhonics')
 eventually(p,'navigator.serviceWorker.controller!==null')
 c.set_offline(True)
 p.reload()
 p.click('#launchPhonics')
 p.click('[data-world-ph="1"]')
 p.click('.cardsPh button:nth-child(1)')
 expect(p.locator('#cue')).to_contain_text('ردد')
 p.click('#silence')
 p.evaluate("import('./assets/phonics-audio.js').then(m=>{delete m.default['1-1']})")
 p.click('[data-sound="1-1"]')
 expect(p.locator('#cue')).to_contain_text('غير متاح')
 assert not errors,errors
 print('Offline reload, playback and missing clip fallback passed')
 b.close()
