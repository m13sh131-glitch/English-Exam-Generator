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
    with tempfile.TemporaryDirectory() as folder:
        async with async_playwright() as pw:
            await interrupt_and_restart(pw, folder)


async def interrupt_and_restart(pw, folder):
    executable = os.getenv('CHROMIUM') or shutil.which('chromium')
    full_crash = os.getenv('CRASH_BROWSER') == '1'
    ctx = await pw.chromium.launch_persistent_context(folder, executable_path=executable)
    page = await ctx.new_page()
    await page.goto(URL)
    await page.get_by_text('Offline ready', exact=True).wait_for()
    await ctx.set_offline(True)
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
          const until=performance.now()+20000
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
        await asyncio.sleep(7)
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
    assert marker and (legacy == '[]' or (full_crash and legacy is None))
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
    print(f'Chromium {target} terminated mid-restore. Verified partial data, then recovered original state on cold offline restart.')
    await ctx.close()


if __name__ == '__main__':
    asyncio.run(run())
