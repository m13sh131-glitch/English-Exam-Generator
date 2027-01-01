"""Paired local OCR, host fan-out and workspace timings. Requires Node 24,
npm ci, Chromium, Tesseract eng and the beta.2 Git object. No network service.
"""
import io
import json
import os
from pathlib import Path
import shutil
from statistics import median, quantiles
import subprocess
import tempfile
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from zipfile import ZipFile

from compare import BASE, Static
from playwright.sync_api import sync_playwright

HOST = """
import {room} from './live/host.mjs'
import {EventEmitter} from 'node:events'
import {Readable} from 'node:stream'
import {recognize} from './scripts/ocr.mjs'
import {createCanvas} from '@napi-rs/canvas'
import assert from 'node:assert/strict'

const handle = room('http://127.0.0.1:8138/')
const items = [{question:'Two plus two?', correct:'4', options:['2','3','4','5']}]
const {code}=handle({action:'create', items, seconds:30, teams:false},true)
const seats=Array.from({length:60},(_,i)=>handle({action:'join',nickname:'P'+i,code}))
const pending=seats.map(s=>handle.watch({known:s.revision,token:s.token},new EventEmitter()))
const t=performance.now()
handle({action:'next'},true)
const states=await Promise.all(pending)
const elapsed=performance.now()-t
assert(states.every(s=>s.question && !s.correct && !s.roster))
const traffic=states.reduce((n,s)=>n+Buffer.byteLength(JSON.stringify(s)),0)
handle({action:'end'},true)

const canvas=createCanvas(1100,300),ctx=canvas.getContext('2d')
ctx.fillStyle='white'
ctx.fillRect(0,0,1100,300)
ctx.fillStyle='black'
ctx.font='60px DejaVu Sans'
ctx.fillText('Welcome to school',65,120)
const req=Readable.from([canvas.toBuffer('image/png')])
req.url='/ocr/eng'
req.headers={origin:'http://127.0.0.1:8137','content-type':'image/png'}
const res=new EventEmitter()
res.writeHead=code=>res.status=code
res.setHeader=()=>{}
res.end=body=>res.text=body
const start=performance.now()
await recognize(req,res)
const ocr=performance.now()-start
assert.equal(res.status,200,'Check Tesseract eng installation')
assert.match(res.text,/school/i)
console.log(JSON.stringify({'Host 60 seats':elapsed,'JSON bytes':traffic,'English OCR':ocr}))
"""
WORKSPACE = """async current=>{
  const v=await import('./shared/vault.js')
  const {validateWorkspace}=await import('./teacher/workspace.js')
  const codec=current?await import('./shared/archive.js'):null
  const plan={date:'2026-01-01',group:'',unit:'',objective:'',strategy:'',activity:'',
      homework:'',assessment:'',revision:'',text:'م'.repeat(35000)}
  const original=Array.from({length:150},(_,i)=>({...plan,title:'Lesson '+i}))
  await v.put('planner',original)
  const start=performance.now()
  const data=await validateWorkspace(await v.workspaceSnapshot())
  const file=codec?await codec.encodeArchive(data):new Blob([JSON.stringify(await v.seal(data))])
  const save=performance.now()-start
  if(file.size>12000000||file.size<10500000)throw Error('Bad size')
  await v.erase('planner')
  const t=performance.now()
  const decoded=codec?await codec.decodeArchive(file):await v.verify(v.safeJSON(await file.text()))
  await v.replaceWorkspace(await v.workspaceSnapshot(),await validateWorkspace(decoded))
  const restore=performance.now()-t
  if(JSON.stringify(await v.get('planner'))!==JSON.stringify(original))throw Error('Restore mismatch')
  return {'Save 150 plans':save,'Restore 150 plans':restore,'File bytes':file.size}
}"""
BUDGET = {'Host 60 seats':100, 'English OCR':2000, 'Save 150 plans':3000, 'Restore 150 plans':5000}


def run():
    refs = {'beta.2':BASE, 'beta.3':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()}
    rows = {name:[] for name in refs}
    with tempfile.TemporaryDirectory(dir='.') as folder, sync_playwright() as pw:
        for name, commit in refs.items():
            source = subprocess.check_output(['git', 'archive', '--format=zip', commit])
            with ZipFile(io.BytesIO(source)) as archive:
                archive.extractall(Path(folder)/name)
            (Path(folder)/name/'fixture.html').write_text('<!doctype html><title>Workspace</title>')
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
        with ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory=folder)) as server:
            Thread(target=server.serve_forever,daemon=True).start()
            try:
                for i in range(5):
                    for name in list(refs)[::1 if i%2==0 else -1]:
                        row = json.loads(subprocess.check_output(['node','--input-type=module'],
                            cwd=Path(folder)/name, input=HOST, text=True, timeout=45))
                        page = browser.new_page(service_workers='block')
                        page.goto(f'http://127.0.0.1:{server.server_port}/{name}/fixture.html')
                        row.update(page.evaluate(WORKSPACE,name=='beta.3'))
                        page.close()
                        rows[name].append(row)
                        print(i+1,name,row,flush=True)
            finally:
                server.shutdown()
        browser.close()
    target = Path('artifacts')
    target.mkdir(exist_ok=True)
    (target/'performance-services.json').write_text(json.dumps(dict(refs=refs,rows=rows,budgets=BUDGET),indent=2))
    for key in rows['beta.3'][0]:
        cells = []
        for name in refs:
            values = [r[key] for r in rows[name]]
            q1,mid,q3 = quantiles(values,n=4,method='inclusive')
            cells.append(f'{mid:.2f} [{q1:.2f}, {q3:.2f}]')
        budget = BUDGET.get(key)
        verdict = 'investigate' if budget and median(values)>budget else 'within' if budget else 'size'
        print('|',key,'|',' | '.join(cells),'|',budget or '—','|',verdict,'|')


if __name__ == '__main__':
    run()
