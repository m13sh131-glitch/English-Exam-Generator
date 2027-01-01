"""Render exported Hub HTML locally with installed Chromium and Playwright."""
import argparse, os, shutil
from pathlib import Path

def render(browser, raw):
    if len(raw)>32*1024*1024 or not raw.startswith(b'<!doctype html>'):
        raise ValueError('Select a Hub HTML document under 32 MiB.')
    context=browser.new_context(java_script_enabled=False,service_workers='block',offline=True)
    try:
        context.route('**/*',lambda route:route.abort())
        page=context.new_page()
        page.set_content(raw.decode('utf-8'),timeout=20000)
        if not 1<=page.locator('.folio').count()<=112:
            raise ValueError('Expected a paginated Hub document.')
        return page.pdf(prefer_css_page_size=True,print_background=True,tagged=True,outline=True)
    finally:
        context.close()

if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path)
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    with args.source.open('rb') as src:
        raw=src.read(32*1024*1024+1)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
        result=render(browser,raw)
        browser.close()
    with args.output.open('xb') as out:
        out.write(result)
