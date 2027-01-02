"""Serve the actual build from a Pages-style subpath and revisit the routes offline."""
import os
import shutil
import tempfile
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from zipfile import ZipFile
import json

from playwright.sync_api import sync_playwright


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


version = json.loads(Path('package.json').read_text())['version']
with tempfile.TemporaryDirectory() as folder:
    for kind in ('desktop-source', 'web'):
        file = Path('artifacts') / f'English-Teacher-Hub-{version}-{kind}.zip'
        with ZipFile(file) as archive:
            assert 'student-sw.js' in archive.namelist()
            if kind == 'desktop-source':
                for name in ['app.ico','main.cjs', 'native.cjs', 'preload.cjs']:
                    assert archive.read(name) == (Path('desktop') / name).read_bytes()
            assert archive.testzip() is None
            if kind == 'web':
                archive.extractall(Path(folder) / 'English-Exam-Generator')
    handler = partial(Static, directory=folder)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            url = f'http://127.0.0.1:{server.server_port}/English-Exam-Generator/'
            with sync_playwright() as pw:
                browser = pw.chromium.launch(
                    executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'))
                context = browser.new_context(viewport={'width': 1440, 'height': 960})
                page = context.new_page()
                page.set_default_timeout(16000)
                page.goto(url)
                page.get_by_text('Offline ready').wait_for()
                assert page.locator('#updateHub').count() == 0
                context.set_offline(True)
                for route, selector in [('?kids', '.worlds'), ('?student', '#task'),
                                        ('generator.html', '#exam'), ('', '.grades')]:
                    page.goto(url + route)
                    page.wait_for_selector(selector)
                page.locator('[data-view="Exam Studio"]').first.click()
                page.click('#designer')
                page.get_by_text('Open a paper', exact=True).wait_for()
                browser.close()
        finally:
            server.shutdown()
print('Web ZIP passed offline routes and designer recovery entry under a Pages subpath')
