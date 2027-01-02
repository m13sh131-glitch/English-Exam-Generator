import { lessons, labels } from './phonics-data.js'
import { art, owl, scene } from './phonics-art.js'
import { player } from './phonics-player.js'
import { editor } from '../shared/vault.js'
import { escape as e } from '../engine.js'
export const levels = [
  'تمييز الحروف',
  'الحركات القصيرة',
  'المدود',
  'السكون',
  'الأصوات السبعة',
  'أشكال الحرف',
  'المفردات المصوّرة',
  'بناء الكلمات',
  'مراجعة وتقويم',
]
export const select = (values, current) =>
  values
    .map(
      (x, i) => '<option value="' + i + '" ' + (i === current ? 'selected' : '') + '>' + e(x) + '</option>',
    )
    .join('')
const notes = [
  'هذه هَمْزَة على ألف. آ فيها همزة ومَدّ. في رَأْ نسمع الهمزة الساكنة بعد فتحة.',
  ...Array(25).fill(''),
  'الواو في وَ متحرّكة، وفي وُو تليها واو مدّ. أَوْ فيها واو لِين بعد فتحة.',
  'الياء في يَ متحرّكة، وفي يِي تليها ياء مدّ. أَيْ فيها ياء لِين بعد فتحة.',
]
function corePattern(l, entry) {
  if (!l.words.includes(entry)) return ''
  return (
    l.sounds.slice(3, 6).find((s) => entry.text.startsWith(s.text) && entry.text[s.text.length] !== 'ْ')
      ?.text || ''
  )
}
const empty = () => ({ games: [], words: [], heard: [], right: 0, wrong: 0, writing: 0 })
export async function openPhonics() {
  if (document.querySelector('#phonics')) return
  if (!document.querySelector('#phonicsCSS')) {
    const link = document.createElement('link')
    link.id = 'phonicsCSS'
    link.rel = 'stylesheet'
    link.href = new URL('./phonics.css', import.meta.url)
    document.head.append(link)
  }
  const root = document.createElement('dialog')
  root.id = 'phonics'
  root.lang = 'ar'
  root.dir = 'rtl'
  root.setAttribute('aria-label', 'عالم الحروف العربية')
  document.body.append(root)
  root.showModal()
  const db = editor('phonics')
  let saved
  try {
    saved = await db.current()
  } catch {
    root.textContent = 'تعذّر فتح السجل. حافظ على بيانات المتصفح واضغط مفتاح الخروج.'
    root.onclose = () => root.remove()
    return
  }
  const data = saved || {
    version: 1,
    profiles: [],
    clips: {},
    cards: [],
    plans: [],
    settings: { rate: 1, repeats: 1, pause: 2, volume: 0.85, level: 0, rewards: true, auto: false },
    assigned: [],
  }
  const settings = data.settings
  let code = 'ضيف',
    index = 0,
    level = +settings.level,
    profile
  const $ = (id) => root.querySelector('#' + id)
  function learner() {
    profile = data.profiles.find((p) => p.code === code)
    if (!profile) {
      profile = { code, letters: {}, log: [] }
      data.profiles.push(profile)
    }
  }
  learner()
  const sound = player(root, settings, (key) => data.clips[key])
  const report = (msg) => {
    if ($('alertPh')) $('alertPh').textContent = msg
  }
  let saving = Promise.resolve(),
    pending = 0,
    failed = false,
    closing = false
  function warn(ev) {
    ev.preventDefault()
    ev.returnValue = true
  }
  function indicator() {
    root.setAttribute('aria-busy', String(pending > 0))
    if ($('savingPh')) $('savingPh').textContent = pending ? 'جارٍ حفظ التقدّم…' : ''
    if (pending || failed) window.addEventListener('beforeunload', warn)
    else window.removeEventListener('beforeunload', warn)
  }
  function save() {
    const snapshot = structuredClone(data)
    pending++
    indicator()
    const write = saving.then(() => db.save(snapshot))
    // Keep the queue usable after quota failures. Teacher commands must still
    // see the rejection, so a failed import cannot report a successful save.
    saving = write.then(
      () => {
        failed = false
        pending--
        indicator()
      },
      (error) => {
        failed = true
        pending--
        indicator()
        report('تعذّر الحفظ. صدّر نسخة محلية قبل الإغلاق. ' + error.message)
      },
    )
    return write
  }
  function track(kind, value, correct = true, confusion = '') {
    const stat = (profile.letters[index] ??= empty())
    if (kind === 'writing') stat.writing++
    else if (kind === 'result') {
      stat[correct ? 'right' : 'wrong']++
      profile.log.push({ date: new Date().toISOString(), index, level, target: value, correct, confusion })
      if (profile.log.length > 500) profile.log.shift()
    } else if (!stat[kind].includes(value)) stat[kind].push(value)
    else return
    save()
  }
  function motion() {
    root.classList.toggle('still', !!settings.still)
    root.classList.toggle('contrast', !!settings.contrast)
  }
  const hide = () => {
    if (document.hidden) {
      sound.clear()
      root.classList.add('paused')
    } else root.classList.remove('paused')
  }
  document.addEventListener('visibilitychange', hide)
  root.oncancel = (ev) => {
    ev.preventDefault()
    close()
  }
  async function close() {
    if (closing) return
    closing = true
    sound.clear()
    // New game events can arrive while a preceding transaction is finishing.
    while (pending) await saving
    closing = false
    if (failed && !confirm('توجد تغييرات لم تحفظ. هل تريد المغادرة؟')) return
    window.removeEventListener('beforeunload', warn)
    document.removeEventListener('visibilitychange', hide)
    root.close()
    root.remove()
  }
  function render(content, instruction, back = map, cue = 'listen') {
    sound.clear()
    root.classList.remove('won')
    root.innerHTML =
      '<div class="phNav"><button id="phBack">' +
      (back ? 'الخريطة' : 'العودة للمكتبة') +
      '</button><b>عالم الحروف العربية</b><button id="teachPh">للمعلّم</button><button id="optionsPh">الإعدادات</button><button id="leavePh" aria-label="إغلاق">×</button></div><div id="savingPh" role="status"></div><div id="alertPh" role="alert"></div><div class="phPage"><div class="coach">' +
      owl +
      '<div><strong tabindex="-1">' +
      e(instruction) +
      '</strong><span id="cue" role="status"></span></div><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><button id="silence">إيقاف الصوت</button>' +
      (settings.hints ? '<button id="say">اسمع نُورَة</button>' : '') +
      '</div>' +
      content +
      '</div>'
    $('phBack').onclick = back || close
    $('leavePh').onclick = close
    $('optionsPh').onclick = options
    $('teachPh').onclick = async () => {
      const m = await import('./phonics-teacher.js')
      if (root.isConnected) m.teacher(context())
    }
    $('silence').onclick = () => {
      sound.stop()
      $('cue').textContent = ''
    }
    if ($('say')) $('say').onclick = () => sound.speak(cue)
    root.scrollTop = 0
    root.querySelector('.coach strong').focus({ preventScroll: true })
    indicator()
    if (failed) report('توجد تعديلات غير محفوظة. احفظ نسخة محلية.')
    motion()
  }
  function context() {
    return {
      root,
      $,
      render,
      data,
      profile,
      settings,
      index,
      level,
      save,
      sound,
      track,
      map,
      lesson,
      report,
      words: words(),
      choose,
    }
  }
  function choose(value) {
    const key = value.trim().toUpperCase()
    if (key !== 'ضيف' && !/^[A-Z0-9_-]{1,32}$/.test(key)) return report('أدخل رمزًا دون اسم حقيقي')
    code = key
    learner()
    level = +settings.level
    map()
  }
  function words() {
    return [...lessons[index].words, ...data.cards.filter((c) => c.index === index && c.approved)]
  }
  function map() {
    root.classList.remove('won')
    const earned = lessons.filter((l, i) => profile.letters[i]?.games.length)
    const stickers =
      settings.rewards && earned.length
        ? '<details class="stickers"><summary>أصدقائي · ' +
          earned.length +
          ' / ٢٨</summary>' +
          earned.map((l) => art(l.words[0].pic)).join('') +
          '</details>'
        : ''
    const zones = [
      'الحدائق والغابة',
      'الصحراء والمزرعة',
      'الحقول والبحر',
      'الجبال والبركة',
      'السهول والسحاب',
      'القرية والجزر',
      'الأزهار والمرسم',
    ]

    const tiles = lessons.map((l, i) => {
      const s = profile.letters[i] || empty()
      const review = s.wrong > s.right / 4
      return (
        '<button class="islet" data-world-ph="' +
        i +
        '">' +
        art(l.words[0].pic) +
        '<b>' +
        l.letter +
        '</b><span>' +
        l.title +
        '</span><small>' +
        (data.assigned.includes(i) ? 'درسي · ' : '') +
        (review ? 'أراجع · ' : '') +
        s.heard.length +
        '/٧ · ' +
        s.games.length +
        ' ألعاب ' +
        (settings.rewards && s.games.length ? '★' : '') +
        '</small></button>'
      )
    })
    render(
      '<div class="mapTitle"><h1>رِحْلَةُ الْحُرُوفِ</h1><div class="phRow"><label>رمزي <input id="kidCode" maxlength="32" value="' +
        e(code) +
        '"></label><button id="chooseCode">تبديل</button><label>المستوى <select id="levelPh">' +
        select(levels, level) +
        '</select></label></div></div>' +
        stickers +
        '<section class="islands">' +
        Array.from(
          { length: 7 },
          (_, i) =>
            '<div class="region">' +
            zones[i] +
            '</div><div class="islandRow r' +
            i +
            '">' +
            tiles.slice(i * 4, i * 4 + 4).join('') +
            '</div>',
        ).join('') +
        '</section>',
      'أهلًا! أنا نُورَة. اختر جزيرة لِنَلْعَب معًا.',
      null,
      'hello',
    )
    $('chooseCode').onclick = () => choose($('kidCode').value)
    $('levelPh').onchange = () => {
      level = +$('levelPh').value
    }
    root.querySelectorAll('[data-world-ph]').forEach((el) => (el.onclick = () => lesson(+el.dataset.worldPh)))
  }
  function options() {
    const field = (key, title, values) =>
      '<label>' +
      title +
      '<select id="' +
      key +
      '">' +
      values
        .map((v) => '<option ' + (+settings[key] === v ? 'selected' : '') + '>' + v + '</option>')
        .join('') +
      '</select></label>'
    render(
      '<section class="phBox">' +
        field('rate', 'سرعة التشغيل', [0.65, 0.8, 1]) +
        field('pause', 'وقت الترديد بالثواني', [1, 2, 3, 5, 8]) +
        field('repeats', 'مرات التكرار', [1, 2, 3, 4]) +
        '<label>مستوى البداية<select id="level">' +
        select(levels, settings.level) +
        '</select></label>' +
        '<label>الصوت<input type="range" id="volume" min="0" max="1" value="' +
        settings.volume +
        '" step=".05"></label>' +
        Object.entries({
          auto: 'انتقال تلقائي',
          still: 'تقليل الحركة',
          contrast: 'تباين عالٍ',
          rewards: 'مكافآت',
          hints: 'صوت نُورَة · إرشادات آلية غير مُراجَعة',
          effects: 'مؤثّرات خفيفة عند النجاح',
        })
          .map(
            ([key, name]) =>
              '<label><input type="checkbox" id="' +
              key +
              '" ' +
              (settings[key] ? 'checked' : '') +
              '>' +
              name +
              '</label>',
          )
          .join('') +
        '<button id="savePh">حفظ</button></section>',
      'اختر ما يناسبك',
    )
    $('savePh').onclick = () => {
      root
        .querySelectorAll('.phBox input,.phBox select')
        .forEach((el) => (settings[el.id] = el.type === 'checkbox' ? el.checked : +el.value))
      level = settings.level
      save()
      map()
    }
  }
  function lesson(n = index) {
    index = n
    const l = lessons[n],
      list = words()
    const names = ['منفرد', 'أول', 'وسط', 'آخر']
    const parts = [l.name, ...l.sounds, ...l.extra, ...list]
    let selected = l.sounds[0]
    render(
      '<div class="worldPh"><div class="skyPh">' +
        scene(n) +
        '<h2>' +
        l.title +
        '</h2><button class="heroPh" aria-label="' +
        e(list[0].text) +
        '" data-sound="' +
        list[0].id +
        '">' +
        art(list[0].pic) +
        '</button><button class="glyphPh" data-sound="' +
        l.name.id +
        '"><b>' +
        l.letter +
        '</b>' +
        l.name.text +
        '</button></div><div class="wordsPh">' +
        list
          .map(
            (w) =>
              '<button data-sound="' +
              w.id +
              '">' +
              (w.image ? '<img alt="" src="' + w.image + '">' : art(w.pic)) +
              '<span>' +
              e(w.text) +
              '</span></button>',
          )
          .join('') +
        '</div><div class="phRow"><button id="gamesPh" class="phMain">العب وتعلّم</button><button id="writePh">أكتب حرفي</button><button id="guidedPh">درس المستوى · ' +
        levels[level] +
        '</button></div></div><section class="soundBox"><div id="demoPh">' +
        l.letter +
        '</div><div class="cardsPh">' +
        l.sounds
          .map(
            (s, j) =>
              '<button data-sound="' +
              s.id +
              '" class="shade' +
              (j === 6 ? 3 : j % 3) +
              '"><b>' +
              s.text +
              '</b>' +
              labels[j] +
              '<i style="--length:' +
              (j >= 3 && j < 6 ? '78%' : '39%') +
              '"></i></button>',
          )
          .join('') +
        '</div><div class="phRow"><button id="sequencePh" class="phMain">استمع وردّد</button><button id="nextPh">التالي</button><button id="repeatPh">أعد الصوت</button></div><p id="reference">صوت آلي غير مُراجَع · اسأل معلّمك</p><div class="micPh"></div></section><section class="phBox"><div class="shapesPh">' +
        l.shapes.map((s, i) => '<span><b>' + s + '</b>' + names[i] + '</span>').join('') +
        '</div><p>' +
        (l.joins
          ? 'يتصل بما بعده.'
          : 'لا يتصل بالحرف الذي يليه. يظهر في الوسط كما يظهر في الآخر إذا اتصل بما قبله.') +
        ' ' +
        notes[n] +
        '</p><p>السكون يعني أن الحرف لا تتبعه حركة. نقرؤه مع ما قبله.</p><button id="sukunPh">ورشة السُّكون</button>' +
        (l.extra.length
          ? '<details><summary>سكون متقدّم</summary>' +
            l.extra.map((w) => '<button data-sound="' + w.id + '">' + w.text + '</button>').join('') +
            '</details>'
          : '') +
        '</section>',
      'المس الحرف أو إحدى الصور ثم ردّد معي.',
    )
    root.querySelector('.phPage').classList.add('lessonPh')
    sound.speak('learn')
    const demo = $('demoPh')
    function show(s) {
      selected = s
      const j = l.sounds.indexOf(s)
      const before = j === 6 ? s.text.slice(0, -2) : j >= 3 ? l.sounds[j - 3].text : j >= 0 ? l.letter : ''
      const t = e(s.text)
      const grapheme = s.text.match(/^.[\u064b-\u0652]*/u)[0]
      const hit = corePattern(l, s)
      const mark = list.includes(s) ? hit || grapheme : s.text
      const hint =
        j === 6 ? 'نقرأ الحركة ثم نقف على الساكن' : j >= 0 ? labels[j] : hit ? 'ابدأ بالمقطع ' + hit : ''
      demo.setAttribute('aria-label', hint + ' ' + s.text)
      demo.title = hint
      demo.innerHTML =
        '<span>' +
        before +
        '</span> <b>' +
        (list.includes(s) ? '<em>' + e(mark) + '</em>' + e(s.text.slice(mark.length)) : t) +
        '</b>'
      demo.dataset.sound = s.id
      $('reference').textContent = data.clips[s.id]?.approved
        ? 'تسجيل مُعتمَد محليًّا'
        : 'صوت آلي غير مُراجَع · اسأل معلّمك'
    }
    async function run(seq) {
      for (const s of seq) {
        if (!demo.isConnected) return
        show(s)
        if (
          !(await sound.play([s], true, () => {
            if (l.sounds.includes(s)) track('heard', s.id)
            if (list.includes(s)) track('words', s.id)
          }))
        )
          break
      }
    }
    root.querySelectorAll('[data-sound]').forEach(
      (el) =>
        (el.onclick = () => {
          const s = parts.find((a) => a.id === el.dataset.sound)
          run(settings.auto && l.sounds.includes(s) ? l.sounds.slice(l.sounds.indexOf(s)) : [s])
        }),
    )
    $('sequencePh').onclick = () => run(l.sounds)
    $('repeatPh').onclick = () => run([selected])
    $('nextPh').onclick = () => run([l.sounds[(l.sounds.indexOf(selected) + 1) % 7]])
    sound.mic(root.querySelector('.micPh'))
    const games = async (id) => {
      const game = await import('./phonics-games.js')
      if (demo.isConnected) game.games(context(), id)
    }
    for (const w of list.filter((w) => w.image)) {
      const activity = document.createElement('button')
      activity.textContent = 'تحدّي الاستماع · ' + w.text
      activity.onclick = () => games(w.id)
      root.querySelector('.worldPh').append(activity)
    }
    $('sukunPh').onclick = async () => {
      const { sukun } = await import('./phonics-games.js')
      if (demo.isConnected) sukun(context())
    }
    $('gamesPh').onclick = () => games()
    $('writePh').onclick = () => games(12)
    $('guidedPh').onclick = () =>
      level === 5
        ? root.querySelector('.shapesPh').scrollIntoView()
        : level > 6
          ? games([13, 7][level - 7])
          : run(
              [[l.name], l.sounds.slice(0, 3), l.sounds.slice(3, 6), [l.sounds[6]], l.sounds, [], list][
                level
              ],
            )
  }
  map()
}
