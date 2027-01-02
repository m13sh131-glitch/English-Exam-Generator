"""Upgrade an isolated, populated V7 profile at the same origin as the beta web ZIP."""
import io
import json
import os
import shutil
import subprocess
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

BASELINE = 'e63f151cce6b18744bce6ac07818c8d1791d41b6'
KEYS = ['eth5', 'eth.classes', 'eth.games', 'eth.v7.progress']


class Static(SimpleHTTPRequestHandler):
    def do_GET(self):
        # A browser may preconnect before the server switches versions.
        self.directory = str(self.server.root)
        super().do_GET()

    def end_headers(self):
        # The two unzipped workers can have identical filesystem timestamps.
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass


def exercise(browser, server, new_root):
    origin = f'http://127.0.0.1:{server.server_port}/'
    context = browser.new_context(viewport={'width': 1440, 'height': 960})
    errors = []
    context.on('weberror', lambda event: errors.append(str(event.error)))
    context.on('dialog', lambda dialog: dialog.accept())
    page = context.new_page()

    def wait(expr):
        # The shipped CSP disallows the eval used by Playwright wait_for_function.
        for _ in range(300):
            if page.evaluate(expr):
                return
            page.wait_for_timeout(100)
        raise AssertionError((expr, errors))

    def nav(view):
        page.locator(f'[data-view="{view}"]').first.click()

    def read():
        return page.evaluate('keys => Object.fromEntries(keys.map(k => [k,localStorage.getItem(k)]))', KEYS)

    def download(selector):
        with page.expect_download() as event:
            page.click(selector)
        return event.value.path().read_bytes()

    def upload(selector, raw):
        page.set_input_files(selector, dict(name='fixture.json', mimeType='application/json', buffer=raw))

    page.goto(origin)
    wait('navigator.serviceWorker.controller !== null')
    nav('Exam Studio')
    page.select_option('#gradeSelect', '9')
    page.select_option('#cat', 'Illustrated')
    page.fill('#count', '4')
    page.click('#build')
    page.click('#save')
    items = json.loads(read()['eth5'])[0]['items']
    assert len(items) == 4 and all(q['image'] for q in items)
    page.click('#convert')
    page.select_option('#format', 'race')
    page.click('#saveGame')
    nav('Classroom')
    page.click('#publishClass')
    task = download('#send')
    page.goto(origin + '?student')
    upload('#task', task)
    page.fill('#code', 'S-7')
    for i, question in enumerate(items):
        index = question['options'].index(question['correct'])
        page.check(f'[name="a{i}"][value="{index}"]')
    response = download('#submitFile')
    page.goto(origin)
    nav('Classroom')
    upload('#receive', response)
    wait("document.querySelector('#report').textContent.includes('accepted')")
    nav('Analytics')
    assert '100%' in page.inner_text('#work')
    page.evaluate("""async () => {
        const {record} = await import('./kids/progress.js')
        record('ar-find', 3, 4, 1)
    }""")
    before = read()
    assert all(json.loads(value) for value in before.values())
    assert json.loads(before['eth.classes'])[0]['id'] == json.loads(task)['id']
    assert page.evaluate("async () => (await caches.keys()).some(k=>k.startsWith('eth-v7:'))")
    print('Created a V7 illustrated exam, saved game, graded task and practice history')

    # Switch the server contents without changing the origin or clearing the profile.
    server.root = new_root
    page.evaluate('async () => { await (await navigator.serviceWorker.ready).update() }')
    wait('async () => Boolean((await navigator.serviceWorker.ready).waiting)')
    page.close()
    page = context.new_page()
    page.goto(origin)
    page.wait_for_selector('#teacherLanguage')
    wait("""async () => {
        const names = await caches.keys()
        return names.some(k=>k.startsWith('eth-v8:')) && !names.some(k=>k.startsWith('eth-v7:'))
    }""")
    assert read() == before, 'First launch modified legacy records'
    nav('Classroom')
    assert json.loads(download('#send')) == json.loads(task)
    nav('Analytics')
    assert '100%' in page.inner_text('#work')
    nav('Saved Exams')
    page.click('[data-open="0"]')
    assert page.locator('.exam-paper img').count() == len(items)
    nav('Backups')
    backup = download('#saveWorkspace')
    assert json.loads(backup)['data']['local'] == before
    print('Same-origin upgrade retained four legacy stores and the student task')

    # Only this temporary Chromium context is touched. Reopen to discard in-memory state.
    page.evaluate('keys => keys.forEach(k => localStorage.removeItem(k))', KEYS)
    context.set_offline(True)
    page.reload()
    assert not any(read().values())
    nav('Backups')
    upload('#workspaceFile', backup)
    page.wait_for_selector('#restoreWorkspace')
    with page.expect_navigation():
        previous = download('#restoreWorkspace')
    assert all(v is None for v in json.loads(previous)['data']['local'].values())
    assert read() == before, 'Offline restore modified legacy records'
    nav('Analytics')
    assert '100%' in page.inner_text('#work')
    assert not errors, errors
    context.close()
    print('Offline workspace recovery retained all four original values byte for byte')


def main():
    version = json.loads(Path('package.json').read_text())['version']
    with TemporaryDirectory() as folder:
        old, new = Path(folder) / 'v7', Path(folder) / 'current'
        source = subprocess.check_output(['git', 'archive', '--format=zip', BASELINE])
        with ZipFile(io.BytesIO(source)) as archive:
            archive.extractall(old)
        with ZipFile(f'artifacts/English-Teacher-Hub-{version}-web.zip') as archive:
            archive.extractall(new)
        with ThreadingHTTPServer(('127.0.0.1', 0), Static) as server, sync_playwright() as pw:
            server.root = old
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'))
                exercise(browser, server, new)
            finally:
                server.shutdown()
                thread.join()


if __name__ == '__main__':
    main()
