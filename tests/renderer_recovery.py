"""Terminate a disposable renderer during a restore by default.
Set CRASH_BROWSER=1 to terminate the entire disposable Chromium instance.
Both paths require Chromium CDP. Never attach to an existing profile.
"""
import asyncio
import os
import shutil
import tempfile
from playwright.async_api import async_playwright, Error

URL = 'http://127.0.0.1:8137/'


async def run():
    # A browser crash can discard *both* unflushed localStorage writes.
    # Validate that case too, but never count it as a partial restore.
    async with async_playwright() as pw:
        for delay in (7, 16):
            with tempfile.TemporaryDirectory() as folder:
                if await interrupt_and_restart(pw, folder, delay):
                    return
    raise AssertionError('No durable partial restore observed in either profile')


async def interrupt_and_restart(pw, folder, delay):
    executable = os.getenv('CHROMIUM') or shutil.which('chromium')
    full_crash = os.getenv('CRASH_BROWSER') == '1'
    ctx = await pw.chromium.launch_persistent_context(folder, executable_path=executable)
    page = await ctx.new_page()
    await page.goto(URL)
    await page.get_by_text('Offline ready', exact=True).wait_for()
    await ctx.set_offline(True)
    # Chromium may reopen the crashed tab before we inspect the journal.
    # Use a script-free cached document as the writer so even a restored tab
    # cannot run teacher startup and repair the profile ahead of the assertion.
    await page.goto(URL+'style.css?v=8')
    devtools = await ctx.new_cdp_session(page)
    checkpoint, terminated = asyncio.Event(), asyncio.Event()

    def observe(message):
        if message.text == 'Between legacy and IDB':
            checkpoint.set()

    page.on('console', observe)
    if full_crash:
        ctx.on('close', lambda _: terminated.set())
    else:
        page.on('crash', lambda _: terminated.set())
    # Pause the transaction inside the callback after the legacy write.
    # A bounded timeout aborts if the test cannot trigger termination.
    await page.evaluate("""async()=>{
      const v=await import('./shared/vault.js')
      await v.put('planner',[{title:'Before'}])
      const before=await v.workspaceSnapshot(),after=structuredClone(before)
      after.local.eth5='[]'
      after.records.planner=null
      const del=IDBObjectStore.prototype.delete
      IDBObjectStore.prototype.delete=function(k){
        if(k==='restore.journal.1'){
          console.log('Between legacy and IDB')
          const until=performance.now()+35000
          // Hold the transaction open with pending IDB work while
          // leaving the renderer free to process the crash command.
          const hold=()=>{
            if(performance.now()>=until)return this.transaction.abort()
            const request=this.get(k)
            request.onsuccess=hold
            return request
          }
          return hold()
        }
        return del.call(this,k)
      }
      window.pending=v.replaceWorkspace(before,after)
    }""")
    await asyncio.wait_for(checkpoint.wait(), 8)
    if full_crash:
        assert await page.evaluate("localStorage.eth5==='[]' && !!localStorage['eth.restore.pending']")
        # The storage service can persist the marker before the mutation.
        await asyncio.sleep(delay)
        assert await page.evaluate("localStorage.eth5==='[]' && !!localStorage['eth.restore.pending']")
    try:
        command = 'Browser.crash' if full_crash else 'Page.crash'
        await asyncio.wait_for(devtools.send(command), 6)
    except (Error, asyncio.TimeoutError):
        pass
    await asyncio.wait_for(terminated.wait(), 4)
    if full_crash:
        ctx = await pw.chromium.launch_persistent_context(folder, executable_path=executable, offline=True)
    # Inspect the actual persisted partial transaction before running the
    # teacher startup script. Cached style.css has no application script.
    fresh = await ctx.new_page()
    await fresh.goto(URL+'style.css?v=8')
    legacy, marker = await fresh.evaluate("[localStorage.eth5, Boolean(localStorage['eth.restore.pending'])]")
    print("Interrupted legacy value and marker", legacy, marker)
    assert (legacy == '[]' and marker) or (full_crash and legacy is None)
    # Inspect the actual journal, without running Hub startup or importing
    # code from a stale client. A clean-looking profile is not proof of rollback.
    async def journal():
        return await fresh.evaluate("""()=>new Promise((resolve,reject)=>{
          const req=indexedDB.open('eth.workspace')
          req.onerror=()=>reject(req.error)
          req.onsuccess=()=>{
            const db=req.result
            const read=db.transaction('records').objectStore('records').get('restore.journal.1')
            read.onsuccess=()=>{db.close();resolve(read.result || null)}
            read.onerror=()=>{db.close();reject(read.error)}
          }
        })""")
    row = await journal()
    assert row and row['before']['eth5'] is None and row['after']['eth5']=='[]'
    if marker:
        assert row['id'] == await fresh.evaluate("localStorage['eth.restore.pending']")
    if not full_crash:
        await ctx.close()
        ctx = await pw.chromium.launch_persistent_context(folder, executable_path=executable, offline=True)
        fresh = await ctx.new_page()
    await fresh.goto(URL)
    await fresh.wait_for_selector('.grades')
    assert await fresh.evaluate("""async()=>{
      const v=await import('./shared/vault.js')
      return !localStorage.eth5 && !localStorage.getItem(v.marker)
        && (await v.get('planner'))[0].title==='Before'
    }""")
    target = 'browser' if full_crash else 'renderer'
    if marker:
        assert await journal() is None
        print(f'Chromium {target} terminated mid-restore. Verified matching journal, cold offline rollback and journal cleanup.')
    else:
        print('Both local writes were unflushed. Prior state survived. Retrying for a durable partial restore.')
    await ctx.close()
    return marker


if __name__ == '__main__':
    asyncio.run(run())
