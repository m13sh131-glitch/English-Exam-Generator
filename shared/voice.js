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
    '<h2>Pronunciation practice</h2><p>Listen, record yourself, then compare by ear. Audio stays in memory until you leave. Recording stops after 60 seconds.</p><div class="toolbar"><button id="recordVoice">Record locally</button><button id="endVoice" disabled>Stop recording</button><button id="eraseVoice">Discard</button></div><audio controls hidden aria-label="Latest take"></audio><canvas height="76" width="580" aria-label="Audio waveform" hidden></canvas><button id="compare" disabled>Keep for comparison</button><div hidden id="prior">Previous take<audio controls aria-label="Previous take"></audio></div><p role="status"></p>'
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
    wave.hidden = true
    compare.disabled = true
    if (url) URL.revokeObjectURL(url)
    status.textContent = ''
  }
  const wave = $('canvas'),
    previous = $('#prior audio'),
    compare = $('#compare')
  let prior
  function discard() {
    reset()
    if (prior) URL.revokeObjectURL(prior)
    previous.pause()
    previous.removeAttribute('src')
    $('#prior').hidden = true
  }
  compare.onclick = () => {
    if (prior) URL.revokeObjectURL(prior)
    previous.src = prior = url
    url = null
    $('#prior').hidden = false
    reset()
  }
  cleanup = discard
  async function plot(blob, id) {
    try {
      const ctx = new OfflineAudioContext(1, 1, 12000)
      const buffer = await ctx.decodeAudioData(await blob.arrayBuffer())
      if (id !== request || !panel.isConnected) return
      const samples = buffer.getChannelData(0),
        g = wave.getContext('2d')
      wave.hidden = false
      g.clearRect(0, 0, 580, 76)
      g.fillStyle = '#7364ce'
      for (let i = 0; i < 580; i++) {
        let peak = 0
        for (let j = Math.floor((i * samples.length) / 580); j < ((i + 1) * samples.length) / 580; j++)
          peak = Math.max(peak, Math.abs(samples[j]))
        g.fillRect(i, 38 - peak * 37, 1, 1 + 74 * peak)
      }
    } catch {
      /* Playback can still work without a Web Audio decoder. */
    }
  }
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
        const blob = new Blob(chunks, { type: recorder.mimeType })
        url = URL.createObjectURL(blob)
        compare.disabled = false
        plot(blob, id)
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
  $('#eraseVoice').onclick = discard
}
