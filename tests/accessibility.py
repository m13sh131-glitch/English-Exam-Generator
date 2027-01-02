"""Additional bilingual axe smoke tests and keyboard-only form access."""
from pathlib import Path
import os
import shutil
from playwright.sync_api import expect, sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    page = browser.new_page(viewport=dict(width=1280,height=960), reduced_motion='reduce')
    page.goto('http://127.0.0.1:8137/')
    page.evaluate(Path('node_modules/axe-core/axe.min.js').read_text()+';true')
    problems = []
    for lang in ['en', 'ar']:
        if lang == 'ar':
            page.click('#teacherLanguage')
            page.wait_for_selector('html[dir=rtl]')
        for view in ['Library','Exam Studio','Backups','Resources','Classroom']:
            page.locator('[data-view="'+view+'"]').first.click()
            if view=='Classroom':
                summary = page.locator('#writtenEditor summary')
                summary.focus()
                page.keyboard.press('Enter')
                page.keyboard.press('Tab')
                expect(page.locator('#writingTitle')).to_be_focused()
                if page.locator("#mixCurrent").count():
                    page.keyboard.press("Tab")
                    expect(page.locator("#mixCurrent")).to_be_focused()
                page.keyboard.press("Tab")
                expect(page.locator("#mixedScript")).to_be_focused()
                page.keyboard.press('Tab')
                expect(page.locator('.responseKind')).to_be_focused()
            page.wait_for_timeout(400)
            issues = page.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',
                values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations
                .map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary])""")
            if issues:
                problems.append((lang,view,issues))
            print(lang,view,issues,flush=True)
    assert not problems, problems
    browser.close()
