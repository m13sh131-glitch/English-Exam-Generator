"""All letter routes and closed syllables, building, writing and review on a narrow offline screen."""
from browser_state import eventually
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os,shutil
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    c=b.new_context(viewport={'width':360,'height':812},reduced_motion='reduce')
    p=c.new_page()
    p.set_default_timeout(12000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto('http://127.0.0.1:8137/')
    p.get_by_text('Offline ready',exact=True).wait_for(state='attached')
    c.set_offline(True)
    p.goto('http://127.0.0.1:8137/?phonics')
    p.wait_for_selector('.islet')
    p.evaluate(Path('node_modules/axe-core/axe.min.js').read_text()+';true')
    # Traverse every actual menu and exercise all alternatives without sleeps.
    inventory=p.evaluate("""async()=>{
        const {lessons,closed}=await import('./kids/phonics-data.js')
        await import('./kids/phonics-games.js')
        const ids=new Set()
        for (const [i,l] of lessons.entries()){
           document.querySelector('[data-world-ph="'+i+'"]').click()
           document.querySelector('#sukunPh').click()
           const deadline=performance.now()+7000
           while(!document.querySelector('#closedSample')){
               if(performance.now()>deadline)throw Error('Workshop did not load for world '+i)
               await new Promise(requestAnimationFrame)
           }
           const select=document.querySelector('#closedSample')
           for (const option of select.options){
               select.value=option.value
               select.dispatchEvent(new Event('change'))
               const buttons=[...document.querySelectorAll('#closedTiles button')]
               const stages=[...document.querySelectorAll('#closedSteps b')].map(x=>x.textContent)
               if(!stages[1].endsWith('ْ') || !stages[2].startsWith(stages[0]+stages[1]))throw Error(option.text)
               if(!/[َُِ]$/.test(stages[0]))throw Error(stages[0])
               if(document.querySelector('#samplePh').selectedOptions[0].text!==option.text)throw Error('Writing model mismatch')
               const id=document.querySelector('#wholeSound').dataset.sound
               if(![l.sounds[6],...l.extra,...closed,...[1,4,23].map(k=>lessons[k].sounds[6])].some(x=>x.id===id&&x.text===option.text))throw Error('Reference mismatch')
               if(!ids.has(id)){
                 const root=document.querySelector('#pairGuide')
                 const guide=s=>root.querySelector(s)
                 const span=guide('.forms').textContent
                 if(!span.startsWith(stages[0]+stages[1]))throw Error('Wrong pair '+span)
                 if(span.endsWith('ـ')!==closed.some(w=>w.id===id))throw Error('Join '+span)
                 for(const p of root.querySelectorAll('.stroke')){
                   const r=p.getBBox(),m=p.transform.baseVal.consolidate().matrix
                   const x=r.x+m.e,y=r.y+m.f
                   if(p.getTotalLength()<=0||x<0||x+r.width>250||y<0||y+r.height>162)throw Error('Geometry '+span)
                 }
                 guide('#guidePen').click()
                 if(guide('polyline').getAnimations().length)throw Error('Unexpected motion')
                 for(let k=0;k<120&&!guide('.step').textContent.includes('أحسنت');k++)guide('#stepPen').click()
                 if(!guide('.step').textContent.includes('أحسنت'))throw Error('Incomplete pair '+span)
                 guide('#undoPen').click()
                 guide('#redoPen').click()
                 guide('#resetPen').click()
                 if(!guide('#undoPen').disabled)throw Error('Reset failed')
               }
               ids.add(id)
           }
           document.querySelector('#phBack').click()
        }
        return ids.size
    }""")
    assert inventory==88,inventory
    p.click('[data-world-ph="1"]')
    p.click('#sukunPh')
    p.click('#movingSound')
    expect(p.locator('#movingSound')).to_contain_text('بَ')
    p.click('#wholeSound')
    expect(p.locator('#wholeSound')).to_contain_text('أَبْ')
    p.locator('#closedTiles button').filter(has_text='بْ').click()
    expect(p.locator('#assembledPh')).to_be_empty()
    p.locator('#closedTiles button').filter(has_text='أَ').click()
    p.locator('#closedTiles button').filter(has_text='بْ').click()
    expect(p.locator('#assembledPh')).to_have_text('أَبْ')
    p.select_option('#closedSample',label='حَبْل')
    for part in ['حَ','بْ','ل']:
        p.locator('#closedTiles button').filter(has_text=part).click()
    expect(p.locator('#assembledPh')).to_have_text('حَبْل')
    p.click('#writeClosed summary')
    expect(p.locator('#pairGuide .forms')).to_have_text('حَبْـ')
    p.focus('#stepPen')
    p.keyboard.press('Enter')
    assert p.locator('#pairGuide polyline').get_attribute('points')
    p.click('#inkPh')
    p.click('#undoInk')
    p.click('#redoInk')
    p.click('#replayInk')
    assert p.evaluate("document.querySelector('#phonics').scrollWidth<=innerWidth+1")
    issues=p.evaluate("""async()=> (await axe.run(document.querySelector('#phonics'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary])""")
    assert not issues,issues
    p.click('#backClosed')
    expect(p.locator('.cardsPh button')).to_have_count(7)
    assert not errors,errors
    print('28 worlds, 88 distinct traced sukun models, joining, feedback, writing, narrow offline view and axe passed')
    b.close()
