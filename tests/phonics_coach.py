"""Offline narration, capture exclusion, cancellation and optional effects."""
import os, shutil
from browser_state import eventually
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
        args=['--use-fake-device-for-media-stream'])
    c = b.new_context(reduced_motion='reduce', permissions=['microphone'])
    p = c.new_page()
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.set_default_timeout(13000)
    p.add_init_script("""(()=>{
        const play=HTMLMediaElement.prototype.play, observed=new Set()
        window.overlap=false
        window.started=0
        HTMLMediaElement.prototype.play=function(){
            observed.add(this)
            this.addEventListener('playing',()=>{
                started++
                if([...observed].filter(x=>!x.paused&&!x.ended).length>1) overlap=true
            },{once:true})
            return play.apply(this,arguments)
        }
        window.silent=()=>[...observed].every(x=>x.paused||x.ended)
    })()""")
    p.goto('http://127.0.0.1:8137/')
    p.get_by_text('Offline ready',exact=True).wait_for()
    c.set_offline(True)
    p.goto('http://127.0.0.1:8137/?phonics')
    p.wait_for_selector('.islet')
    assert not p.locator('#say').count()
    p.click('#optionsPh')
    p.check('#hints')
    p.check('#effects')
    p.select_option('#pause','3')
    p.click('#savePh')
    p.click('#say')
    expect(p.locator('#cue')).to_contain_text('أهلًا')
    p.click('[data-world-ph="1"]')
    expect(p.locator('#cue')).to_contain_text('نتعلم')
    p.click('[data-sound="1-3"]')
    eventually(p,"document.querySelector('#phonics').classList.contains('talking')")
    assert p.locator('.coach .beak').evaluate("el=>getComputedStyle(el).animationName==='none'")
    expect(p.locator('#cue')).to_contain_text('ردد')
    eventually(p,"document.querySelector('#phonics').classList.contains('listening')")
    p.click('#silence')
    assert p.evaluate('silent()')
    p.click('#beginTake')
    expect(p.locator('#stopTake')).to_be_enabled()
    p.click('#say')
    p.click('#repeatPh')
    expect(p.locator('#cue')).to_contain_text('التسجيل')
    assert p.evaluate('silent()')
    p.click('#stopTake')
    expect(p.locator('.micPh audio')).to_be_visible()
    p.click('#repeatPh')
    p.evaluate("document.querySelector('.micPh audio').play()")
    expect(p.locator('#cue')).to_contain_text('تسجيلك')
    p.click('#gamesPh')
    p.click('#say')
    expect(p.locator('#cue')).to_contain_text('للمغامرة')
    for i in range(2):
        p.click('[data-game="6"]')
        p.click('#say')
        expect(p.locator('#cue')).to_contain_text('الساكن')
        p.locator('[data-pick]').filter(has_text='أَبْ').click()
        expect(p.locator('#cue')).to_contain_text(['أحسنت','رائع'][i])
        p.click('#listPh')
    p.click('#phBack')
    p.click('#optionsPh')
    p.uncheck('#hints')
    p.click('#savePh')
    expect(p.locator('#say')).to_have_count(0)
    eventually(p,"import('./shared/vault.js').then(async v=>{const s=(await v.get('phonics')).settings;return !s.hints&&s.effects})")
    assert p.evaluate('started>=5 && silent() && !overlap')
    assert not errors,errors
    print('Offline voice, captions, two praise cues, reduced motion, interruption, capture, replay and mute passed')
    b.close()
