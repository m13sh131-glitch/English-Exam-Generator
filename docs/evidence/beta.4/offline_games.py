"""Run python offline_games.py from a folder with the web ZIP or artifacts/."""
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from tempfile import TemporaryDirectory
from threading import Thread
from pathlib import Path
from functools import partial
from zipfile import ZipFile
from hashlib import sha256
import os,shutil

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

path=next(p for folder in [Path('artifacts'),Path('.')] for p in folder.glob('*8.0.0-beta.4-web.zip'))
print('Web ZIP SHA256',sha256(path.read_bytes()).hexdigest())
with sync_playwright() as w, TemporaryDirectory() as tmp:
    with ZipFile(path) as f:
        assert all(not name.startswith('/') and '..' not in Path(name).parts for name in f.namelist())
        f.extractall(tmp)
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    print('Chromium',b.version,'fixed deck, reduced motion, one offline profile')
    c=b.new_context(viewport={'width':900,'height':920},reduced_motion='reduce')
    p=c.new_page()
    p.add_init_script('Math.random=()=>0.99999')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)[:140]))
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=tmp)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            p.goto(f'http://127.0.0.1:{server.server_port}/')
            p.get_by_text('Offline ready',exact=True).wait_for(state='attached')
        finally:server.shutdown()
    c.set_offline(True)
    p.click('#launchPhonics')
    p.wait_for_selector('.islet')
    for world in range(28):
        p.evaluate("""async world=>{
          const el=selector=>document.querySelector(selector)
          const click=selector=>{const item=el(selector); if(!item||item.disabled)throw Error('Unavailable '+selector); item.click()}
          const sel=(attr,index)=>'[data-'+attr+'="'+index+'"]'
          const sequence=(attr,n)=>{for(let k=0;k<n;k++)click(sel(attr,k))}
          click(sel('world-ph',world))
          click('#gamesPh')
          for(let id=1;id<=20;id++){
            const timeout=performance.now()+5000
            while(!el(sel('game',id))){
               if(performance.now()>timeout)throw Error('Menu timeout for '+world+' game '+id)
               await new Promise(requestAnimationFrame)
            }
            click(sel('game',id))
            const picks={1:0,2:2,4:2,5:2,6:0,7:6,17:1,18:0}
            if(id in picks)click(sel('pick',picks[id]))
            if(id===3){click('#shortPh');click('#shortPh')}
            if(id===8)sequence('pop',3)
            if(id===9||id===13)sequence('tile',document.querySelectorAll('[data-tile]').length)
            if(id===10)click(sel('image-ph',0))
            if(id===11)sequence('memory',6)
            if(id===12){
              click('#guidePen')
              for(let j=0;j<120&&!el('#feedbackPh').textContent.includes('★');j++)click('#stepPen')
            }
            if(id===14)for(let k=0;k<3;k++)click(sel('key-ph',world+'-'+k))
            if(id===15)for(const step of [3,1,1,3])click(sel('step',step))
            if(id===16)for(let k=0;k<6;k++)click(k<3?'#shortPh':'#longPh')
            if(id===19){click('#listenPh');while(el('#compared').disabled){if(performance.now()>timeout)throw Error('Listening timeout');await new Promise(requestAnimationFrame)} click('#compared')}
            if(id===20)sequence('find',5)
            if(!el('#feedbackPh').textContent.includes('★'))throw Error('Missing win for '+world+' game '+id)
            click('#againPh')
            if(el('#feedbackPh').textContent.includes('★'))throw Error('Retained win')
            click('#listPh')
            await new Promise(requestAnimationFrame)
          }
          click('#myWorld')
          click('#phBack')
        }""",world)
        p.locator('#phonics[aria-busy="false"]').wait_for(timeout=20000)
        assert p.evaluate("""async i=>{
            const d=await (await import('./shared/vault.js')).get('phonics')
            return d?.profiles[0].letters[i]?.games.length===20
        }""",world),world
        assert not errors,errors
        print('World',world+1, '20 wins and replays verified, progress stored',flush=True)
    p.reload()
    p.wait_for_selector('#launchPhonics')
    assert p.evaluate("""async()=>{
       const d=await (await import('./shared/vault.js')).get('phonics')
       return Array.from({length:28},(_,i)=>d.profiles[0].letters[i]).every(x=>x.writing>=1&&new Set(x.games).size===20)
    }""")
    assert not errors,errors
    print('560 completions and restarts. All persisted across offline reload.')
    b.close()
