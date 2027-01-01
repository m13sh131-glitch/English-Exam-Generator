"""Run with BROWSERS=chromium,firefox,webkit after installing Playwright browsers."""
from playwright.sync_api import sync_playwright, expect
import os,shutil
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass


def run(browser, name):
    page=browser.new_page(viewport=dict(width=1440,height=1000),reduced_motion='reduce',has_touch=True)
    page.set_default_timeout(16000)
    page.on("pageerror",lambda error:print("Page error",error))
    page.on("requestfailed",lambda r:print("Request error",r.url[:100],r.failure))
    # On WebKit, Playwright's offline switch can reject a module import
    # before dispatching a service-worker fetch. Remove the origin instead.
    with ThreadingHTTPServer(('127.0.0.1',0),Quiet) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            page.goto('http://127.0.0.1:'+str(server.server_port)+'/')
            page.get_by_text('Offline ready',exact=True).wait_for()
            assert page.evaluate("!!navigator.serviceWorker.controller")
            assert page.evaluate("async()=>!!(await caches.match('./teacher/demo.js'))")
        finally:
            server.shutdown()
    if name!='webkit':
        page.context.set_offline(True)
    page.focus('#tryDemo')
    page.keyboard.press('Enter')
    page.wait_for_selector('dialog #learner')
    assert 'Demo-13' in page.inner_text('#reportPrint')
    if os.getenv('CAPTURE'):page.screenshot(path='docs/screens/demo.png')
    page.select_option('#learner','0')
    assert 'Demo-13' not in page.inner_text('#reportPrint')
    page.click('#practice')
    page.locator('#sample form input').first.check()
    page.click('#sample form button')
    assert '/' in page.inner_text('#sample form [role=status]')
    page.keyboard.press('Escape')
    page.wait_for_selector('dialog',state='detached')
    assert page.evaluate("!localStorage.eth5&&!localStorage['eth.classes']")
    page.locator('[data-view="Exam Studio"]').first.click()
    page.wait_for_selector('#build')
    page.keyboard.press('Control+k')
    page.click('#pinTool')
    assert page.locator('.results button').first.inner_text()=='★ Exam Studio'
    page.keyboard.press('Escape')
    page.fill('#count','4')
    page.click('#build')
    page.wait_for_selector('.exam-paper .question')
    source=page.locator('.exam-paper').first.inner_text()
    page.click('#teacherLanguage')
    page.wait_for_selector('html[dir=rtl]')
    assert source==page.locator('.exam-paper').first.inner_text()
    page.click('#blueprint')
    page.wait_for_selector('#weight0')
    # Check only known interface surfaces, excluding teacher content and student work.
    missing=page.evaluate('''()=>[...document.querySelectorAll('nav [data-view],#app button[id],#app label,#app [data-safety]')]
      .flatMap(e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue.trim()))
      .filter(t=>/[a-z]{2}/i.test(t)&&!/[ء-ي]/.test(t))''')
    assert not missing,missing
    if os.getenv('CAPTURE'):page.screenshot(path='docs/screens/blueprint-ar.png')
    for width in [1440,768,360,320]:
        page.set_viewport_size(dict(width=width,height=940))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,'rtl')
    page.click('#teacherLanguage')
    page.wait_for_selector('html[dir=ltr]')
    page.locator('[data-view="Question Bank"]').first.click()
    page.fill('#search','impossiblestring')
    expect(page.locator('#resultCount')).to_contain_text('0 items')
    page.fill('#search','')
    page.wait_for_selector('#results article')
    page.set_viewport_size(dict(width=1280,height=900))
    page.reload()
    page.click('#commands')
    assert page.locator('.results button').first.inner_text()=='★ Exam Studio'
    page.locator('.results button').first.click()
    page.wait_for_selector('#build')
    page.click('#commands')
    page.click('#pinTool')
    assert not page.evaluate("JSON.parse(localStorage['eth.favorites']).includes('Exam Studio')")
    page.reload()
    page.focus('#launchPhonics')
    page.keyboard.press('Enter')
    expect(page.locator('.islet')).to_have_count(28)
    page.locator('[data-world-ph="1"]').tap()
    expect(page.locator('.cardsPh button')).to_have_count(7)
    assert page.locator('.cardsPh button b').first.text_content()=='بَ'
    page.click('#gamesPh')
    expect(page.locator('[data-game]')).to_have_count(20)
    page.click('[data-game="12"]')
    page.click('#stepPen')
    page.click('#leavePh')
    print(name,browser.version,'Arabic map, seven patterns, offline game and handwriting passed')
    print(name,browser.version,'demo, keyboard, offline favorites, search, RTL blueprint widths, content isolation passed')

with sync_playwright() as w:
    for engine in os.getenv('BROWSERS','chromium').split(','):
        opts={}
        if engine=='chromium':opts['executable_path']=os.getenv('CHROMIUM') or shutil.which('chromium')
        if engine=='edge':opts['channel']='msedge'
        b=getattr(w,'chromium' if engine=='edge' else engine).launch(**opts)
        run(b,engine)
        b.close()
