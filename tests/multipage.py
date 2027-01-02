"""Scan three synthetic pages and refuse mixed students or duplicate pages."""
import os, shutil, json
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'))
    p=b.new_page()
    p.set_default_timeout(15000)
    p.on('dialog',lambda d:d.accept())
    def nav(tool):p.locator('[data-view="'+tool+'"]').first.click()
    p.goto('http://127.0.0.1:8137/')
    nav('Classroom')
    p.get_by_text('Grade an external paper').click()
    p.select_option('#paperChoices','5')
    p.select_option('#externalModel','B')
    p.fill('#externalKey','E'*100)
    p.fill('#externalWeights',','.join(['2']*100))
    p.click('#externalPaper')
    expect(p.locator('#work')).to_contain_text('100 questions')
    nav('Scanner')
    p.wait_for_selector('#sheetPage')
    assert p.locator('#sheetPage option').count()==3
    def upload():p.evaluate("""async()=>{
      const {sheet,bubble}=await import('./teacher/omr.js')
      const activity=JSON.parse(localStorage['eth.classes'])[0],data=new DataTransfer()
      if(activity.model!=='B')throw Error('Wrong model')
      for(const index of [2,2,0,1]){
        const cv=sheet(activity,index),ctx=cv.getContext('2d')
        for(let row=0;row<(index===2?20:40);row++){
          ctx.beginPath();ctx.arc(...bubble(row,4),13,0,7);ctx.fill()
        }
        if(index===2){
          ctx.fillStyle='#dedede'
          ctx.beginPath();ctx.arc(...bubble(3,1),13,0,7);ctx.fill()
        }
        data.items.add(new File([await new Promise(r=>cv.toBlob(r))],index+'.png',{type:'image/png'}))
      }
      const input=document.querySelector('#photo')
      input.files=data.files;input.dispatchEvent(new Event('change'))
    }""")
    upload()
    def confirm(page,code):
        expect(p.locator('#marks h3')).to_contain_text('Page '+str(page))
        p.fill('#paperCode',code)
        if page==3:
            field=p.locator('#marks select').nth(3)
            expect(field).to_have_value('-2')
            expect(p.locator('#shading li')).to_have_count(20)
            p.click('#nextMark')
            expect(field).to_be_focused()
            p.check('#reviewed')
            p.click('#gradePaper')
            expect(p.locator('#toast')).to_contain_text('Review all rows')
            field.select_option('4')
            expect(p.locator('#reviewed')).not_to_be_checked()
            expect(p.locator('#nextMark')).to_be_hidden()
        p.check('#reviewed')
        p.click('#gradePaper')
    confirm(3,'S1')
    expect(p.locator('#pageProgress')).to_contain_text('Confirmed pages 3')
    p.reload()
    nav('Scanner')
    p.click('#resumeSet')
    expect(p.locator('#pageProgress')).to_contain_text('S1 · Confirmed pages 3')
    upload()
    confirm(3,'S1')
    expect(p.locator('#toast')).to_contain_text('already confirmed')
    p.click('#skipPhoto')
    expect(p.locator('#marks h3')).to_contain_text('Page 3')
    p.click('#skipPhoto')
    confirm(1,'S2')
    expect(p.locator('#toast')).to_contain_text('current student')
    confirm(1,'S1')
    assert p.evaluate("JSON.parse(localStorage['eth.classes'])[0].rows.length===0")
    confirm(2,'S1')
    expect(p.locator('#toast')).to_contain_text('200 / 200')
    assert not p.evaluate("Object.keys(sessionStorage).some(k=>k.startsWith('eth.scan.'))")
    nav('Analytics')
    expect(p.locator('#work')).to_contain_text('200 / 200')
    nav('Classroom')
    p.get_by_text('Private gradebook backup').click()
    with p.expect_download() as d:p.click('#backupClass')
    activity=json.loads(d.value.path().read_text())['data']['classes'][0]
    assert activity['rows'][0]['answers']==[4]*100 and activity['items'][99]['marks']==2
    print('100 answers, weighted form B, out-of-order pages, duplicate and code mismatch rejection passed')
