import assert from 'node:assert/strict'
import fs from 'node:fs'
import 'fake-indexeddb/auto'
import {commitLegacy, currentLegacy} from './shared/vault.js'
import {generate} from './engine.js'
import {bank} from './bank.js'
import {makePDF} from './pdf.js'
import {createCanvas,loadImage,DOMMatrix,Path2D,ImageData} from '@napi-rs/canvas'
const nodes={}, storage=new Map()
function node(id){return nodes[id]??={id,classList:{toggle(){}},insertAdjacentHTML(){},append(){},innerHTML:'',value:'',style:{}}}
const downloads={}
Object.assign(globalThis,{DOMMatrix,Path2D,ImageData,window:{scrollTo(){}},location:{search:'',protocol:'http:',href:'http://localhost/'},localStorage:{getItem(k){return storage.get(k)??null},setItem(k,v){storage.set(k,String(v))}},document:{addEventListener(){},getElementById:node,body:node('body'),createElement:t=>t==='canvas'?createCanvas(1000,1414):{querySelectorAll(){return []},querySelector(){return {}},click(){downloads[this.download]=this.href},remove(){}}}})
const original=URL.createObjectURL
URL.createObjectURL=blob=>blob
const code=fs.readFileSync('app.js','utf8').replace(/from '\.\//g,"from '"+new URL('./',import.meta.url).href).replaceAll("import('./", "import('" + new URL('./', import.meta.url).href).replaceAll('import.meta.url',JSON.stringify(import.meta.url))
const api=await import('data:text/javascript;base64,'+Buffer.from(code+'\nexport {sheet,scanner,record,analytics,classroom,student,sourceLab,listening,projection};export function use(c){items=c.items;meta={grade:9,title:c.title};active=c;classes=[c]}').toString('base64')).catch(e=>{console.log(e.message);process.exit(1)})
const c={items:generate(bank.filter(q=>q.source==='Editorial practice v5.1'),40),id:crypto.randomUUID(),title:'Assessment',audio:'',rows:[]}
api.use(c);api.classroom();await node('send').onclick({currentTarget:node('send')})
const task=JSON.parse(await downloads[Object.keys(downloads)[0]].text())
assert(!task.questions.some(q=>'correct' in q));api.student();await node('task').onchange({target:{files:[{size:100,text:async()=>JSON.stringify(task)}]}})
assert(node('take').innerHTML.includes('Download responses'))
// initialize below
const im=api.sheet(c),ctx=im.getContext('2d')
for(let i=0;i<40;i++){ctx.beginPath();ctx.arc(165+445*Math.floor(i/20)+78*(i%4),321+i%20*49,14,0,Math.PI*2);ctx.fill()}
globalThis.createImageBitmap=async()=>loadImage(im.toBuffer('image/jpeg'))
const cv=createCanvas(1000,1414)
Object.assign(node("scan"),{getContext:()=>cv.getContext('2d'),getBoundingClientRect:()=>({left:0,top:0,width:1000,height:1414})})
// Rebind to a real raster surface for the scanner.
nodes.scan=cv;cv.getBoundingClientRect=()=>({left:0,top:0,width:1000,height:1414})
api.scanner();await node('photo').onchange({target:{files:[{}]}})
for(const [clientX,clientY] of [[60,60],[940,60],[940,1354],[60,1354]])cv.onclick({clientX,clientY})
const answers=[...node('marks').innerHTML.matchAll(/value="(-?\d+)" selected/g)].map(m=>+m[1])
assert.deepEqual(answers,Array.from({length:40},(_,i)=>i%4))
await api.record(c,'P1',answers,'Paper');await assert.rejects(()=>api.record(c,'P1',answers,'Mobile'))
await api.record(c,'S1',answers.map(()=>0),'Mobile');api.analytics()
// An out-of-date renderer can report the same stale bytes twice. The IDB
// comparison must stop that overwrite, even without browser Web Locks.
const saved = storage.get('eth.classes')
assert.equal(JSON.parse(saved)[0].rows.length, 2)
storage.set('eth.classes','[]')
await assert.rejects(commitLegacy('eth.classes', '[]', '[{}]'), /another tab/)
assert.equal(storage.get('eth.classes'), '[]')
storage.set('eth.classes', saved)
assert.equal(await currentLegacy('eth.classes'),saved)
console.log('Gradebook revision guard rejected stale localStorage with no Web Locks')
await node('excel').onclick({currentTarget:node('excel')})
fs.writeFileSync('test-results.xlsx',Buffer.from(await downloads['Class-results.xlsx'].arrayBuffer()))
api.listening();api.sourceLab();node('source').value='The children discovered beautiful flowers along the mountain trail. Their teacher explained the different colors.'
await node('offline').onclick({currentTarget:node('offline')})
const pdf=await import('./reader.js');pdf.GlobalWorkerOptions.workerSrc=new URL('./worker.js',import.meta.url).href
const doc=await pdf.getDocument({data:new TextEncoder().encode(makePDF(c.items,{grade:9,title:'Lesson',model:'A'})),isEvalSupported:false}).promise
assert((await (await doc.getPage(1)).getTextContent()).items.some(x=>x.str.includes('School Name')))
console.log('Task round trip, 40 JPEG marks, duplicate rejection, workbook export, PDF extraction passed')
process.exit(0)
