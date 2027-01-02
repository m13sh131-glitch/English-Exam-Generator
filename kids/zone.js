import { coach } from './tutor.js'
import { activities, worlds } from './activities.js'
import { translate, mountRound, prepare } from './engine.js'
import { progress, record, report } from './progress.js'
import { icon } from '../assets/icons.js'
import { art } from '../shared/media.js'
import { load, store } from '../shared/storage.js'
import { escape as e } from '../engine.js'
let audio
function ding(volume = 0.08) {
  try {
    audio ??= new AudioContext()
    audio.resume()
    const osc = audio.createOscillator(),
      gain = audio.createGain()
    osc.type = 'sine'
    osc.frequency.value = 650
    osc.frequency.exponentialRampToValueAtTime(1150, audio.currentTime + 0.105)
    gain.gain.value = volume
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.17)
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(audio.currentTime + 0.18)
  } catch {}
}
export function zone(app, leave, custom) {
  const config = load('eth.v7.settings', { ar: false, age: 2, sound: false, still: false })
  let t,
    world = -1
  const $ = (id) => app.querySelector('#' + id)
  const all = (sel) => [...app.querySelectorAll(sel)]
  function shell(body) {
    window.speechSynthesis?.cancel()
    document.body.classList.add('child')
    document.body.classList.toggle('still', config.still)
    document.documentElement.dir = config.ar ? 'rtl' : 'ltr'
    document.documentElement.lang = config.ar ? 'ar' : 'en'
    app.innerHTML = `<section class="zone ${config.contrast ? 'strong-contrast' : ''}"><div class="kidbar">
 <button id="map">${icon('house')} ${t('My worlds|عوالمي')}</button>
 <button id="locale">${config.ar ? 'English' : 'العربية'}</button>
 <button id="sounds" aria-pressed="${config.sound}" aria-label="${t('Sound effects|المؤثرات الصوتية')}">${icon(config.sound ? 'volume-2' : 'volume-x')}</button>
 <button id="motion" aria-pressed="${config.still}">${t('Less motion|حركة أقل')}</button>
 <button id="leave">${t(custom ? 'Back to creator|العودة للمحرر' : 'Grown-ups|للكبار')}</button></div>${body}</section>`
    $('map').onclick = () => {
      world = -1
      home()
    }
    $('leave').onclick = () => {
      if (
        !custom &&
        !confirm(
          t('Leave Kids Zone for the teacher workspace?|هل تود مغادرة منطقة الأطفال إلى مساحة المعلم؟'),
        )
      )
        return
      document.documentElement.dir = 'ltr'
      document.documentElement.lang = 'en'
      document.body.classList.remove('child', 'still')
      leave()
    }
    $('sounds').onclick = () => {
      config.sound = !config.sound
      store('eth.v7.settings', config)
      $('sounds').setAttribute('aria-pressed', config.sound)
      $('sounds').innerHTML = icon(config.sound ? 'volume-2' : 'volume-x')
      if (config.sound) ding(config.volume)
    }
    $('motion').onclick = () => {
      config.still = !config.still
      store('eth.v7.settings', config)
      document.body.classList.toggle('still', config.still)
      $('motion').setAttribute('aria-pressed', config.still)
    }
    $('locale').onclick = () => {
      config.ar = !config.ar
      store('eth.v7.settings', config)
      home()
    }
    window.scrollTo(0, 0)
  }
  function home() {
    t = translate(config.ar)
    const data = progress(),
      log = report(),
      rec = log.find((r) => r.mastery < 80)
    const stars = log.reduce((s, r) => s + r.stars, 0)
    if (world < 0) {
      const route = worlds.map((_, i) => activities.find((a) => a.world === i))
      const mission = route.find((a) => (data[a.id]?.stars || 0) < 2)
      const step = mission ? route.indexOf(mission) : route.length
      shell(`<div class="welcome"><img src="assets/fox.svg" alt=""><div><h1>${t('Where shall we go?|إلى أين نذهب؟')}</h1><p>${t('Explore ten worlds with Pip the fox.|استكشف عشرة عوالم مع الثعلب بيب.')}</p></div>
 <label>${t('Age|العمر')}<select id="age">${['3–5', '6–8', '9–12'].map((v, i) => `<option value="${i + 1}" ${i + 1 === config.age ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
 <strong>⭐ ${stars}</strong></div>
 <button id="launchPhonics" lang="ar">عالم الحروف العربية · Arabic Phonics World</button><div class="trail"><div><h2>${t('Pip’s lost postcards|بطاقات بيب المفقودة')} · ${step}/10</h2>
 ${mission ? t('Collect two stars on each mission to return a postcard to its world.|احصل على نجمتين في كل مهمة لإعادة بطاقة إلى عالمها.') : '🏆 ' + t('All postcards delivered!|تم تسليم جميع البطاقات!')}</div>
 ${mission ? '<button id="mission">' + t('Next mission|المهمة التالية') + ' · ' + e(t(mission.title)) + '</button>' : ''}</div>
 <div class="toolbar"><button id="contrast" aria-pressed="${!!config.contrast}">${t('High contrast|تباين عالٍ')}</button><label>${t('Effects volume|صوت المؤثرات')}<input type="range" id="volume" min="1" max="20" value="${Math.round((config.volume ?? 0.08) * 100)}"></label></div>
 ${rec ? `<button id="rec">${t('Practice again|تدرّب مجددًا')} · ${t(activities.find((a) => a.id === rec.id).title)}</button>` : ''}
 <div class="worlds">${worlds
   .map(([name, pic, color], i) => {
     const count = activities.filter((a) => a.world === i && data[a.id]).length
     return `<button data-world="${i}" style="--sky:${color}"><span class="island">${art(pic)}</span><b>${t(name)}</b><small>${count === 10 ? '🏆 ' : ''}<bdi dir="ltr">${count} / 10</bdi> ${t('complete|مكتملة')}</small></button>`
   })
   .join('')}</div>
 <p class="muted">${t('Progress stays on this device. Twemoji © Twitter and contributors, CC BY 4.0.|يُحفظ التقدم على هذا الجهاز. الرسومات من تويتر والمساهمين برخصة CC BY 4.0.')}</p>`)
      if (mission) $('mission').onclick = () => play(mission, data[mission.id]?.next || 1)
      $('volume').oninput = () => {
        config.volume = +$('volume').value / 100
        store('eth.v7.settings', config)
      }
      $('contrast').onclick = () => {
        config.contrast = !config.contrast
        store('eth.v7.settings', config)
        home()
      }
      $('age').onchange = () => {
        config.age = +$('age').value
        store('eth.v7.settings', config)
      }
      all('[data-world]').forEach(
        (b) =>
          (b.onclick = () => {
            world = +b.dataset.world
            home()
          }),
      )
      if (rec)
        $('rec').onclick = () => {
          const g = activities.find((a) => a.id === rec.id)
          world = g.world
          play(g, data[g.id].next)
        }
    } else {
      const [name, pic] = worlds[world]
      const games = activities
        .filter((a) => a.world === world)
        .sort((a, b) => Math.abs(a.age - config.age) - Math.abs(b.age - config.age))
      shell(`<div class="welcome">${art(pic)}<h1>${t(name)}</h1></div>
 <p>${t('Closest age first. Earn two stars to open the next level.|الأقرب لعمرك أولًا. اجمع نجمتين لفتح المستوى التالي.')}</p>
 <div class="gamegrid">${games
   .map((g) => {
     const p = data[g.id],
       level = p?.next || 1
     return `<section class="gamecard"><button data-game="${g.id}" data-level="${level}">${icon('play')} ${t(g.title)}</button><p>${t(g.instruction)}</p>
 <div><span role="img" aria-label="${p?.stars || 0} stars">${'⭐'.repeat(p?.stars || 0)}</span> ${t('Age|العمر')} ${['3–5', '6–8', '9–12'][g.age - 1]}</div>
 <div class="levels">${[1, 2, 3].map((l) => `<button data-game="${g.id}" data-level="${l}" ${l > (p?.unlocked || 1) ? 'disabled' : ''}>${t('Level|مستوى')} ${l}</button>`).join('')}</div></section>`
   })
   .join('')}</div>`)
      all('[data-game]').forEach(
        (b) =>
          (b.onclick = () =>
            play(
              games.find((g) => g.id === b.dataset.game),
              +b.dataset.level,
            )),
      )
    }
  }
  function play(game, level, chosen) {
    const rounds = chosen ? Array.from({ length: 3 }, () => ({ prompt: chosen })) : prepare(game, level)
    let index = 0,
      score = 0
    function render() {
      const r = rounds[index]
      let attempts = 0,
        won = false
      shell(`<section class="playbox"><div class="roundtop"><button id="backGame">${icon('arrow-right')} ${t('Back|رجوع')}</button><b>${index + 1} / ${rounds.length}</b><button id="pauseGame">${t('Pause|إيقاف مؤقت')}</button><button id="restart">${icon('rotate-ccw')} ${t('Restart|إعادة')}</button></div>
 <progress aria-label="${t('Progress|التقدم')}" value="${index}" max="${rounds.length}"></progress><h1>${e(t(game.title))}</h1>
 <p class="directions">${e(t(game.instruction))}</p>${game.mode === 'trace' ? '<label class="repeat">' + t('Practice a letter|تدرّب على حرف') + '<select id="practiceLetter"><option value="">' + t('Mixed|متنوع') + '</option>' + game.rounds.map(({ prompt }) => '<option ' + (chosen === prompt ? 'selected' : '') + '>' + prompt + '</option>').join('') + '</select></label>' : ''}<div id="board"></div><div id="feedback" role="status"></div>
 <div class="guide"><button id="hint">${t('Hint|تلميح')}</button><button id="nextRound" class="primary" hidden>${index + 1 === rounds.length ? t('Finish|النهاية') : t('Next|التالي')}</button></div></section>`)
      $('backGame').onclick = () => (custom ? $('leave').click() : home())
      if ($('practiceLetter')) $('practiceLetter').onchange = (ev) => play(game, level, ev.target.value)
      $('pauseGame').onclick = () => {
        window.speechSynthesis?.cancel()
        const dialog = document.createElement('dialog')
        dialog.innerHTML = '<button>' + t('Resume|متابعة') + '</button>'
        dialog.querySelector('button').onclick = () => dialog.close()
        dialog.onclose = () => dialog.remove()
        app.append(dialog)
        dialog.showModal()
      }
      $('restart').onclick = () => play(game, level, chosen)
      const advise = () => coach(game, r, t, attempts)
      $('hint').onclick = () => {
        attempts++
        $('feedback').textContent = advise()
      }
      const fail = () => {
        if (won) return
        attempts++
        $('feedback').textContent = t('Try again. |حاول مجددًا. ') + advise()
      }
      const done = () => {
        if (won) return
        won = true
        if (!attempts) score++
        if (config.sound) ding(config.volume)
        $('board').inert = true
        $('hint').hidden = true
        $('feedback').textContent =
          t('Well done! |أحسنت! ') + (r.answer && game.mode !== 'treasure' ? t(r.answer) : '')
        $('nextRound').hidden = false
        $('nextRound').focus()
      }
      $('nextRound').onclick = async () => {
        if (!won) return
        if (++index < rounds.length) return render()
        const finalButton = $('nextRound')
        finalButton.disabled = true
        const ok = game.custom || (await record(game.id, score, rounds.length, level))
        if (!finalButton.isConnected) return
        const stars = score === rounds.length ? 3 : score >= 0.6 * rounds.length ? 2 : 1
        shell(
          `<section class="playbox"><img width="120" src="assets/fox.svg" alt=""><h1>${t('Activity complete!|أكملت النشاط!')}</h1><p class="reward">${'⭐'.repeat(stars)}</p><p>${score} / ${rounds.length} ${t('without hints or mistakes|دون تلميحات أو أخطاء')}</p><p>${!ok ? t('Storage unavailable.|تعذر الحفظ.') : !game.custom && level < 3 && stars >= 2 ? t('Next level open!|فُتح المستوى التالي!') : ''}</p><button id="again">${t('Play again|العب مرة أخرى')}</button> <button class="primary" id="finishGame">${t('Done|تم')}</button></section>`,
        )
        $('again').onclick = () => play(game, level, chosen)
        $('finishGame').onclick = () => (custom ? $('leave').click() : home())
      }
      mountRound($('board'), game, r, t, fail, done, index, rounds.length)
    }
    render()
  }
  t = translate(config.ar)
  if (custom) play(custom, custom.difficulty)
  else home()
}
