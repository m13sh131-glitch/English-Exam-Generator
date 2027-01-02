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
    release,
    capturing = false,
    praise = 0,
    effect
  const bank = () => import('../assets/phonics-audio.js')
  // Warm up on opening the module, without playing anything or requesting a device.
  bank().catch(() => {})
  const status = (text) => {
    const el = root.querySelector('#cue')
    if (el) el.textContent = text
  }
  function stop(keepReplay = false) {
    serial++
    current?.pause()
    finish?.(false)
    effect?.close().catch(() => {})
    effect = null
    root.classList.remove('talking', 'listening')
    root.querySelectorAll('.playing').forEach((el) => el.classList.remove('playing'))
    if (!keepReplay) root.querySelectorAll('audio').forEach((el) => el.pause())
    if (capturing) root.classList.add('listening')
  }
  function clear() {
    capturing = false
    stop()
    permission++
    if (record?.state === 'recording') record.stop()
    stream?.getTracks().forEach((track) => track.stop())
    if (sample) URL.revokeObjectURL(sample)
    sample = undefined
    record = null
    release?.()
  }
  function playBlob(blob, rate = 1, highlights = []) {
    return new Promise((resolve) => {
      const ref = URL.createObjectURL(blob)
      const audio = (current = new Audio(ref))
      audio.volume = Number(settings.volume)
      audio.playbackRate = rate
      audio.onplaying = () => {
        if (current !== audio) return
        for (const el of highlights) {
          if (Number.isFinite(audio.duration))
            el.style.setProperty('--stepTime', audio.duration / rate / 3 + 's')
          el.classList.add('playing')
        }
      }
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
  // A coach cue is part of the same cancellation job as the reference.
  async function cue(id, job) {
    if (!settings.hints) return true
    try {
      const phrase = (await bank()).prompts[id]
      if (job !== serial || capturing) return false
      status(phrase.text)
      root.classList.add('talking')
      const played = await playBlob(unpack({ type: 'audio/mpeg', data: phrase.audio }))
      if (job !== serial) return false
      root.classList.remove('talking')
      // A denied coach cue must not make the underlying lesson unusable.
      if (!played) status('يمكنك متابعة الدرس من دون صوت نورة')
      return true
    } catch {
      if (job !== serial) return false
      root.classList.remove('talking')
      status('تعذّر تشغيل صوت نورة')
      return true
    }
  }
  function speak(id) {
    if (!settings.hints || capturing) return
    stop()
    return cue(id, serial)
  }
  // Optional soft rustle on success. No network, looping or persistent audio context.
  function rustle() {
    if (!settings.effects || !settings.volume || capturing || !window.AudioContext) return
    try {
      const ctx = (effect = new AudioContext())
      const sample = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.28), ctx.sampleRate)
      const wave = sample.getChannelData(0)
      let noise = 0
      for (let i = 0; i < wave.length; i++) {
        noise = noise * 0.92 + 0.08 * (Math.random() * 2 - 1)
        wave[i] = noise * 0.18 * settings.volume * Math.sin((Math.PI * i) / wave.length) ** 2
      }
      const source = ctx.createBufferSource()
      source.buffer = sample
      source.connect(ctx.destination)
      const close = () => {
        if (effect === ctx) {
          effect = null
          ctx.close().catch(() => {})
        }
      }
      source.onended = close
      setTimeout(close, 800)
      source.start()
    } catch {
      effect?.close().catch(() => {})
      effect = null
    }
  }
  async function celebrate() {
    if (capturing) return
    stop()
    const id = ['good', 'great', 'super', 'progress', 'found'][praise++ % 5]
    const job = serial
    if ((await cue(id, job)) && job === serial) rustle()
  }
  async function play(entries, guide = false, heard = () => {}) {
    if (capturing) {
      status('أنهِ التسجيل أولًا ثم استمع')
      return false
    }
    stop()
    const job = serial
    for (const entry of entries) {
      for (let n = 0; n < (guide ? settings.repeats : 1); n++) {
        if (job !== serial) return false
        try {
          const local = lookup(entry.id)
          const blob = local?.approved
            ? unpack(local)
            : new Blob([Uint8Array.from(atob((await bank()).default[entry.id]), (ch) => ch.charCodeAt(0))], {
                type: 'audio/mpeg',
              })
          if (job !== serial) return false
          const match = [...root.querySelectorAll('[data-sound]')].filter(
            (el) => el.dataset.sound === entry.id,
          )
          root.classList.add('talking')
          status('استمع جيدًا')
          if (!(await playBlob(blob, +settings.rate, match))) throw Error()
          if (job !== serial) return false
          root.classList.remove('talking')
          heard(entry)
          if (guide) {
            if (!(await pause(300))) return false
            if (!(await cue('repeat', job)) || job !== serial) return false
            root.classList.add('listening')
            for (let sec = +settings.pause; sec > 0; sec--) {
              status('الآن ردد خلفي · ' + sec)
              if (!(await pause(1000))) return false
            }
            root.classList.remove('listening')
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
    audio.onplay = () => {
      if (capturing || !container.isConnected) return audio.pause()
      stop(true)
      status('استمع إلى تسجيلك')
    }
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
      capturing = true
      root.classList.add('listening')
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
          capturing = false
          root.classList.remove('listening')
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
  return {
    play,
    mic,
    stop,
    clear,
    speak,
    celebrate,
    preview: (blob) => {
      if (capturing) return false
      stop()
      return playBlob(blob)
    },
  }
}
