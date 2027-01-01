// Reference recordings and temporary child takes never leave this device.
export const unpack = (entry) =>
  new Blob([Uint8Array.from(atob(entry.data), (c) => c.charCodeAt(0))], { type: entry.type })
export const encode = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve({ data: reader.result.split(',')[1], type: blob.type.split(';')[0] })
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
export function player(root, settings, lookup) {
  let serial = 0,
    current,
    finish,
    stream,
    record,
    permission = 0,
    sample,
    release
  const status = (text) => {
    const el = root.querySelector('#cue')
    if (el) el.textContent = text
  }
  function stop() {
    serial++
    current?.pause()
    finish?.(false)
    root.classList.remove('talking')
    root.querySelectorAll('.playing').forEach((el) => el.classList.remove('playing'))
    root.querySelector('audio')?.pause()
    if (window.speechSynthesis?.speaking) speechSynthesis.cancel()
  }
  function clear() {
    stop()
    permission++
    if (record?.state === 'recording') record.stop()
    stream?.getTracks().forEach((track) => track.stop())
    if (sample) URL.revokeObjectURL(sample)
    sample = undefined
    record = null
    release?.()
  }
  function playBlob(blob, rate = 1) {
    return new Promise((resolve) => {
      const ref = URL.createObjectURL(blob)
      const audio = (current = new Audio(ref))
      audio.volume = Number(settings.volume)
      audio.playbackRate = rate
      let settled = false
      const timeout = setTimeout(() => end(false), 15000)
      function end(ok) {
        if (settled) return
        settled = true
        clearTimeout(timeout)
        audio.pause()
        URL.revokeObjectURL(ref)
        current = finish = null
        resolve(ok)
      }
      finish = end
      audio.onended = () => end(true)
      audio.onerror = () => end(false)
      audio.play().catch(() => end(false))
    })
  }
  const pause = (ms) =>
    new Promise((resolve) => {
      const t = setTimeout(() => {
        finish = null
        resolve(true)
      }, ms)
      finish = () => {
        clearTimeout(t)
        finish = null
        resolve(false)
      }
    })
  async function play(entries, guide = false, heard = () => {}) {
    stop()
    const job = serial
    for (const entry of entries) {
      for (let n = 0; n < (guide ? settings.repeats : 1); n++) {
        if (job !== serial) return false
        try {
          const local = lookup(entry.id)
          const blob = local?.approved
            ? unpack(local)
            : new Blob(
                [
                  Uint8Array.from(
                    atob((await import('../assets/phonics-audio.js')).default[entry.id]),
                    (ch) => ch.charCodeAt(0),
                  ),
                ],
                { type: 'audio/mpeg' },
              )
          if (job !== serial) return false
          const match = [...root.querySelectorAll('[data-sound]')].filter(
            (el) => el.dataset.sound === entry.id,
          )
          match.forEach((el) => el.classList.add('playing'))
          root.classList.add('talking')
          status('استمع جيدًا')
          if (!(await playBlob(blob, +settings.rate))) throw Error()
          if (job !== serial) return false
          root.classList.remove('talking')
          heard(entry)
          if (guide) {
            if (!(await pause(300))) return false
            for (let sec = +settings.pause; sec > 0; sec--) {
              status('الآن ردد خلفي · ' + sec)
              if (!(await pause(1000))) return false
            }
          }
          match.forEach((el) => el.classList.remove('playing'))
        } catch {
          if (job === serial) {
            stop()
            status('الصوت غير متاح. أعد المحاولة أو سجّل مرجعًا في الاستوديو.')
          }
          return false
        }
      }
    }
    if (job === serial) status(guide ? 'استمر يا بطل!' : '')
    return job === serial
  }
  function mic(container, receive = () => {}) {
    container.innerHTML =
      '<button id="beginTake">سجّل صوتك</button><button id="stopTake" disabled>إنهاء التسجيل</button><button id="discardTake">حذف التسجيل</button><audio aria-label="تسجيلي" controls hidden></audio><span role="status"></span>'
    const [begin, end, erase] = container.querySelectorAll('button'),
      audio = container.querySelector('audio'),
      msg = container.querySelector('span')
    release = () => {
      audio.pause()
      audio.removeAttribute('src')
      audio.hidden = true
    }
    erase.onclick = () => {
      clear()
      receive(null)
      begin.disabled = false
      end.disabled = true
      msg.textContent = 'تم الحذف'
    }
    end.onclick = () => {
      if (record?.state === 'recording') record.stop()
      end.disabled = true
    }
    begin.onclick = async () => {
      clear()
      const ticket = permission
      begin.disabled = true
      try {
        const input = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (ticket !== permission || !container.isConnected) {
          input.getTracks().forEach((t) => t.stop())
          return
        }
        stream = input
        const parts = [],
          rec = (record = new MediaRecorder(input))
        rec.ondataavailable = (e) => parts.push(e.data)
        rec.onstop = () => {
          clearTimeout(timer)
          input.getTracks().forEach((t) => t.stop())
          if (ticket !== permission || !container.isConnected) return
          const blob = new Blob(parts, { type: rec.mimeType })
          end.disabled = true
          begin.disabled = false
          if (!blob.size || blob.size > 1500000) {
            msg.textContent = 'أعد التسجيل'
            return
          }
          audio.src = sample = URL.createObjectURL(blob)
          audio.hidden = false
          msg.textContent = 'استمع وقارن بنفسك'
          receive(blob)
        }
        rec.start()
        const timer = setTimeout(() => {
          if (rec.state === 'recording') rec.stop()
        }, 10000)
        end.disabled = false
        msg.textContent = 'جارٍ التسجيل · ١٠ ثوانٍ كحد أقصى'
      } catch {
        if (ticket !== permission) return
        clear()
        begin.disabled = false
        msg.textContent = 'الميكروفون غير متاح. يمكنك الترديد دون تسجيل.'
      }
    }
  }
  function speak(text) {
    stop()
    const voice = window.speechSynthesis?.getVoices().find((v) => v.localService && v.lang.startsWith('ar'))
    if (!voice) return status('لا يوجد صوت إرشاد عربي محلي')
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice.lang
    u.volume = +settings.volume
    speechSynthesis.speak(u)
  }
  return {
    play,
    mic,
    stop,
    clear,
    speak,
    preview: (blob) => {
      stop()
      return playBlob(blob)
    },
  }
}
