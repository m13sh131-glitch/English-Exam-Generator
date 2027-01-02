"""Exercise the Hub's 100-item layout limit offline. Run against loopback port 8137."""
from pathlib import Path
import os, re, shutil
from zipfile import ZipFile
from playwright.sync_api import sync_playwright
from docx import Document
import pymupdf

out=Path('artifacts')
out.mkdir(exist_ok=True)
def compact(text):
    return re.sub(r'\s+','',text)

with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    c=b.new_context()
    p=c.new_page()
    p.goto('http://127.0.0.1:8137/')
    p.get_by_text('Offline ready',exact=True).wait_for()
    c.set_offline(True)
    # Cover the longest reading prompts and every spelling target in this grade.
    entries=p.evaluate("""async()=>{
      const {available}=await import('./shared/content.js')
      const {generate}=await import('./engine.js')
      const {makeTask}=await import('./student/task.js')
      const list=available(12)
      const spelling=list.filter(q=>q.category==='Spelling')
      const long=list.filter(q=>q.category==='Reading' && q.source.includes('template')).sort((a,b)=>b.question.length-a.question.length)
      let seed=69
      const items=generate([...spelling,...long.slice(0,100-spelling.length)],100,'balanced',()=>((seed=seed*16807%2147483647)/2147483647))
      const task=makeTask({items}).questions
      if(task.some(q=>'correct' in q||'explanation' in q))throw Error('Answer disclosure')
      window.paper=items
      return items.map(({question,explanation})=>[question,explanation])
    }""")
    assert len(entries)==len(set(x[0] for x in entries))==100
    def export(fmt):
        with p.expect_download(timeout=120000) as download:
            p.evaluate("""async fmt=>{
              const {appliedLayout}=await import('./teacher/design.js')
              const {zip}=await import('./shared/office.js')
              await appliedLayout(window.paper,{title:'Layout verification sample',grade:12},null,fmt,false,zip)
            }""",fmt)
        return download.value.path()
    doc=export('docx')
    Document(doc)
    from xml.etree import ElementTree
    with ZipFile(doc) as z:
        word=''.join(ElementTree.fromstring(z.read('word/document.xml')).itertext())
    proof=c.new_page()
    proof.set_content(export('html').read_text())
    proof.evaluate('document.fonts.ready')
    text_file=out/'layout-100.pdf'
    proof.pdf(path=str(text_file),prefer_css_page_size=True,print_background=True,tagged=True)
    visual=export('pdf')
    def inspect(label,text):
        body=compact(text)
        for i,(question,note) in enumerate(entries):
            assert compact(question) in body,(label,i,question)
            assert compact(note) not in body,(label,i,'private explanation')
        print(label,'100 complete stems, no private explanations')
    inspect('DOCX',word)
    with pymupdf.open(text_file) as native, pymupdf.open(visual,filetype='pdf') as fallback:
        print('Native pages',len(native),'visual pages',len(fallback))
        assert len(native)==len(fallback) and len(native)>1
        for page in native:
            assert 593<page.rect.width<597 and 840<page.rect.height<844
            assert all(page.rect.contains(pymupdf.Rect(*word[:4])) for word in page.get_text('words'))
        inspect('Tagged PDF',' '.join(page.get_text() for page in native))
        inspect('Visual PDF',' '.join(page.get_text() for page in fallback))
    with ZipFile(out/'English-Teacher-Hub-8.0.0-beta.4-layout.zip','w',compression=8) as z:
        z.write(text_file,'selectable.pdf')
        z.write(visual,'visual.pdf')
        z.write(doc,'editable.docx')
        z.writestr('Readme.txt','Long paper layout stress test with 100 practice items. Not a recommended examination or a reviewed curriculum resource.\n')
    b.close()
