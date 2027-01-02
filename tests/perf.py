import os
from playwright.sync_api import sync_playwright
from statistics import median
import shutil
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'))
 rows=[]
 for i in range(7):
  c=b.new_context(service_workers="block")
  p=c.new_page()
  p.goto('http://127.0.0.1:8137/')
  p.wait_for_selector('.grades .shelf')
  rows.append(p.evaluate('''()=>[performance.getEntriesByType('navigation')[0].loadEventEnd,performance.getEntriesByType("resource").reduce((n,r)=>n+r.encodedBodySize,0),performance.memory.usedJSHeapSize]'''))
  c.close()
 print(b.version,rows, list(map(median,zip(*rows))))
