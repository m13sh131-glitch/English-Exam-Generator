"""Observe each lesson control playing its actual, unchanged MP3 offline."""
import json, os, shutil, time
from pathlib import Path
from playwright.sync_api import sync_playwright

manifest=json.loads(Path('docs/evidence/beta.5/audio-manifest.json').read_text())
targets={r['id']:r['sha256'] for r in manifest if '-' in r['id']}
assert len(targets)==418
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    c=b.new_context(viewport=dict(width=1100,height=900))
    p=c.new_page()
    errors=[]
    p.on('pageerror',lambda exc:errors.append(str(exc)))
    p.goto('http://127.0.0.1:8137/')
    p.get_by_text('Offline ready',exact=True).wait_for(state='attached')
    c.set_offline(True)
    p.click('#launchPhonics')
    p.wait_for_selector('.islet')
    p.evaluate("""()=>{
        const create=URL.createObjectURL, play=HTMLMediaElement.prototype.play
        const live=new Map(), revoke=URL.revokeObjectURL
        URL.createObjectURL=function(blob){
          const key=create.call(URL,blob)
          live.set(key,blob)
          return key
        }
        URL.revokeObjectURL=function(key){
          live.delete(key)
          return revoke.call(URL,key)
        }
        window.pending=null
        HTMLMediaElement.prototype.play=function(){
          const job=window.pending
          if(!job)throw Error('Unexpected playback')
          const blob=live.get(this.src)
          const hash=blob.arrayBuffer().then(data=>crypto.subtle.digest('SHA-256',data))
             .then(d=>[...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join(''))
          this.addEventListener('playing',()=>{job.latency=performance.now()-job.start},{once:true})
          this.addEventListener('ended',async()=>{
            if(this.playbackRate!==1||!job.latency||!this.duration)job.reject(Error('Bad playback'))
            else job.resolve({digest:await hash,latency:job.latency})
          },{once:true})
          return play.apply(this,arguments)
        }
        window.liveCount=()=>live.size
    }""")
    heard=set()
    latency=[]
    start=time.monotonic()
    for i in range(28):
        p.locator(f'[data-world-ph="{i}"]').click()
        rows=p.evaluate("""async()=>{
          const result={}
          const panel=document.querySelector('#phonics')
          for(const el of panel.querySelectorAll('button[data-sound]')){
            const id=el.dataset.sound
            if(result[id])continue
            el.closest('details')?.setAttribute('open','')
            result[id]=await new Promise((resolve,reject)=>{
              const timer=setTimeout(()=>reject(Error('Timeout on '+id)),9000)
              window.pending={resolve:(data)=>{clearTimeout(timer);resolve(data)},reject,start:performance.now()}
              el.click()
            })
            window.pending=null
            if(panel.querySelector('#demoPh').dataset.sound!==id)throw Error('Display mismatch')
            document.querySelector('#silence').click()
          }
          return result
        }""")
        for key,row in rows.items():
            assert key not in heard and targets[key]==row['digest'],key
            heard.add(key)
            latency.append(row['latency'])
        p.click('#phBack')
        assert p.evaluate('liveCount()')==0
        print(i+1,len(heard),'played',round(time.monotonic()-start,2),'s',p.evaluate('performance.memory.usedJSHeapSize'),'heap bytes',flush=True)
    assert not errors and heard==set(targets),errors
    print(b.version,'offline. All 418 playback events, digests and displayed IDs matched. No outstanding player blob URLs after navigation.')
    latency.sort()
    print('Button to playing event median and p95, ms',round(latency[209],1),round(latency[397],1))
    b.close()
