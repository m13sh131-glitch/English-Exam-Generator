"""Private phonics snapshots are optional, versioned and conflict checked."""
import os, shutil, json
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    c = b.new_context(reduced_motion='reduce')
    p = c.new_page()
    p.set_default_timeout(15000)
    prompts = []
    allow = False
    def answer(d):
        prompts.append(d.message)
        d.accept() if allow else d.dismiss()
    p.on('dialog',answer)
    p.goto('http://127.0.0.1:8137/')
    p.get_by_text('Offline ready',exact=True).wait_for()
    c.set_offline(True)
    p.locator('[data-view="Backups"]').first.click()
    def download():
        with p.expect_download() as f:
            p.click('#saveWorkspace')
        return f.value.path().read_bytes()
    old = download()
    assert 'phonics' not in json.loads(old)['data']['records']
    p.evaluate("""async()=>{
        const v=await import('./shared/vault.js')
        const clip=(await import('./assets/phonics-audio.js')).default['1-0']
        await v.put('phonics',{version:1,profiles:[{code:'A7',letters:{},log:[]}],
          clips:{'1-0':{source:'Fixture',license:'Test',approved:false,type:'audio/mpeg',data:clip}},
          cards:[],plans:[],assigned:[1,2],settings:{volume:0.7,level:2,pause:2,rate:1,repeats:1}})
    }""")
    p.click('#saveWorkspace')
    status = p.locator('#backupStatus')
    expect(status).to_contain_text('cancelled')
    assert 'Learner profiles 1' in prompts[-1] and 'Teacher recordings 1' in prompts[-1]
    allow = True
    current = download()
    school = json.loads(current)['data']['records']['phonics']
    assert school['data']['profiles'][0]['code']=='A7'
    def inspect(data):
        p.set_input_files('#workspaceFile',dict(name='workspace.json',mimeType='application/json',buffer=data))
    inspect(current.replace(b'A7"',b'B8"'))
    expect(status).to_contain_text('Damaged')
    expect(p.locator('#restoreWorkspace')).to_be_hidden()
    def replace():
        with p.expect_navigation(),p.expect_download():
            p.click('#restoreWorkspace')
        p.wait_for_selector('.grades')
        p.locator('[data-view="Backups"]').first.click()
    def saved():
        return p.evaluate("import('./shared/vault.js').then(v=>v.get('phonics'))")
    inspect(old)
    expect(status).to_contain_text('will be preserved')
    replace()
    assert saved()==school['data']
    inspect(current)
    expect(status).to_contain_text('Teacher recordings 1')
    p.evaluate("""async()=>{
        const v=await import('./shared/vault.js')
        const school=await v.get('phonics')
        school.assigned=[3]
        await v.put('phonics',school)
    }""")
    with p.expect_download():
        p.click('#restoreWorkspace')
    expect(status).to_contain_text('Workspace changed')
    assert saved()['assigned']==[3]
    inspect(current)
    expect(status).to_contain_text('Teacher recordings 1')
    replace()
    assert saved()==school['data']
    p.evaluate("""async()=>{
        const v=await import('./shared/vault.js')
        const {validateWorkspace}=await import('./teacher/workspace.js')
        const {encodeArchive,decodeArchive}=await import('./shared/archive.js')
        const data=await v.workspaceSnapshot()
        const invalid=structuredClone(data)
        invalid.records.phonics.data.profiles[0].code='<unsafe>'
        invalid.records.phonics=await v.seal(invalid.records.phonics.data)
        let rejected=false
        try{await validateWorkspace(invalid)}catch{rejected=true}
        if(!rejected)throw Error('Accepted invalid re-sealed phonics data')
        // Two independent large values force the segmented path without inflating localStorage.
        const sample={title:'Sample',date:'2027-01-03',text:'a'.repeat(41000)}
        const list=Array.from({length:150},(_,i)=>({...sample,title:'Lesson '+i}))
        data.records.planner=await v.seal(list)
        data.records.resources=await v.seal(Array(40).fill('b'.repeat(150000)))
        for(const include of [true,false]){
            if(!include)delete data.records.phonics
            const blob=await encodeArchive(data)
            if(!blob.type.includes('octet-stream'))throw Error('Expected segmented archive')
            const decoded=await decodeArchive(blob)
            if(!!decoded.records.phonics!==include)throw Error('Segment mismatch')
            // Only restore the realistic records. The other two are transport padding.
            decoded.records.resources=decoded.records.planner=null
            await v.replaceWorkspace(await v.workspaceSnapshot(),await validateWorkspace(decoded))
            if((await v.get('phonics')).profiles[0].code!=='A7')throw Error('Lost profile')
        }
    }""")
    b.close()
    print('Private phonics disclosure, old/new JSON and segmented backups, invalid data and stale restore passed')
