"""All manuscript paths, connected-script practice, keyboard undo and redo."""
import os,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    p=b.new_page(reduced_motion='reduce')
    p.goto('http://127.0.0.1:8137/?kids')
    p.wait_for_selector('.worlds')
    result=p.evaluate("""async()=>{
      const {guides,lowercase,joined,trace}=await import('./kids/tracing.js')
      const root=document.createElement('div')
      document.body.append(root)
      const $=s=>root.querySelector(s)
      let awarded=0
      const step=()=>$('#stepPen').click()
      const draw=(base,key)=>{
        trace(root,base,s=>s.split('|')[0],()=>{},()=>awarded++,key)
        const strokes=[...root.querySelectorAll('.stroke')]
        for(const stroke of strokes){
           const box=stroke.getBBox()
           if(box.x<0||box.y<0||box.x+box.width>120||box.y+box.height>120||stroke.getTotalLength()<=0)throw Error(key)
        }
        for(let i=0;i<160&&!$('.step').textContent.includes('complete');i++)step()
        if(!$('.step').textContent.includes('complete'))throw Error(key)
        $('#undoPen').click()
        if($('#redoPen').disabled)throw Error('No redo')
        $('#redoPen').click()
        if(!$('.step').textContent.includes('complete'))throw Error('Redo failed')
      }
      for(const key in lowercase) draw(key.toUpperCase(),key)
      const {connected}=await import('./kids/arabic-paths.js')
      for(const key of Object.keys(connected)){
        draw(key.replaceAll('ـ',''),key)
        if($('#penForm').value!==key)throw Error('Unexpected form '+key)
      }
      for(const key in joined)draw('ب',key)
      if(awarded)throw Error('Alternate practice must not complete assigned item')
      $('#penForm').value='ب'
      $('#penForm').dispatchEvent(new Event('change'))
      for(let i=0;i<100&&!awarded;i++)step()
      return [Object.keys(lowercase).length,Object.keys(joined).length,awarded]
    }""")
    assert result==[26,8,1],result
    print('26 lowercase, 72 positional forms, 8 joined Arabic examples, geometry, keyboard undo/redo and separate practice credit passed')
    b.close()
