"""Use the local server on 8137, Playwright and Chromium. Disposable profiles."""
import json
import os
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"))
    print(browser.version)
    for width, height in [(1366, 960), (390, 844)]:
        p = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="no-preference")
        p.goto("http://127.0.0.1:8137/?phonics")
        p.wait_for_selector(".islet")
        print("Map", width, p.evaluate("performance.now()"), "ms from navigation")
        p.click('[data-world-ph="1"]')
        p.click('[data-sound="1-w1"]')
        p.evaluate("document.fonts.ready")
        data = p.evaluate("""async()=>{
            const times=[]
            for(let i=0;i<=90;i++) times.push(await new Promise(requestAnimationFrame))
            const gaps=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b)
            return {frames:gaps.length,medianMs:gaps[44],p95Ms:gaps[85],
              over50ms:gaps.filter(x=>x>50).length,
              heapBytes:performance.memory?.usedJSHeapSize,
              encodedSubresourceBytes:performance.getEntriesByType('resource')
                .reduce((sum,e)=>sum+e.encodedBodySize,0)}
        }""")
        print(json.dumps(data))
        p.close()
    browser.close()
