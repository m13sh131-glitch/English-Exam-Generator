"""Run under an isolated offline profile with two already-open tabs."""
import os, shutil
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    context = browser.new_context()
    owner, other = context.new_page(), context.new_page()
    for tab in (owner, other):
        tab.goto('http://127.0.0.1:8137/')
        tab.get_by_text('Offline ready', exact=True).wait_for()
    context.set_offline(True)
    other.on('dialog', lambda d: d.accept())
    other.locator('[data-view="Classroom"]').first.click()
    other.click('#writtenEditor summary')
    other.fill('#writingTitle', 'Retain my work')
    other.fill('.writtenPrompt', 'Name a fruit.')
    other.fill('.writtenKey', 'Apple or another fruit')
    # Stop after the legacy writes, before the IndexedDB commit. Leave the
    # transaction marker for the other tab to observe, as after a crash.
    owner.evaluate("""async()=>{
      const v=await import('./shared/vault.js')
      const before=await v.workspaceSnapshot(), after=structuredClone(before)
      after.local.eth5='[]'
      const del=IDBObjectStore.prototype.delete, remove=Storage.prototype.removeItem
      IDBObjectStore.prototype.delete=function(k){
        if(k==='restore.journal.1')throw Error('Interrupted commit')
        return del.call(this,k)
      }
      Storage.prototype.removeItem=function(k){
        if(k==='eth5')throw Error('Interrupted rollback')
        return remove.call(this,k)
      }
      try{await v.replaceWorkspace(before,after)}
      catch(e){if(!localStorage.getItem(v.marker))throw e}
      finally{Storage.prototype.removeItem=remove; IDBObjectStore.prototype.delete=del}
      if(!localStorage.getItem(v.marker))throw Error('Missing recovery marker')
    }""")
    other.click('#saveWritten')
    assert other.evaluate("localStorage.getItem('eth.classes')") is None, 'Gradebook changed during interrupted restore'
    expect(other.locator('#writingMessage')).to_contain_text('restore')
    expect(other.locator('.writtenKey')).to_have_value('Apple or another fruit')
    assert other.evaluate("""async()=>{
      const {savedList}=await import('./shared/storage.js')
      const {record}=await import('./kids/progress.js')
      const v=await import('./shared/vault.js')
      for(const key of ['eth5','eth.games']){
        const list=savedList(key,()=>true)
        try{await list.replace([{}]);return false}catch(err){if(!/restore/.test(err.message))throw err}
      }
      if(await record('example',1,1,1))return false
      try{await v.workspaceSnapshot();return false}catch(err){if(!/restore/.test(err.message))throw err}
      return localStorage.eth5==='[]'&&!localStorage['eth.games']&&!localStorage['eth.v7.progress']
    }""")
    owner.reload()
    owner.wait_for_selector('.grades')
    assert owner.evaluate("!localStorage['eth.restore.pending'] && !localStorage.eth5")
    other.click('#saveWritten')
    expect(other.locator('#writtenEdition')).to_be_visible()
    assert other.evaluate("async()=>!(await(await import('./shared/vault.js')).get('writtenDraft:'))")
    expect(other.locator('#work')).to_contain_text('Retain my work')
    print('Interrupted restore blocked four legacy writers and a partial snapshot. Recovery and draft retry passed.')
    # Inject a legacy client's update between the first baseline check and
    # publication of the marker. The competing value must never be reverted.
    assert owner.evaluate("""async()=>{
      const v=await import('./shared/vault.js')
      const before=await v.workspaceSnapshot(), after=structuredClone(before)
      const newer=JSON.parse(before.local['eth.classes'])
      newer[0].title='Competition draft'
      const raw=JSON.stringify(newer)
      after.local['eth.classes']=null
      const set=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,value){
        if(k===v.marker)set.call(this,'eth.classes',raw)
        return set.call(this,k,value)
      }
      try{await v.replaceWorkspace(before,after);return false}
      catch(error){
        if(!error.message.includes('Workspace changed'))throw error
        return !localStorage.getItem(v.marker) && localStorage['eth.classes']===raw
      }finally{Storage.prototype.setItem=set}
    }""")
    print('Interleaved gradebook change at marker publication preserved the competing row and cleared the marker.')
    browser.close()
