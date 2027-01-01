"""Isolated Chromium concurrency, quota and interrupted recovery scenarios."""
from playwright.sync_api import sync_playwright, expect
import os, shutil, json
base = 'http://127.0.0.1:8137/'
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'))
    c = b.new_context()
    a, d = c.new_page(), c.new_page()
    for page in (a, d):
        page.on('dialog', lambda dialog: dialog.accept())
        page.goto(base)
        page.get_by_text('Offline ready', exact=True).wait_for()
        page.locator('[data-view="Planner"]').first.click()
        page.fill('#plan-title', 'Garden')
        page.fill('#plan-group', 'First' if page == a else 'Second')
    c.set_offline(True)
    a.click('#savePlan')
    expect(a.locator('#planMessage')).to_contain_text('Saved')
    a.get_by_text('Backup and recovery').click()
    with a.expect_download() as event:
        a.click('#exportPlans')
    backup = event.value.path()
    a.fill('#plan-group','Newer')
    a.click('#savePlan')
    expect(a.locator('.agenda')).to_contain_text('Newer')
    d.get_by_text('Backup and recovery').click()
    for action in ['#savePlan','#deletePlans','#importPlans','#recoverPlans']:
        d.evaluate("document.querySelector('#planMessage').textContent=''")
        if action == '#importPlans':
            d.set_input_files(action,backup)
        elif action == '#recoverPlans':
            # A stale tab with no previous copy must decline recovery.
            d.click(action)
            expect(d.locator('#planMessage')).to_contain_text('150 plans')
            continue
        else:
            d.click(action)
        expect(d.locator('#planMessage')).to_contain_text('another tab')
        assert d.input_value('#plan-group')=='Second'
    assert a.evaluate("async()=>(await(await import('./shared/vault.js')).get('planner'))[0].group")=='Newer'
    print('Independent offline Planner tabs preserved the newer week and unsaved text')
    d.close()
    assert a.evaluate("""async()=>{
        const {editor,put,erase,revisions,get}=await import('./shared/vault.js')
        for(const k of ['design','template','deck','resources']){
          const one=editor(k), two=editor(k)
          await Promise.all([one.current(),two.current()])
          await one.save([1]); await one.remove()
          try{await two.save([2]);return false}catch(e){if(!e.message.includes('another tab'))throw e}
        }
        const x=await revisions('planner')
        await x.restore(1)
        return (await get('planner'))[0].group==='First'
    }""")
    assert a.evaluate("""async()=>{
        const {workspaceSnapshot,replaceWorkspace,marker}=await import('./shared/vault.js')
        const before=await workspaceSnapshot(),after=structuredClone(before)
        after.local.eth5='[]'
        after.records.planner=null
        const del=IDBObjectStore.prototype.delete,remove=Storage.prototype.removeItem
        IDBObjectStore.prototype.delete=function(k){
          if(k==='restore.journal.1')throw Error('Stop after legacy writes')
          return del.call(this,k)
        }
        Storage.prototype.removeItem=function(k){
          if(k==='eth5')throw Error('Interrupted rollback')
          return remove.call(this,k)
        }
        try{await replaceWorkspace(before,after);return false}catch{
           return localStorage.eth5==='[]' && !!localStorage.getItem(marker)
        }
    }""")
    a.reload()
    a.wait_for_selector('.grades')
    assert a.evaluate("""async()=>!localStorage.eth5&&!localStorage['eth.restore.pending']&&
       (await(await import('./shared/vault.js')).get('planner'))[0].group==='First'""")
    print('Revision guards, previous version and startup rollback after simulated interruption passed')
    result=a.evaluate("""async()=>{
        const v=await import('./shared/vault.js')
        const {resource}=await import('./teacher/resources.js')
        const {encodeArchive,decodeArchive}=await import('./shared/archive.js')
        const {validateWorkspace}=await import('./teacher/workspace.js')
        const sample=(await v.get('planner'))[0]
        const items=Array.from({length:150},(_,i)=>({...sample,title:'Lesson '+i,text:'م'.repeat(35000)}))
        const records=await Promise.all(items.slice(0,30).map(content=>resource({kind:'lesson',title:content.title,author:'Test',license:'MIT',content})))
        await v.put('planner',items);await v.put('resources',records)
        const data=await v.workspaceSnapshot()
        const start=performance.now()
        const file=await encodeArchive(await validateWorkspace(data))
        const save=performance.now()-start
        if(file.size<=12000000)throw Error('Expected large archive')
        for(const damaged of [file.slice(0,-1),new Blob([file,'a']),new Blob([file.slice(0,-20),'x',file.slice(-19)])]){
          let rejected=false
          try{await decodeArchive(damaged)}catch{rejected=true}
          if(!rejected)throw Error('Accepted damaged file')
        }
        await v.erase('planner');await v.erase('resources')
        const t=performance.now()
        await v.replaceWorkspace(await v.workspaceSnapshot(),await validateWorkspace(await decodeArchive(file)))
        return [file.size,save,performance.now()-t,(await v.get('planner')).length,(await v.get('resources')).length]
    }""")
    assert result[3:]==[150,30]
    print('Large segmented backup bytes, save ms, restore ms and record counts',result)
    b.close()
