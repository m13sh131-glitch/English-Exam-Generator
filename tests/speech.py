"""Use a local FFmpeg build with flite and asr and a running speech adapter."""
import base64, json, os, shutil, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
    file=Path(folder)/'example.wav'
    subprocess.run(['ffmpeg','-loglevel','error','-f','lavfi','-i',
                    "flite=text='red blue green yellow':voice=slt",'-af','adelay=300,apad=pad_dur=1',
                    '-ac','1','-ar','16000',str(file)],check=True)
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
        args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream',
              '--use-file-for-fake-audio-capture='+str(file)+'%noloop'])
    p=browser.new_page()
    p.on('dialog',lambda d:d.accept())
    p.goto('http://127.0.0.1:8137/')
    samples=p.evaluate("""async b=>{
      const {recognizeRecording}=await import('./shared/transcript.js')
      const recording=new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:'audio/wav'})
      const result=[]
      for(let i=0;i<3;i++){
        const start=performance.now()
        const value=await recognizeRecording(recording,new AbortController().signal)
        result.push([value,performance.now()-start])
      }
      return result
    }""",base64.b64encode(file.read_bytes()).decode())
    assert all(t[0]=='red blue green yellow' for t in samples),samples
    print('Browser PCM and local ASR, milliseconds',samples)
    p.locator('[data-view="Listening"]').first.click()
    p.click('#recordVoice')
    expect(p.locator('#endVoice')).to_be_enabled()
    p.wait_for_timeout(3050)
    p.click('#endVoice')
    p.click('#transcribe')
    expect(p.locator('#speechState')).to_contain_text('Review the transcript',timeout=12000)
    print('Mock capture, actual ASR',p.input_value('#voiceText'))
    p.fill('#voiceText','Teacher edit')
    p.route('**/speech',lambda route:route.fulfill(status=503))
    p.click('#transcribe')
    expect(p.locator('#speechState')).to_contain_text('unavailable')
    assert p.input_value('#voiceText')=='Teacher edit'
    p.click('#eraseVoice')
    assert p.input_value('#voiceText')==''
    for origin,data,status in [('https://example.invalid',b'a'*5000,403),('http://127.0.0.1:8137',b'abc',413)]:
        result=p.request.post('http://127.0.0.1:8137/speech',data=data,headers={'Origin':origin,'Content-Type':'application/octet-stream'})
        assert result.status==status
    browser.close()
