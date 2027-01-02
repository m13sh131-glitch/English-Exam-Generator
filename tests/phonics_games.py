"""Play each activity with deterministic deck order in a disposable offline context."""
from browser_state import eventually
from playwright.sync_api import sync_playwright,expect
import os,shutil
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
 c=b.new_context(viewport={'width':900,'height':920},reduced_motion='reduce')
 p=c.new_page()
 p.add_init_script('Math.random=()=>0.99999')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:140]))
 p.set_default_timeout(4500)
 p.goto('http://127.0.0.1:8137/?kids')
 p.wait_for_selector('#launchPhonics')
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 p.reload()
 eventually(p,'navigator.serviceWorker.controller!==null')
 c.set_offline(True)
 def click(sel):p.locator(sel).first.click()
 click('#launchPhonics')
 click('[data-world-ph="1"]')
 click('#gamesPh')
 expect(p.locator('[data-game]')).to_have_count(20)
 for i in range(1,21):
    click(f'[data-game="{i}"]')
    p.wait_for_selector('#phRound')
    if i in [1,2,4,5,6,7,17,18]:
        idx={1:0,2:2,4:2,5:2,6:0,7:6,17:1,18:0}[i]
        if i==1:
            click('[data-pick="2"]')
            expect(p.locator('#feedbackPh')).to_contain_text('مرة أخرى')
        click(f'[data-pick="{idx}"]')
    elif i==3:
        click('#shortPh');click('#shortPh')
    elif i==8:
        for k in range(3):click(f'[data-pop="{k}"]')
    elif i in (9,13):
        for k in range(p.locator('[data-tile]').count()):click(f'[data-tile="{k}"]')
    elif i==10:click('[data-image-ph="0"]')
    elif i==11:
        for k in range(6):click(f'[data-memory="{k}"]')
    elif i==12:
        click('#guidePen')
        p.evaluate("()=>{for(let i=0;i<80;i++)document.querySelector('#stepPen').click()}")
        click('#phRound details summary')
        p.locator('#inkPh').scroll_into_view_if_needed()
        box=p.locator('#inkPh').bounding_box()
        p.mouse.move(box['x']+30,box['y']+20);p.mouse.down();p.mouse.move(box['x']+90,box['y']+70,steps=6);p.mouse.up()
        for key in ['undo','redo','replay','clean']: click('#'+key+'Ink')
    elif i==14:
        for k in range(3):click(f'[data-key-ph="1-{k}"]')
    elif i==15:
        for key in ['Down','Right','Right','Down']:p.press('#mazePh','Arrow'+key)
    elif i==16:
        for k in range(6):click('#shortPh' if k<3 else '#longPh')
    elif i==19:click('#listenPh');click('#compared')
    elif i==20:
        for k in range(5):click(f'[data-find="{k}"]')
    print('Round',i,p.inner_text('#feedbackPh'),errors)
    expect(p.locator('#feedbackPh')).to_contain_text('★')
    click('#againPh');click('#listPh')
 assert not errors,errors
 eventually(p,"""async()=>{let d=await (await import('./shared/vault.js')).get('phonics'); return d?.profiles[0].letters[1].games.length===20}""")
 # Block a new save and ensure Leave waits, even after changing screens.
 p.evaluate("""()=>new Promise(ready=>{
    navigator.locks.request('eth.restore',()=>new Promise(done=>{
        window.finishFixture=done
        ready()
    }))
 })""")
 click('[data-game="12"]')
 p.evaluate("()=>{for(let i=0;i<80;i++)document.querySelector('#stepPen').click()}")
 expect(p.locator('#phonics')).to_have_attribute('aria-busy','true')
 click('#phBack')
 expect(p.locator('#savingPh')).to_be_visible()
 click('#leavePh')
 expect(p.locator('#phonics')).to_be_visible()
 p.evaluate('finishFixture()')
 expect(p.locator('#phonics')).to_have_count(0)
 p.reload()
 p.wait_for_selector('#launchPhonics')
 assert p.evaluate("""async()=>{const x=(await (await import('./shared/vault.js')).get('phonics')).profiles[0].letters[1];return x.games.length===20&&x.writing===2}""")
 assert not errors, errors
 print('Blocked close, pending state and post-commit offline reload passed')
 # Exercise a second profile with the normal shuffle and the network disabled.
 natural=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
 q=natural.new_page()
 q.on('pageerror',lambda e:errors.append(str(e)[:140]))
 q.goto('http://127.0.0.1:8137/')
 q.get_by_text('Offline ready',exact=True).wait_for(state='attached')
 natural.set_offline(True)
 q.click('#launchPhonics')
 q.wait_for_selector('.islet')
 routes=q.evaluate("""async()=>{
   const {lessons}=await import('./kids/phonics-data.js')
   const $=s=>document.querySelector(s)
   const click=s=>$(s).click()
   const frame=()=>new Promise(requestAnimationFrame)
   const wait=async f=>{
     const until=performance.now()+10000
     while(!f()){
       if(performance.now()>until)throw Error('Control unavailable '+f)
       await frame()
     }
   }
   const play=HTMLMediaElement.prototype.play
   const positions=new Set()
   for(const [i,lesson] of lessons.entries()){
     click('[data-world-ph="'+i+'"]')
     click('#gamesPh')
     await wait(()=>$('[data-game="6"]'))
     click('[data-game="6"]')
     const picks=[...document.querySelectorAll('[data-pick]')]
     const closed=picks.filter(b=>b.textContent.includes('ْ'))
     if(closed.length!==1||closed[0].textContent!==lesson.sounds[6].text)throw Error('Sukun '+i)
     positions.add(closed[0].dataset.pick)
     closed[0].click()
     if(!$('#feedbackPh').textContent.includes('★'))throw Error('Closed choice '+i)
     click('#listPh')
     click('[data-game="16"]')
     const seen=new Set()
     for(let k=0;k<6;k++){
       const card=$('#cargo').textContent.split(' · ')[0]
       const n=lesson.sounds.findIndex(entry=>entry.text===card)
       if(n<0||n>5||seen.has(n))throw Error('Basket '+i)
       seen.add(n)
       click(n<3?'#shortPh':'#longPh')
     }
     if(!$('#feedbackPh').textContent.includes('★'))throw Error('Ordering '+i)
     click('#listPh')
     click('[data-game="19"]')
     // Switch rounds precisely when playback begins, then deliver a late event.
     let interrupted=false
     HTMLMediaElement.prototype.play=function(){
       HTMLMediaElement.prototype.play=play
       this.addEventListener('playing',()=>{
         const stale=this.onended
         click('#againPh')
         stale.call(this)
         interrupted=true
       },{once:true})
       return play.apply(this,arguments)
     }
     click('#listenPh')
     await wait(()=>interrupted)
     await frame()
     if(!$('#compared').disabled)throw Error('Credited interrupted audio '+i)
     click('#listenPh')
     await wait(()=>!$('#compared').disabled)
     click('#compared')
     click('#myWorld')
     click('#phBack')
   }
   await wait(()=>$('#phonics').getAttribute('aria-busy')==='false')
   const d=await (await import('./shared/vault.js')).get('phonics')
   const stats=Object.values(d.profiles[0].letters)
   if(stats.length!==28||stats.some(x=>x.games.join()!= '6,16,19'||x.heard.length!==1||x.wrong))throw Error('Unexpected credit')
   return positions.size
 }""")
 assert routes>1 and not errors,(routes,errors)
 print('Normal shuffle, all 28 worlds, 84 completions and late playback events passed')
 b.close()
