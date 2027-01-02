"""Disposable public Windows runner only. Never install over a teacher's profile."""
import json
import os
from pathlib import Path
import socket
import subprocess
from tempfile import TemporaryDirectory
import time
from playwright.sync_api import sync_playwright

def install(setup, destination):
    subprocess.run([str(setup.resolve()), '/S', '/D='+str(destination)], timeout=130, check=True)
    assert (destination / 'resources/app.asar').is_file()

def run_desktop(pw, folder, profile, expected=None):
    with socket.socket() as sock:
        sock.bind(('127.0.0.1', 0))
        port = sock.getsockname()[1]
    exe = folder/'English Teacher Hub.exe'
    # Debugging is confined to the isolated test process on an ephemeral runner.
    process = subprocess.Popen([str(exe), '--user-data-dir='+str(profile),
                                '--remote-debugging-address=127.0.0.1',
                                '--remote-debugging-port='+str(port),
                                '--host-resolver-rules=MAP * ~NOTFOUND'])
    try:
        until=time.monotonic()+40
        while True:
            assert process.poll() is None, 'Application exited on launch'
            try:
                with socket.create_connection(('127.0.0.1',port), timeout=1):
                    break
            except OSError:
                if time.monotonic()>=until:
                    raise
                time.sleep(.3)
        # Playwright's default download redirection bypasses Electron's Save
        # dialog. Leave the browser's default profile and download handling intact.
        browser=pw.chromium.connect_over_cdp('http://127.0.0.1:'+str(port),no_defaults=True)
        context=browser.contexts[0]
        page=context.pages[0] if context.pages else context.wait_for_event('page')
        page.on('dialog',lambda d:d.accept())
        context.set_offline(True)
        page.wait_for_selector('.grades')
        assert page.url.startswith('file:///')
        page.reload()
        page.locator('[data-view="Exam Studio"]').first.click()
        if expected is None:
            page.fill('#count','4')
            page.click('#build')
            page.click('#save')
            saved=page.evaluate('localStorage.eth5')
            assert len(json.loads(saved)[0]['items'])==4
        else:
            saved=page.evaluate('localStorage.eth5')
            assert expected==saved, 'Changed or missing V7 saved exam'
            page.locator('[data-view="Library"]').first.click()
            page.click("#launchPhonics")
            page.wait_for_selector(".islet")
            assert page.locator(".islet").count()==28
            page.click('[data-world-ph="1"]')
            assert page.locator(".cardsPh button").count()==7
            page.click("#leavePh")
            page.locator('[data-view="Exam Studio"]').first.click()
            page.fill('#count','6')
            page.click('#build')
            page.wait_for_selector('.exam-paper')
            # Electron does not expose Chrome's Page.printToPDF. Exercise the
            # app exporter and the real Save dialog in this process instead.
            from pywinauto import Desktop
            from zipfile import ZipFile
            # Keep the app's suggested filename and its actual Downloads directory.
            downloads=Path.home()/'Downloads'
            def save_export(button, extension):
                before=set(downloads.glob('*.'+extension))
                page.on('pageerror',lambda error:print('Browser error',error))
                page.on('download',lambda d:print('Browser download event',d.suggested_filename))
                page.click(button)
                # The classic common-dialog HWND is present even when the
                # UI Automation tree is unavailable on a hosted desktop.
                import win32con, win32gui
                desktop=Desktop(backend='win32')
                dialog=desktop.window(process=process.pid,class_name='#32770',
                                      title='Save Teacher Hub export')
                dialog.wait('visible enabled',timeout=25)
                hwnd=dialog.handle
                controls=[]
                def collect(child,_):
                    if win32gui.IsWindowVisible(child):
                        controls.append((child,win32gui.GetClassName(child),win32gui.GetDlgCtrlID(child)))
                    return True
                for _ in range(60):
                    controls.clear()
                    win32gui.EnumChildWindows(hwnd,collect,None)
                    buttons=[h for h,kind,i in controls if kind=='Button' and i==win32con.IDOK and win32gui.IsWindowEnabled(h)]
                    if len(buttons)==1:
                        break
                    time.sleep(.2)
                assert len(buttons)==1, [(kind,i) for _,kind,i in controls]
                # A common item dialog handles the Save button click. Sending a
                # synthetic command to its parent need not invoke the shell action.
                time.sleep(.7)
                win32gui.PostMessage(buttons[0],win32con.BM_CLICK,0,0)
                for i in range(100):
                    files=[f for f in downloads.glob('*.'+extension) if f not in before and f.stat().st_size>0]
                    if len(files)==1:
                        break
                    if i==25 and win32gui.IsWindow(hwnd) and win32gui.IsWindowVisible(hwnd):
                        win32gui.PostMessage(hwnd,win32con.WM_COMMAND,win32con.IDOK,buttons[0])
                    time.sleep(.2)
                assert len(files)==1,(files,[(w.class_name(),w.window_text()[:90]) for w in desktop.windows(process=process.pid)])
                target=files[0]
                return target
            pdf=save_export('#print','pdf')
            assert pdf.read_bytes().startswith(b'%PDF-') and pdf.stat().st_size>1024
            target=save_export('#docx','docx')
            with ZipFile(target) as word:
                assert word.testzip() is None
                assert b'<w:document' in word.read('word/document.xml')
        page.close()
        process.wait(timeout=25)
        assert process.returncode==0
        return saved
    finally:
        if process.poll() is None:
            process.terminate()
            process.wait(timeout=20)

def main():
    if os.name!='nt' or os.environ.get('GITHUB_ACTIONS')!='true' or os.getenv('RUNNER_ENVIRONMENT')!='github-hosted':
        raise RuntimeError('Requires a disposable GitHub-hosted Windows runner.')
    with TemporaryDirectory(dir=os.environ['RUNNER_TEMP'],ignore_cleanup_errors=True) as temp, sync_playwright() as pw:
        directory=Path(temp)/'Hub'
        profile=Path(temp)/'review'
        old=next(Path('baseline/desktop-stage/dist').glob('*Setup-7*.exe'))
        new=next(Path('desktop-stage/dist').glob('*Setup-8*.exe'))
        install(old,directory)
        saved=run_desktop(pw,directory,profile)
        print('V7 installed and saved four questions')
        install(new,directory)
        assert (directory/'resources/app.asar').read_bytes()==Path('desktop-stage/dist/win-unpacked/resources/app.asar').read_bytes()
        run_desktop(pw,directory,profile,saved)
        print('Upgraded, started offline, retained V7 record and saved and verified PDF header and DOCX using the native dialog')
        uninstaller=next(directory.glob('Uninstall*.exe'))
        subprocess.run([str(uninstaller),'/S'],timeout=120,check=True)
        for _ in range(60):
            if not (directory/'English Teacher Hub.exe').exists():
                break
            time.sleep(1)
        assert not (directory/'English Teacher Hub.exe').exists()
        assert (profile/'Local Storage').exists()
        print('Uninstalled without removing isolated profile')

if __name__=='__main__':
    main()
