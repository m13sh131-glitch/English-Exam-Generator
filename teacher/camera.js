// Explicit one-shot capture. Pending permission prompts can outlive a view.
export function cameraPreview(root, signal, accept) {
  const control = document.createElement('div')
  control.innerHTML = `<div class="toolbar"><button id="openCamera">Start live camera</button>
    <button id="snap" hidden disabled>Capture for review</button><button id="closeCamera" hidden>Stop camera</button></div>
    <video hidden muted playsinline aria-label="Live answer sheet" style="width:100%;max-height:60vh;background:#111"></video>
    <p role="status" id="cameraStatus"></p>`
  root.prepend(control)
  const [start, snap, stop] = control.querySelectorAll('button')
  const video = control.querySelector('video'),
    status = control.querySelector('p')
  let generation = 0,
    stream
  const release = (s) => s?.getTracks().forEach((t) => t.stop())
  function close(message = '') {
    generation++
    release(stream)
    stream = null
    video.srcObject = null
    snap.disabled = snap.hidden = stop.hidden = video.hidden = true
    start.disabled = false
    status.textContent = message
  }
  const current = (id) => generation === id && !signal.aborted && root.isConnected && !document.hidden
  start.onclick = async () => {
    const id = ++generation
    start.disabled = true
    stop.hidden = false
    status.textContent = 'Waiting for camera permission…'
    try {
      const obtained = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } },
        audio: false,
      })
      if (!current(id)) return release(obtained)
      stream = obtained
      stream.getVideoTracks()[0].onended = () => {
        if (current(id)) close('Camera disconnected.')
      }
      video.srcObject = stream
      video.hidden = false
      await video.play()
      if (!current(id)) return
      snap.disabled = snap.hidden = false
      status.textContent =
        'Fit all four squares in the frame. Capture stops the camera. No recording is saved.'
    } catch {
      if (current(id)) close('Camera unavailable. Check permissions or choose a JPEG or PNG.')
    }
  }
  snap.onclick = async () => {
    const id = generation
    if (!stream || !current(id)) return
    snap.disabled = true
    try {
      const canvas = document.createElement('canvas')
      const ratio = Math.min(1, 2200 / Math.max(video.videoWidth, video.videoHeight))
      canvas.width = Math.round(video.videoWidth * ratio)
      canvas.height = Math.round(video.videoHeight * ratio)
      canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.96))
      if (!blob) throw Error()
      if (!current(id)) return
      close()
      accept(blob)
    } catch {
      if (current(id)) close('Capture failed. Try another photo.')
    }
  }
  stop.onclick = () => close('Camera stopped.')
  signal.addEventListener('abort', () => close(), { once: true })
  window.addEventListener('pagehide', () => close(), { signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) close()
    },
    { signal },
  )
  return close
}
