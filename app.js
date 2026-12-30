import {downloadPDF} from './pdf.js';import {bank} from './bank.js';import {generate,validate,escape as e,shuffle} from './engine.js';
const $=id=>document.getElementById(id), app=$('app');const letters='ABCD';let grade=1,view='Library',items=[],meta={},page=0,answers={},quizDone=false;let saved=[];try{saved=JSON.parse(localStorage.getItem('eth5')||'[]')}catch{};const colors=['#287d83','#4267a0','#875c9b','#b76b35','#427b61','#365a8c'];const stage=g=>g<=6?'Elementary School':g<=9?'Middle School':'High School';const pool=()=>bank.filter(q=>q.grade===grade&&validate(q));const categories=()=>[...new Set(pool().map(q=>q.category))];const options=()=>'<option value="all">All categories</option>'+categories().map(c=>`<option>${e(c)}</option>`).join('');const icon=(path)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;const paths=['M5 3h10l4 4v14H5z M8 12h8 M8 16h8','M8 4H5v17h14V4h-3 M8 3h8v4H8z M8 12l2 2 5-5','M3 5h5v15H3z M10 5h5v15h-5z M17 5h4v15h-4z','M3 4h8v16H3z M13 4h8v16h-8z'];function toast(s){$('toast').textContent=s;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',3000)}function nav(){ $('nav').innerHTML=['Library','Exam Studio','Source Lab','Listening','Classroom','Scanner','Analytics','Student','Quiz','Question Bank','Saved Exams','About'].map(n=>`<button data-view="${n}" class="${view===n?'active':''}">${n}</button>`).join('') }function show(v){view=v;nav();$('crumb').textContent=v;$('heading').textContent=v==='Library'?'Curriculum library':v;window.scrollTo(0,0);if(window.speechSynthesis) speechSynthesis.cancel();({'Source Lab':sourceLab,Listening:listening,Classroom:classroom,Scanner:scanner,Analytics:analytics,Student:student,Library:library,Grade:gradeView,'Exam Studio':studio,Quiz:quiz,'Question Bank':questionBank,'Saved Exams':savedView,About:about,Books:books}[v]||library)()}
function library(){app.innerHTML=`<div class="hero"><div><div class="eyebrow" style="color:#a8d8d5">ENGLISH TEACHER HUB / V6 BETA</div><h2>Build better assessments.</h2><p>Plan, create and review English practice in one workspace.</p></div><div><strong style="font-size:32px">12</strong><br>Grade levels</div></div><p class="muted">General English practice library. Curriculum alignment is not yet verified.</p>`+[1,7,10].map((start,i)=>`<h2 class="section">${stage(start)}</h2><div class="grid">${Array.from({length:i===0?6:3},(_,j)=>{let g=start+j;return `<button class="card grade" data-grade="${g}"><div class="cover" style="background:${colors[(g-1)%6]}"><small>ENGLISH / PRACTICE SERIES</small><b>${String(g).padStart(2,'0')}</b><small>TEACHER EDITION</small></div><strong>Grade ${g}</strong><span class="muted">${bank.filter(q=>q.grade===g).length} practice items</span></button>`}).join('')}</div>`).join('')}
function gradeView(){app.innerHTML=`<button data-view="Library">← All grades</button><h2 class="section">Grade ${grade} · ${stage(grade)}</h2><p class="muted">${pool().length} valid practice items · General English</p><div class="grid services">${[['Exam Studio','Build and edit printable assessments'],['Quiz','Interactive practice and scoring'],['Question Bank','Search, filter and inspect items'],['Books','Official resource portal'],['Saved Exams','Open your saved assessments']].map(([n,d],i)=>`<button class="card service" data-view="${n}">${icon(paths[i%4])}${n}<span>${d}</span></button>`).join('')}</div>`}
function gradeSelect(){return `<select id="gradeSelect">${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${grade===i+1?'selected':''}>Grade ${i+1}</option>`).join('')}</select>`}function studio(){if(items.length&&meta.grade!==grade){items=[];meta={}}app.innerHTML=`<div class="studio"><div class="panel no-print"><h2>Assessment settings</h2><div class="formgrid"><label>Grade${gradeSelect()}</label><label>Category<select id="cat">${options()}</select></label><label>School<input id="school" value="${e(meta.school||'')}"></label><label>Teacher<input id="teacher" value="${e(meta.teacher||'')}"></label><label>Title<input id="title" value="${e(meta.title||'English Language Exam')}"></label><label>Term<select id="term"><option>First Term</option><option>Second Term</option><option>Third Term</option></select></label><label>Model<select id="model"><option>A</option><option>B</option><option>C</option><option>D</option></select></label><label>Questions<input id="count" type="number" min="1" max="100" value="20"></label><label>Answer distribution<select id="mode"><option value="ordered">A B C D</option><option value="balanced">Balanced random</option></select></label><label>Questions per page<select id="per"><option>20</option><option>15</option><option>10</option></select></label></div><div class="toolbar"><button class="primary" id="build">Generate new exam</button><button id="save">Save exam</button></div><details><summary>Edit questions</summary><div id="editor"></div></details></div><div><div class="toolbar no-print"><button id="print">Download PDF</button><button id="key">Download answer key PDF</button><button class="primary" data-view="Classroom">Use in class</button><button id="docx">Download DOCX</button></div><div id="preview" class="paperwrap"><p>Generate an exam to preview it.</p></div></div></div>`;if(items.length && meta.grade!==grade){items=[];meta={}}if(items.length){renderPaper();for(const k of ["term","model","per"])$(k).value=meta[k];$("count").value=items.length}$('build').onclick=()=>{try{const cat=$('cat').value;if(meta.audio&&!confirm('Replace the listening activity with questions from the bank?'))return;let candidates=pool().filter(q=>cat==='all'||q.category===cat);const reviewed=candidates.filter(q=>q.source==='Editorial practice v5.1');if(grade===9&&reviewed.length>=Number($('count').value))candidates=reviewed;items=generate(candidates,Number($('count').value),$('mode').value);meta=Object.fromEntries(['school','teacher','title','term','model','per'].map(k=>[k,$(k).value]));meta.grade=grade;renderPaper()}catch(err){toast(err.message)}};$('save').onclick=()=>{if(!items.length)return toast('Generate an exam first.');saved.unshift({items:structuredClone(items),meta:{...meta},date:new Date().toISOString()});try{localStorage.setItem('eth5',JSON.stringify(saved));toast('Exam saved on this device.')}catch{toast('Storage unavailable.')}};$('print').onclick=()=>printExam(false);$('key').onclick=()=>printExam(true);$('docx').onclick=()=>{if(items.length)downloadDocx();else toast('Generate an exam first.')}}
function renderPaper(){let per=Number(meta.per)||20,total=Math.ceil(items.length/per);$('preview').innerHTML=Array.from({length:total},(_,p)=>`<article class="paper exam-paper"><div class="frame"><div class="paperhead"><div><strong>${e(meta.school||'School Name')}</strong><br>English Department<br>${e(meta.term||'First Term')}</div><div class="score">SCORE<br>____ / ${items.length}</div></div><h2>${e(meta.title)}</h2><p class="center">Grade ${meta.grade} · Model ${e(meta.model)} · ${items.length} marks</p><div class="student">Student Name: ___________________________<br>Class: ____________ &nbsp; Date: ____________<br>Teacher: ${e(meta.teacher||'________________')}</div><div class="instruction">Choose the correct answer. (1 mark each)</div>${items.slice(p*per,p*per+per).map((q,j)=>`<div class="question"><p><strong>${p*per+j+1}.</strong> ${e(q.question)}</p><div class="options">${q.options.map((o,k)=>`<span>◯ ${letters[k]}. ${e(o)}</span>`).join('')}</div></div>`).join('')}<div class="paperfooter"><span>English Teacher Hub</span><span>Page ${p+1} of ${total}</span></div></div></article>`).join('')+`<article class="paper key-paper" hidden><div class="frame"><h2>Answer Key</h2><p>${e(meta.title)} · Grade ${meta.grade} · Model ${e(meta.model)}</p>${items.map((q,i)=>`<div>${i+1}. ${letters[q.options.indexOf(q.correct)]} — ${e(q.correct)}</div>`).join('')}</div></article>`;$('editor').innerHTML=items.map((q,i)=>`<div class="editrow"><label>Question ${i+1}<textarea data-edit="${i}">${e(q.question)}</textarea></label><div class="toolbar"><button data-replace="${i}">Replace</button><button data-remove="${i}">Remove</button></div></div>`).join('')}
function printExam(key){if(!items.length)return toast('Generate an exam first.');downloadPDF(items,meta,key)}
function questionBank(){app.innerHTML=`<div class="panel"><div class="formgrid"><label>Grade${gradeSelect()}</label><label>Category<select id="filter">${options()}</select></label><label>Search<input id="search" placeholder="Search questions"></label></div><p id="resultCount" class="muted"></p><div id="results"></div><div class="toolbar"><button id="prev">Previous</button><button id="next">Next</button></div></div>`;page=0;function render(){let q=pool().filter(q=>($('filter').value==='all'||q.category===$('filter').value)&&q.question.toLowerCase().includes($('search').value.toLowerCase()));page=Math.max(0,Math.min(page,Math.ceil(q.length/20)-1));$('resultCount').textContent=`${q.length} items · Page ${page+1} of ${Math.max(1,Math.ceil(q.length/20))}`;$('results').innerHTML=q.slice(page*20,page*20+20).map(x=>`<article class="bankrow"><span class="tag">${e(x.category)} · ${e(x.source)}</span><p>${e(x.question)}</p><details><summary>Show answer</summary>${e(x.correct)}</details></article>`).join('');$('prev').disabled=page===0;$('next').disabled=(page+1)*20>=q.length}$('search').oninput=$('filter').onchange=()=>{page=0;render()};$('prev').onclick=()=>{page--;render()};$('next').onclick=()=>{page++;render()};render()}
function quiz(){app.innerHTML=`<div class="panel"><div class="formgrid"><label>Grade${gradeSelect()}</label><label>Category<select id="qcat">${options()}</select></label><label>Questions<input id="qcount" type="number" min="1" max="30" value="10"></label></div><div class="toolbar"><button class="primary" id="start">Start quiz</button></div><div id="quizbody"></div></div>`;$('start').onclick=()=>{try{let c=$('qcat').value;window.quizItems=generate(pool().filter(q=>c==='all'||q.category===c),Number($('qcount').value),'balanced');answers={};quizDone=false;renderQuiz()}catch(err){toast(err.message)}}}function renderQuiz(){let qs=window.quizItems;$('quizbody').innerHTML=qs.map((q,i)=>`<div class="bankrow"><strong>${i+1}. ${e(q.question)}</strong>${q.options.map((o,j)=>`<button class="quizopt ${answers[i]===j?'selected':''}" data-answer="${i},${j}" ${quizDone?'disabled':''}>${letters[j]}. ${e(o)}</button>`).join('')}${quizDone?`<p>Correct answer: ${e(q.correct)}</p>`:''}</div>`).join('')+(quizDone?`<h2>Score: ${qs.filter((q,i)=>q.options[answers[i]]===q.correct).length} / ${qs.length}</h2>`:'<button class="primary" id="finish">Submit answers</button>');if(!quizDone)$('finish').onclick=()=>{quizDone=true;renderQuiz()}}
function savedView(){app.innerHTML=`<div class="panel"><h2>Saved on this device</h2>${saved.length?saved.map((s,i)=>`<div class="bankrow"><strong>${e(s.meta.title)}</strong><p>Grade ${s.meta.grade} · ${s.items.length} questions</p><button data-open="${i}">Open</button> <button data-delete="${i}">Delete</button></div>`).join(''):'<p>No saved exams yet.</p>'}</div>`}function books(){app.innerHTML=`<div class="panel"><h2>Grade ${grade} resources</h2><p>Official book editions and direct download links have not yet been verified. Use the official education portal to locate the current student book and workbook.</p><a href="https://ien.edu.sa/" target="_blank" rel="noopener">Open iEN education portal ↗</a></div>`}function about(){app.innerHTML=`<div class="panel"><h2>About this release</h2><p>English Teacher Hub is a browser-based, open-source assessment workspace. No account is required.</p><p>${bank.length} practice items include 5,984 legacy template items and 64 editorial items. These are not verified against Saudi curriculum editions. Repeated patterns are retained and labelled.</p><p>Exams are stored locally. No student data is transmitted by this application.</p><a href="https://github.com/m13sh131-glitch/English-Exam-Generator">Source repository</a></div>`}
// Uncompressed ZIP (OOXML package) with CRC32, no external dependencies.
function zip(files){let enc=new TextEncoder(),parts=[],central=[],offset=0;const u=(n,b)=>Array.from({length:b},(_,i)=>(n>>>8*i)&255);for(let [name,text] of Object.entries(files)){let n=enc.encode(name),d=enc.encode(text),crc=~0;for(let x of d){crc^=x;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}crc=(~crc)>>>0;let local=new Uint8Array([80,75,3,4,...u(20,2),...u(0,2),...u(0,2),...u(0,4),...u(crc,4),...u(d.length,4),...u(d.length,4),...u(n.length,2),0,0,...n]);parts.push(local,d);central.push(new Uint8Array([80,75,1,2,...u(20,2),...u(20,2),...u(0,2),...u(0,2),...u(0,4),...u(crc,4),...u(d.length,4),...u(d.length,4),...u(n.length,2),...u(0,2),...u(0,2),...u(0,2),...u(0,2),...u(0,4),...u(offset,4),...n]));offset+=local.length+d.length}let size=central.reduce((s,x)=>s+x.length,0);return new Blob([...parts,...central,new Uint8Array([80,75,5,6,0,0,0,0,...u(central.length,2),...u(central.length,2),...u(size,4),...u(offset,4),0,0])],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}
function downloadDocx(){const para=(s,b=false)=>`<w:p><w:r>${b?'<w:rPr><w:b/></w:rPr>':''}<w:t xml:space="preserve">${e(s)}</w:t></w:r></w:p>`;let content=para(meta.school||'School Name',true)+para(meta.title,true)+para(`Grade ${meta.grade} | Model ${meta.model} | ${items.length} marks`)+para('Student Name: ____________________   Class: __________')+para('Choose the correct answer.',true)+items.map((q,i)=>para(`${i+1}. ${q.question}`,true)+para(q.options.map((o,j)=>`${letters[j]}. ${o}`).join('     '))).join('');let blob=zip({'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>','word/document.xml':`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${content}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="900" w:right="900" w:bottom="900" w:left="900"/></w:sectPr></w:body></w:document>`});let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='English-Exam.docx';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
document.addEventListener('click',ev=>{let b=ev.target.closest('button');if(!b)return;let d=b.dataset;if(d.view)show(d.view);if(d.grade){grade=Number(d.grade);show('Grade')}if(d.answer){let [i,j]=d.answer.split(',').map(Number);answers[i]=j;renderQuiz()}if(d.replace!==undefined){let i=Number(d.replace),q=shuffle(pool().filter(q=>!items.some(x=>x.id===q.id)))[0];if(q){let pos=items[i].options.indexOf(items[i].correct),o=shuffle(q.options.filter(x=>x!==q.correct));o.splice(pos,0,q.correct);items[i]={...q,options:o};renderPaper()}}if(d.remove!==undefined){if(items.length<=1)return toast('Keep at least one question.');items.splice(Number(d.remove),1);renderPaper()}if(d.open!==undefined){let s=saved[Number(d.open)];items=structuredClone(s.items);meta={...s.meta};grade=meta.grade;show('Exam Studio')}if(d.delete!==undefined){saved.splice(Number(d.delete),1);try{localStorage.setItem('eth5',JSON.stringify(saved))}catch{}savedView()}});document.addEventListener('change',ev=>{if(ev.target.id==='gradeSelect'){grade=Number(ev.target.value);show(view)}if(ev.target.dataset.edit!==undefined){items[Number(ev.target.dataset.edit)].question=ev.target.value;renderPaper()}});$('theme').onclick=()=>document.body.classList.toggle('dark');

if(!Uint8Array.prototype.toHex)Object.defineProperty(Uint8Array.prototype,'toHex',{value:function(){return Array.from(this,b=>b.toString(16).padStart(2,'0')).join('')}})
// Classroom activities keep the answer key on the teacher device.
const readLocal=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
let classes=readLocal('eth.classes',[]),active=classes[0]
const uid=()=>crypto.randomUUID()
const saveClasses=()=>{try{localStorage.setItem('eth.classes',JSON.stringify(classes));return true}catch{toast('Storage full or blocked. Changes are temporary.');return false}}
function file(name,data,type='application/json'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
const button=(id,t)=>'<button class="primary" id="'+id+'">'+t+'</button>'
function panel(title,html){app.innerHTML='<section class="panel"><h2>'+e(title)+'</h2>'+html+'</section>'}
function run(id,fn){$(id).onclick=async ev=>{const b=ev.currentTarget;b.disabled=true;try{await fn()}catch(err){toast(err.message)}finally{b.disabled=false}}}
function choose(refresh){
 if(!active){panel('No class activity yet','<button data-view="Classroom">Create a class activity</button>');return false}
 app.innerHTML='<section class="panel"><label>Class activity<select id="activity">'+classes.map((c,i)=>'<option value="'+i+'" '+(active===c?'selected':'')+'>'+e(c.title)+' · '+c.id.slice(0,8)+'</option>').join('')+'</select></label></section><section class="panel" id="work"></section>'
 $('activity').onchange=()=>{active=classes[+$('activity').value];refresh()};return true
}
function classroom(){
 choose(classroom)
 if(!active)app.innerHTML=''
 app.insertAdjacentHTML('afterbegin','<section class="panel"><h2>Start a class activity</h2>'+(items.length?'<label>Activity title<input id="ct" maxlength="80" value="'+e(meta.title)+'"></label>'+button('publishClass','Use current exam · '+items.length+' questions'):'<button data-view="Exam Studio">Build an exam</button>')+' <button data-view="Listening">Listening lesson</button> <button data-view="Source Lab">From a document</button></section>')
 if(items.length)run('publishClass',()=>{
 if(items.length>100||!items.every(validate))throw Error('Use 1–100 complete questions.')
 const c={id:uid(),title:$('ct').value.trim()||'English assessment',items:structuredClone(items),audio:meta.audio||'',rows:[]}
 classes.unshift(c);active=c;saveClasses();classroom()})
 if(!active)return
 const c=active
 $('work').innerHTML='<h2>'+e(c.title)+'</h2><p>'+c.items.length+' questions · '+c.rows.length+' results · '+c.id.slice(0,8)+'</p><div class="toolbar">'+button('send','Download student task')+'<button data-view="Scanner">Paper scanner</button><button data-view="Analytics">Results</button></div><p>Send the task file and student link to your class. Students return a response file for grading. Keep the teacher browser data until all responses are graded.</p><label>Student link<input readonly id="link"></label><label>Import student responses<input type="file" multiple id="receive" accept=".json"></label><div role="status" id="report"></div><details><summary>Manage activity</summary><button id="deleteClass">Delete activity and results</button></details>'
 $('link').value=(location.protocol==='file:'||location.hostname==='127.0.0.1')?'https://m13sh131-glitch.github.io/English-Exam-Generator/?student':location.href.split(/[?#]/)[0]+'?student'
 run('send',()=>file('Task-'+c.id.slice(0,8)+'.json',JSON.stringify({type:'task6',id:c.id,title:c.title,audio:c.audio,questions:c.items.map(({question,options})=>({question,options}))})))
 $('receive').onchange=async ev=>{const reports=[];for(const f of ev.target.files){try{const r=await jsonFile(f);if(r.type!=='response6'||r.id!==c.id)throw Error('Wrong activity');record(c,r.code,r.answers,'Mobile');reports.push(f.name+' accepted')}catch(err){reports.push(f.name+' — '+err.message)}}$('report').textContent=reports.join(' · ')}
 run('deleteClass',()=>{if(confirm('Permanently delete this activity and all its results?')){classes=classes.filter(x=>x!==c);active=classes[0];saveClasses();classroom()}})
}
async function jsonFile(f){if(!f||f.size>1500000)throw Error('Choose a JSON file under 1.5 MB.');return JSON.parse(await f.text())}
const validCode=s=>typeof s==='string'&&/^[a-z0-9_-]{1,32}$/i.test(s)
function record(c,code,answers,source){
 if(!validCode(code)||!Array.isArray(answers)||answers.length!==c.items.length||!answers.every(x=>Number.isInteger(x)&&x>=-1&&x<4))throw Error('Check student code and responses.')
 if(c.rows.some(r=>r.code.toLowerCase()===code.toLowerCase()))throw Error('Duplicate student code')
 c.rows.push({code,answers,source});if(!saveClasses()){c.rows.pop();throw Error('Could not save. Export previous results and free space.')}
}
function voiceBox(){return '<div class="toolbar"><button id="speak">▶ Play</button><button id="stopVoice">Stop</button><label>Speed<select id="rate"><option>0.75</option><option selected>1</option><option>1.25</option></select></label></div><p id="voiceState" role="status"></p>'}
function voices(get){
 run('speak',()=>{if(!window.speechSynthesis)throw Error('Speech is unavailable on this device.')
 const text=get().trim();if(!text)throw Error('Enter a listening script.')
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=+$('rate').value
 const local=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));if(local)u.voice=local
 const state=$('voiceState');state.textContent='Starting audio…';u.onstart=()=>state.textContent='Playing';u.onend=()=>state.textContent='Finished';u.onerror=()=>state.textContent='Playback stopped or voice unavailable.';speechSynthesis.speak(u)})
 run('stopVoice',()=>window.speechSynthesis?.cancel())
}
function student(){
 panel('Open your assignment','<label>Task file<input type="file" id="task" accept=".json"></label><p>Use the file your teacher sent you. Your answers stay on this device until you send your response file.</p><div id="take"></div>')
 $('task').onchange=async ev=>{try{
 const t=await jsonFile(ev.target.files[0]);if(t.type!=='task6'||typeof t.title!=='string'||typeof t.audio!=='string'||t.audio.length>4000||typeof t.id!=='string'||!/^[a-f0-9-]{36}$/.test(t.id)||!Array.isArray(t.questions)||!t.questions.length||t.questions.length>100||!t.questions.every(q=>typeof q.question==='string'&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(o=>typeof o==='string')))throw Error('Invalid task file.')
 $('take').innerHTML='<h2>'+e(t.title)+'</h2><label>Student code (letters, numbers, - or _)<input id="code" maxlength="32"></label>'+(t.audio?voiceBox():'')+'<progress id="progress" value="0" max="'+t.questions.length+'"></progress>'+t.questions.map((q,i)=>'<fieldset><legend>'+(i+1)+'. '+e(q.question)+'</legend>'+q.options.map((o,j)=>'<label class="choice"><input type="radio" name="a'+i+'" value="'+j+'">'+letters[j]+'. '+e(o)+'</label>').join('')+'</fieldset>').join('')+button('submitFile','Download responses')+'<p>Send the downloaded response file back to your teacher.</p>'
 if(t.audio)voices(()=>t.audio)
 $('take').onchange=()=>$('progress').value=document.querySelectorAll('#take :checked').length
 run('submitFile',()=>{const code=$('code').value.trim();if(!validCode(code))throw Error('Enter a valid student code.')
 const answers=t.questions.map((_,i)=>Number(document.querySelector('[name=a'+i+']:checked')?.value??-1))
 if(answers.includes(-1)&&!confirm('Submit with unanswered questions?'))return
 file('Response-'+code+'.json',JSON.stringify({type:'response6',id:t.id,answers,code}))})
 }catch(err){$('take').textContent=err.message}}
}
function analytics(){
 if(!choose(analytics))return
 const c=active,n=c.items.length,rows=c.rows,key=c.items.map(q=>q.options.indexOf(q.correct))
 const hits=rows.map(r=>r.answers.map((a,i)=>+(a===key[i]))),scores=hits.map(h=>h.reduce((a,b)=>a+b,0))
 if(!rows.length){$('work').innerHTML='<h2>No responses yet</h2><button data-view="Classroom">Import responses</button> <button data-view="Scanner">Scan paper</button>';return}
 const percent=x=>Math.round(x*100)+'%'
 const stats=c.items.map((q,i)=>({i,q,right:hits.filter(h=>h[i]).length,blank:rows.filter(r=>r.answers[i]===-1).length})).sort((a,b)=>a.right-b.right)
 $('work').innerHTML='<div class="grid">'+[['Submissions',rows.length],['Class average',percent(scores.reduce((a,b)=>a+b,0)/rows.length/n)],['Highest score',Math.max(...scores)+' / '+n]].map(([l,v])=>'<div class="card">'+l+'<strong class="stat">'+v+'</strong></div>').join('')+'<div class="toolbar">'+button('excel','Excel workbook')+'<button data-view="Classroom">Add responses</button></div><details><summary>Student scores</summary>'+rows.map((r,i)=>'<p>'+e(r.code)+' · '+r.source+' · '+scores[i]+' / '+n+' <button data-drop="'+i+'">Remove</button></p>').join('')+'</details><h2 class="section">Questions by difficulty</h2>'+stats.map(({i,q,right,blank})=>'<div class="bankrow"><b>Q'+(i+1)+' · '+e(q.category)+'</b><p>'+e(q.question)+'</p><progress value="'+right+'" max="'+rows.length+'"></progress>'+percent(right/rows.length)+' correct · '+blank+' blank</div>').join('')
 $('work').onclick=ev=>{const i=ev.target.dataset.drop;if(i!==undefined&&confirm('Remove this student response?')){rows.splice(+i,1);saveClasses();analytics()}}
 run('excel',()=>workbook([[['Code','Method','Score','Out of',...key.map((_,i)=>'Q'+(i+1))],...rows.map((r,i)=>[r.code,r.source,scores[i],n,...r.answers.map(a=>letters[a]||'-')])],[['Question','Skill','Prompt','Key','Correct','Blank','Attempts'],...stats.map(({i,q,right,blank})=>[i+1,q.category,q.question,letters[key[i]],right,blank,rows.length])]]))
}
function workbook(tables){
 const ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',main=ns+'spreadsheetml/2006/main'
 const relations=rs=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+rs.map(([type,path],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+type+'" Target="'+path+'"/>').join('')+'</Relationships>'
 const files={'[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+['workbook','worksheets/sheet1','worksheets/sheet2'].map((p,i)=>'<Override PartName="/xl/'+p+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+(i?'worksheet':'sheet.main')+'+xml"/>').join('')+'</Types>',
 '_rels/.rels':relations([['officeDocument','xl/workbook.xml']]),'xl/_rels/workbook.xml.rels':relations([['worksheet','worksheets/sheet1.xml'],['worksheet','worksheets/sheet2.xml']]),
 'xl/workbook.xml':'<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="Scores" sheetId="1" r:id="rId1"/><sheet name="Questions" sheetId="2" r:id="rId2"/></sheets></workbook>'}
 tables.forEach((t,i)=>files['xl/worksheets/sheet'+(i+1)+'.xml']='<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="2" width="19" customWidth="1"/><col min="3" max="3" width="'+(i?72:12)+'" customWidth="1"/></cols><sheetData>'+t.map(r=>'<row>'+r.map(x=>typeof x==='number'?'<c><v>'+x+'</v></c>':'<c t="inlineStr"><is><t>'+e(x)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>')
 file('Class-results.xlsx',zip(files),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
}
const sample='On Monday, a group of students measured the temperature in two parts of the school garden. The shaded area was five degrees cooler than the sunny path. They repeated the experiment on Friday and found the same difference. The students suggested planting trees beside the path to give visitors more shade.'
function listening(){draft(true)}
function sourceLab(){draft(false)}
function draft(audio){
 panel(audio?'Listening studio':'Create from a lesson','<div class="formgrid"><label>Grade'+gradeSelect()+'</label><label>Title<input id="lesson" value="'+(audio?'Listening comprehension':'Reading practice')+'"></label></div>'+(audio?'':'<label>Upload a text-based PDF or TXT file<input id="doc" type="file" accept=".pdf,.txt"></label>')+'<label>'+(audio?'Listening script':'Source text')+'<textarea id="source" rows="7" maxlength="'+(audio?4000:60000)+'">'+sample+'</textarea></label>'+(audio?voiceBox():'')+'<div class="toolbar">'+button('offline','Draft gap-fill questions')+(audio?'':'<button id="ai">Generate with AI</button>')+'<button id="manual">Add question</button></div><p class="muted" id="statusLab">Review all options and select one correct answer before use.'+(audio?' Speech uses device voices.':' AI requires the optional local server.')+'</p><div id="drafts"></div>'+button('use','Use reviewed questions'))
 const box=$('drafts')
 $('source').oninput=()=>{$('statusLab').textContent='Script changed. Review or remove any questions based on earlier text.'}
 function add(q={question:'',options:['','','',''],correct:null}){
 const el=document.createElement('fieldset');el.className='card'
 el.innerHTML='<label>Question<input maxlength="320" value="'+e(q.question)+'"></label>'+q.options.map((o,i)=>'<label class="choice"><input aria-label="Correct '+letters[i]+'" type="radio" name="'+(el.id||'x')+'" '+(o===q.correct?'checked':'')+'>'+letters[i]+'<input type="text" maxlength="120" value="'+e(o)+'"></label>').join('')+'<button>Remove</button>'
 const group=uid();el.querySelectorAll('[type=radio]').forEach(x=>x.name=group);el.querySelector('button').onclick=()=>el.remove();box.append(el)
 }
 if(audio){voices(()=>$('source').value);add({question:'Why did the students recommend planting trees?',options:['To measure rainfall','To widen the path','To provide shade','To grow fruit'],correct:'To provide shade'})}
 else{
 $('doc').onchange=async ev=>{try{const f=ev.target.files[0];if(!f||f.size>16000000)throw Error('Choose a file under 16 MB.')
 let text='';$('statusLab').textContent='Reading document…'
 if(/\.txt$/i.test(f.name))text=await f.text();else{
 const pdf=await import('./reader.js');pdf.GlobalWorkerOptions.workerSrc=new URL('./worker.js',import.meta.url).href
 const doc=await pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise
 try{for(let i=1;i<=Math.min(100,doc.numPages)&&text.length<60000;i++){const p=await doc.getPage(i);text+=(await p.getTextContent()).items.map(x=>x.str).join(' ')+'\n'}}finally{await doc.destroy()}}
 $('source').value=text.slice(0,60000);box.replaceChildren();$('statusLab').textContent=text.trim()?'Review extracted text. Limit: first 100 pages or 60,000 characters.':'No selectable text. Paste the lesson instead.'
 }catch(err){$('statusLab').textContent=err.message}}
 run('ai',async()=>{
 if(location.hostname!=='127.0.0.1'||location.port!=='8137')throw Error('Run the optional AI server on your PC. See README.')
 if(!confirm('Send up to 12,000 characters to OpenAI? Remove personal details first. API charges may apply.'))return
 const r=await fetch('/api/draft',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:$('source').value.slice(0,12000),grade})})
 if(!r.ok)throw Error('AI unavailable. Check server settings.')
 const data=await r.json();data.forEach(add)})
 }
 run('manual',()=>add())
 run('offline',()=>{
 const text=$('source').value,words=[...new Set((text.toLowerCase().match(/[a-z]{5,}/g)||[]))]
 if(words.length<4)throw Error('Use a longer passage.')
 const used=new Set()
 for(const s of text.split(/(?<=[.!?])\s+/)){if(s.length<24||s.length>310)continue
 const word=shuffle(s.match(/\b[a-z]{5,}\b/g)||[]).find(w=>!used.has(w));if(!word)continue
 used.add(word);add({question:s.replace(new RegExp('\\b'+word+'\\b'),'_____'),options:shuffle([word,...shuffle(words.filter(w=>w!==word)).slice(0,3)]),correct:word});if(used.size===12)break}
 if(!used.size)throw Error('Add complete English sentences or draft manually.')})
 run('use',()=>{
 const qs=[...box.children].map(el=>{const options=[...el.querySelectorAll('[type=text]')].map(x=>x.value.trim());const idx=[...el.querySelectorAll('[type=radio]')].findIndex(r=>r.checked);return {id:uid(),grade,question:el.querySelector('input').value.trim(),options,correct:options[idx],category:audio?'Listening':'Reading'}})
 if(!qs.length||qs.length>100||qs.some(q=>!validate(q)||q.options.some(x=>!x)))throw Error('Check each question, four unique choices and correct answer.')
 items=qs;meta={title:$('lesson').value,grade,term:'First Term',per:'15',model:'A',audio:audio?$('source').value:''};show('Exam Studio')})
}
// Registration points map the sheet plane into camera coordinates.
function projection([a,b,c,d]){
 const x=b.x-c.x,y=b.y-c.y,u=d.x-c.x,v=d.y-c.y
 const dx=a.x-b.x+c.x-d.x,dy=a.y-b.y+c.y-d.y,det=x*v-u*y
 if(Math.abs(det)<1000)throw Error('Select all four corners again.')
 const g=(dx*v-u*dy)/det,h=(x*dy-dx*y)/det
 return (X,Y)=>{const s=(X-60)/880,t=(Y-60)/1294
 return ['x','y'].map(k=>(a[k]+s*((1+g)*b[k]-a[k])+t*((1+h)*d[k]-a[k]))/(1+g*s+h*t))}
}
function bubble(i,j){return [165+445*Math.floor(i/20)+j*78,321+(i%20)*49]}
function sheet(c){
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1414
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1000,1414);ctx.fillStyle='#102435'
 for(const x of [60,940])for(const y of [60,1354])ctx.fillRect(x-18,y-18,36,36)
 ctx.font='bold 28px Arial';ctx.fillText('English Teacher Hub   /   Answer sheet',105,73)
 ctx.font='bold 22px Arial';ctx.fillText(c.title,85,130,655);ctx.fillText(c.id.slice(0,8),765,130)
 ctx.font='20px Arial';ctx.fillText('Student code  ___________________      Class  __________      Date  __________',85,184)
 ctx.fillText('Fill one circle completely in dark ink. Keep all four square markers visible.',85,237)
 ctx.lineWidth=2
 c.items.forEach((q,i)=>{for(let j=0;j<4;j++){const [x,y]=bubble(i,j);ctx.textAlign='center'
 if(i%20===0)ctx.fillText(letters[j],x,285)
 if(!j)ctx.fillText(String(i+1),x-72,y+7)
 ctx.beginPath();ctx.arc(x,y,15,0,2*Math.PI);ctx.stroke()}})
 ctx.font='17px Arial';ctx.fillText('English Teacher Hub    /    '+c.items.length+' questions    /    '+c.id.slice(0,8),500,1360)
 return canvas
}
function scanner(){
 if(!choose(scanner))return
 const c=active,w=$('work')
 if(c.items.length>40){w.textContent='Choose an activity with 1–40 questions.';return}
 w.innerHTML='<h2>Scan a paper response</h2><p>Print the matching sheet at A4 size. Check activity code <b>'+c.id.slice(0,8)+'</b> on each photo.</p>'+button('blank','Download blank sheet')+'<label>Take or choose a photo<input type="file" accept="image/*" id="photo"></label><p id="guide" role="status"></p><canvas hidden id="scan"></canvas><button hidden id="reset">Reset corners</button><div id="marks"></div>'
 run('blank',()=>sheet(c).toBlob(b=>file('Sheet-'+c.id.slice(0,8)+'.png',b,'image/png')))
 const cv=$('scan'),ctx=cv.getContext('2d',{willReadFrequently:true}),guide=$('guide'),marks=$('marks')
 let points=[],img
 function reset(){points=[];ctx.drawImage(img,0,0,cv.width,cv.height);marks.innerHTML='';guide.textContent='Tap the center of the top left black square.'}
 $('photo').onchange=async ev=>{try{img=await createImageBitmap(ev.target.files[0]);const scale=Math.min(1,2200/Math.max(img.width,img.height));cv.width=img.width*scale;cv.height=img.height*scale;cv.hidden=$('reset').hidden=false;reset()}catch{guide.textContent='Use a clear JPEG or PNG.'}}
 $('reset').onclick=reset
 cv.onclick=ev=>{
 if(points.length>=4)return
 const r=cv.getBoundingClientRect(),x=(ev.clientX-r.left)*cv.width/r.width,y=(ev.clientY-r.top)*cv.height/r.height
 points.push({x,y});ctx.fillStyle='#00b8ac';ctx.fillRect(x-5,y-5,10,10)
 if(points.length<4){guide.textContent='Tap the '+['','top right','bottom right','bottom left'][points.length]+' square.';return}
 try{
 if(points.some((a,i)=>{const b=points[(i+1)%4],d=points[(i+2)%4];return (b.x-a.x)*(d.y-a.y)-(b.y-a.y)*(d.x-a.x)<1000}))throw Error('Corner order is incorrect. Reset and tap clockwise.')
 const map=projection(points),pixels=ctx.getImageData(0,0,cv.width,cv.height).data
 const light=(x,y)=>{const [a,b]=map(x,y).map(Math.round);const i=4*(b*cv.width+a);return (pixels[i]+pixels[i+1]+pixels[i+2])/3}
 const answers=c.items.map((q,i)=>{
 const values=[0,1,2,3].map(j=>{const [x,y]=bubble(i,j);let total=0,paper=0
 for(let a=-6;a<=6;a+=3)for(let b=-6;b<=6;b+=3){total+=light(x+a,y+b);paper+=light(x+a+31,y+b)}
 return 1-total/Math.max(1,paper)})
 const best=Math.max(...values),j=values.indexOf(best),ok=best>.54&&values.filter(v=>v>.24).length===1
 const [x,y]=map(...bubble(i,ok?j:0));ctx.strokeStyle=ok?'#0bbe82':'#ef6735';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,cv.width*.017,0,7);ctx.stroke()
 return ok?j:-2})
 guide.textContent='Review every selection against the photo. Orange indicates a row to check.'
 marks.innerHTML='<label>Student code<input id="paperCode" maxlength="32"></label><div class="review">'+answers.map((a,i)=>'<label class="'+(a===-2?'warn':'')+'">Q'+(i+1)+'<select>'+['Check','Blank','A','B','C','D'].map((v,j)=>'<option value="'+(j-2)+'" '+(a===j-2?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'</div><label class="choice"><input type="checkbox" id="reviewed">I checked the activity code and all answers.</label>'+button('gradePaper','Save reviewed result')
 run('gradePaper',()=>{const result=[...marks.querySelectorAll('select')].map(x=>+x.value)
 if(result.includes(-2)||!$('reviewed').checked)throw Error('Review all rows and confirm first.')
 record(c,$('paperCode').value.trim(),result,'Paper');const score=c.items.filter((q,i)=>q.correct===q.options[result[i]]).length
 scanner();toast('Saved · '+score+' / '+result.length)})
 }catch(err){guide.textContent=err.message}}
}
const pupil=new URLSearchParams(location.search).has('student')
document.body.classList.toggle('pupil',pupil)
show(pupil?'Student':'Library')
if(pupil&&location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./student-sw.js').catch(()=>{})
