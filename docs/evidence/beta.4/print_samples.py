"""Exercise all 28 letters and 14 resources in color and monochrome."""
from io import BytesIO
import os
from pathlib import Path
import shutil
from zipfile import ZipFile, ZIP_DEFLATED
import pymupdf
from docx import Document
from playwright.sync_api import sync_playwright

out = Path('artifacts/Arabic-Phonics-World-beta.4-print.zip')
with sync_playwright() as pw, ZipFile(out,'w',compression=ZIP_DEFLATED) as z:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    p, proof = b.new_page(), b.new_page()
    p.goto('http://127.0.0.1:8137/?phonics')
    p.wait_for_selector('.islet')
    z.write('docs/ARABIC-PHONICS-AUDIO-AUDIT.md','Review.md')
    z.write('docs/evidence/beta.5/audio-manifest.json','evidence/beta.5/audio-manifest.json')
    z.write('docs/ARABIC-PHONICS-GUIDE.md','ARABIC-PHONICS-GUIDE.md')
    z.write('docs/PRIVACY.md','PRIVACY.md')
    for name in ('map','pond'):
        z.write(f'docs/screens/phonics-{name}.png', f'screens/phonics-{name}.png')
    names = ['poster','seven','letter','short','long','sukun','writing','vocabulary','match',
             'build','flashcards','review','teacher-key','certificate']
    for mode,index,kind in [(mode,i,k) for mode in ['color','mono'] for i in range(28) for k in range(14)]:
        base = f'{mode}/{index+1:02d}/{kind+1:02d}-{names[kind]}'
        mono = mode=='mono'
        params=[kind,index,'________']
        raw,expected = p.evaluate("""async ([args,mono])=>{
            const {sheet,printPlan}=await import('./kids/phonics-print.js')
            const {html}=await import('./teacher/folio.js')
            const material=sheet(...args)
            return [html(printPlan(material,mono)),material.rows.map(r=>r.text)]
        }""",[params,mono])
        proof.set_content(raw)
        proof.evaluate("Promise.all([...document.images].map(img=>img.decode()))")
        proof.evaluate("document.fonts.ready")
        assert proof.evaluate("""()=>[...document.querySelectorAll('.folio section')]
          .every(r=>r.scrollWidth<=r.clientWidth+1 && r.scrollHeight<=r.clientHeight+1)"""),base
        pdf=proof.pdf(prefer_css_page_size=True,tagged=True,print_background=True)
        with pymupdf.open(stream=pdf,filetype='pdf') as doc:
            page=doc[0]
            assert len(doc)==1 and 594<page.rect.width<597 and 840<page.rect.height<844
            assert len(page.get_text())>15 and '\ufffd' not in page.get_text()
            assert all(page.rect.contains(pymupdf.Rect(w[:4])) for w in page.get_text('words'))
            assert 'StructTreeRoot' in doc.xref_object(doc.pdf_catalog())
        with p.expect_download(timeout=30000) as download:
            p.evaluate("""async ([args,mono])=>{
                const {sheet}=await import('./kids/phonics-print.js')
                const {arabicWord}=await import('./teacher/exports.js')
                const {zip}=await import('./shared/office.js')
                const {title,rows}=sheet(...args)
                await arabicWord(title,rows,mono,zip)
            }""",[params,mono])
        raw=download.value.path().read_bytes()
        word=Document(BytesIO(raw))
        assert 'w:bidi' in word._element.xml
        lines=[para.text.strip() for para in word.paragraphs]
        assert all(any(text.strip() in line for line in lines) for text in expected), (base,lines)
        z.writestr(base+'.pdf',pdf)
        z.writestr(base+'.docx',raw)
        print(base,'passed')
    b.close()
with ZipFile(out) as archive:
    assert archive.testzip() is None
    assert sum(n.endswith('.pdf') for n in archive.namelist()) == 784
    assert sum(n.endswith('.docx') for n in archive.namelist()) == 784
    print('784 tagged A4 PDFs and 784 editable Word files passed')
