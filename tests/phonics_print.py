from playwright.sync_api import sync_playwright
from docx import Document
from io import BytesIO
import shutil,os,pymupdf
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
 p=b.new_page()
 p.goto('http://127.0.0.1:8137/')
 proof=b.new_page()
 for kind in range(14):
    raw=p.evaluate("""async k=>{
       const {sheet,printPlan}=await import('./kids/phonics-print.js')
       const {html}=await import('./teacher/folio.js')
       return html(printPlan(sheet(k,1,'S7'),k%2))
    }""",kind)
    proof.set_content(raw)
    proof.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
    with pymupdf.open(stream=proof.pdf(prefer_css_page_size=True,tagged=True),filetype='pdf') as pdf:
        assert len(pdf)==1,(kind,len(pdf))
        pg=pdf[0]
        assert len(pg.get_text())>15 and '\ufffd' not in pg.get_text(),kind
        assert all(pg.rect.contains(pymupdf.Rect(w[:4])) for w in pg.get_text('words')),kind
    with p.expect_download(timeout=30000) as d:
        p.evaluate("""async k=>{
           const {sheet}=await import('./kids/phonics-print.js')
           const {arabicWord}=await import('./teacher/exports.js')
           const {zip}=await import('./shared/office.js')
           const {title,rows}=sheet(k,1,'S7')
           await arabicWord(title,rows,k%2,zip)
        }""",kind)
    doc=Document(BytesIO(d.value.path().read_bytes()))
    assert len(doc.paragraphs)>3 and 'w:bidi' in doc._element.xml
    if kind in [2,5,7,8,9,10]:assert len(doc.inline_shapes)>=5
    print(kind,doc.paragraphs[0].text,'1 A4 page and',len(doc.paragraphs),'editable DOCX paragraphs')
 b.close()
