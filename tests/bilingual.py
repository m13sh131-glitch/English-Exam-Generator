"""Requires loopback OCR server and local Tesseract eng and ara files."""
from playwright.sync_api import sync_playwright
import os, shutil, base64

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    page=browser.new_page()
    page.on('dialog',lambda dialog:dialog.accept())
    page.goto('http://127.0.0.1:8137/')
    page.locator('[data-view="Source Lab"]').first.click()
    png=base64.b64decode(page.evaluate("""()=>{
      const canvas=document.createElement('canvas')
      canvas.width=1100;canvas.height=300
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='white';ctx.fillRect(0,0,1100,300)
      ctx.fillStyle='black';ctx.font='60px DejaVu Sans'
      ctx.fillText('Welcome to school',65,100)
      ctx.fillText('مرحبا بكم في المدرسة',65,220)
      return canvas.toDataURL().split(',')[1]
    }"""))
    page.select_option('#ocrLang','eng+ara')
    page.set_input_files('#doc',dict(name='class.png',mimeType='image/png',buffer=png))
    page.locator("#statusLab").filter(has_text="Check the text").wait_for(timeout=12000)
    text=page.input_value('#source')
    caption=page.inner_text('#sourcePreviews')
    print(text,caption)
    assert 'school' in text and 'المدرسة' in text and '/ 100' in caption
    assert page.locator('#sourcePreviews canvas').count()==1
    huge=bytearray(png)
    huge[16:20]=(13000).to_bytes(4,'big')
    page.set_input_files('#doc',dict(name='bad.png',mimeType='image/png',buffer=bytes(huge)))
    page.locator("#statusLab").filter(has_text="megapixels").wait_for(timeout=6000)
    assert page.input_value('#source')==text
    browser.close()
