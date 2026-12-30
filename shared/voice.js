let cleanup
export function stopRecording() {
  cleanup?.()
  cleanup = undefined
}
export function microphone(app) {
  if (!app.querySelector || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return
  const panel = document.createElement('section')
  panel.className = 'panel'
  panel.innerHTML =
    '<h2>Pronunciation practice</h2><p>Listen, record yourself, then compare by ear. Audio stays in memory until you leave. Recording stops after 60 seconds.</p><div class="toolbar"><button id="recordVoice">Record locally</button><button id="endVoice" disabled>Stop recording</button><button id="eraseVoice">Discard</button></div><audio controls hidden></audio><p role="status"></p>'
  app.append(panel)
  const $ = (s) => panel.querySelector(s)
  const audio = $('audio'),
    status = $('[role=status]'),
    record = $('#recordVoice'),
    stop = $('#endVoice')
  let url,
    recorder,
    timeout,
    request = 0
  function release() {
    clearTimeout(timeout)
    if (recorder?.state === 'recording') recorder.stop()
    recorder?.stream.getTracks().forEach((x) => x.stop())
    stop.disabled = true
    record.disabled = false
  }
  function reset() {
    request++
    release()
    audio.pause()
    audio.removeAttribute('src')
    audio.hidden = true
    if (url) URL.revokeObjectURL(url)
    status.textContent = ''
  }
  cleanup = reset
  record.onclick = async () => {
    reset()
    record.disabled = true
    const id = request
    let stream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (request !== id || !panel.isConnected) {
        stream.getTracks().forEach((x) => x.stop())
        return
      }
      const chunks = []
      recorder = new MediaRecorder(stream)
      recorder.ondataavailable = (ev) => chunks.push(ev.data)
      recorder.onstop = () => {
        if (request !== id) return
        url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }))
        audio.src = url
        audio.hidden = false
        status.textContent = 'Play your recording.'
      }
      recorder.start()
      stop.disabled = false
      status.textContent = 'Recording…'
      timeout = setTimeout(release, 60000)
    } catch {
      stream?.getTracks().forEach((x) => x.stop())
      status.textContent = 'Recording unavailable or permission denied.'
      record.disabled = false
    }
  }
  stop.onclick = release
  $('#eraseVoice').onclick = reset
}
