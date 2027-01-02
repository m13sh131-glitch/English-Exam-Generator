import { lessons, sounds } from './phonics-data.js'
import { validatePlans } from '../teacher/planner.js'
import { unpack } from './phonics-player.js'
const code = /^[A-Z0-9_-]{1,32}$/
const index = (i) => Number.isInteger(i) && i >= 0 && i < 28
const unique = (a, check, max) =>
  Array.isArray(a) && a.length <= max && a.every(check) && new Set(a).size === a.length
const short = (t) => typeof t === 'string' && t.trim().length > 0 && t.length <= 160 && !/[\x00-\x1f]/.test(t)
const integer = (n, max) => Number.isInteger(n) && n >= 0 && n <= max
export function schedule({ start, grade, group, order, per, days, review, exam, minutes }) {
  if (
    !/^\d{4}-\d\d-\d\d$/.test(start) ||
    !Number.isFinite(Date.parse(start)) ||
    !short(grade) ||
    !short(group) ||
    !unique(order, index, 28) ||
    !order.length ||
    !integer(per, 7) ||
    per < 1 ||
    !integer(minutes, 120) ||
    minutes < 5 ||
    !unique([...days, review, exam], (x) => integer(x, 6), 7) ||
    !days.length
  )
    throw Error('تحقّق من التواريخ والأيام والصف. اختر أيامًا مختلفة.')
  const blocks = []
  for (let i = 0; i < order.length; i += per) blocks.push(order.slice(i, i + per))
  blocks.push(order)
  const plans = []
  for (const [week, letters] of blocks.entries()) {
    const end = week === blocks.length - 1
    for (const day of [...days, review, exam]) {
      const position = days.indexOf(day)
      const subset = position < 0 ? letters : letters.filter((_, i) => i % days.length === position)
      if (!subset.length) continue
      const date = new Date(start + 'T00:00:00Z')
      date.setUTCDate(date.getUTCDate() + week * 7 + ((day - date.getUTCDay() + 7) % 7))
      const list = subset.map((i) => lessons[i].letter).join(' ')
      const label = day === exam ? 'تقويم' : day === review || end ? 'مراجعة' : 'درس'
      plans.push({
        date: date.toISOString().slice(0, 10),
        group,
        unit: grade + ' · الأسبوع ' + (week + 1),
        title: label + ' · ' + list,
        objective: 'تمييز أصوات ' + list,
        strategy: 'نمذجة وترديد · ' + minutes + ' دقيقة',
        activity: 'استمع وردّد ثم اختر لعبة واكتب',
        homework: 'راجع الكلمات مع الأسرة',
        assessment: 'ميّز الحركة والمدّ والسكون',
        revision: end ? 'مراجعة شاملة' : list,
        text: [
          'تقديم الحروف ' + list,
          'تمييز الحرف المتحرك',
          'الحركات القصيرة',
          'المدود',
          'السكون',
          'الاستماع والترديد',
          'المفردات المصورة',
          'لعبة تفاعلية',
          'الكتابة',
          'تقويم سريع',
        ]
          .map((s, i) => i + 1 + '. ' + s)
          .join('\n'),
      })
    }
  }
  return validatePlans(plans.sort((a, b) => a.date.localeCompare(b.date)))
}
export async function validateSchool(data) {
  const invalid = () => {
    throw Error('حزمة غير صالحة. احتفظ بنسختك الأصلية.')
  }
  if (
    data?.version !== 1 ||
    !Array.isArray(data.profiles) ||
    data.profiles.length > 500 ||
    !unique(data.assigned, index, 28) ||
    !Array.isArray(data.cards) ||
    data.cards.length > 80 ||
    !data.clips ||
    Array.isArray(data.clips) ||
    typeof data.clips !== 'object'
  )
    invalid()
  const s = data.settings
  if (
    !s ||
    !integer(s.level, 8) ||
    ![1, 2, 3, 4].includes(s.repeats) ||
    ![1, 2, 3, 5, 8].includes(s.pause) ||
    ![1, 0.8, 0.65].includes(s.rate) ||
    !Number.isFinite(s.volume) ||
    s.volume < 0 ||
    s.volume > 1 ||
    ['still', 'auto', 'hints', 'effects', 'contrast', 'rewards'].some(
      (k) => s[k] != null && typeof s[k] !== 'boolean',
    )
  )
    invalid()
  validatePlans(data.plans)
  const ids = new Set(sounds.map((x) => x.id))
  for (const c of data.cards) {
    if (
      !index(c.index) ||
      !short(c.text) ||
      !/^[\u0621-\u0652 ]{1,30}$/.test(c.text) ||
      typeof c.image !== 'string' ||
      typeof c.id !== 'string' ||
      !c.text.startsWith(lessons[c.index].letter) ||
      !/^custom-[a-f0-9-]{36}$/.test(c.id) ||
      ids.has(c.id) ||
      !short(c.source) ||
      !short(c.license) ||
      typeof c.approved !== 'boolean' ||
      !/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(c.image) ||
      c.image.length > 200000
    )
      invalid()
    const bytes = Uint8Array.from(atob(c.image.split(',')[1]), (x) => x.charCodeAt(0))
    const { imageBounds } = await import('../teacher/source.js')
    if (imageBounds(bytes).some((v) => v > 640)) invalid()
    ids.add(c.id)
  }
  for (const card of data.cards) if (card.approved && !data.clips[card.id]?.approved) invalid()
  for (const [id, clip] of Object.entries(data.clips)) {
    if (
      !ids.has(id) ||
      !short(clip.source) ||
      !short(clip.license) ||
      typeof clip.approved !== 'boolean' ||
      (clip.approved && !short(clip.reviewer)) ||
      !['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav'].includes(clip.type) ||
      typeof clip.data !== 'string' ||
      clip.data.length > 2000000 ||
      !/^[a-zA-Z0-9+/=]+$/.test(clip.data)
    )
      invalid()
    if (unpack(clip).size < 50) invalid()
  }
  if (
    !unique(
      data.profiles.map((p) => p.code),
      (v) => typeof v === 'string' && (v === 'ضيف' || code.test(v)),
      500,
    )
  )
    invalid()
  for (const p of data.profiles) {
    if (!Array.isArray(p.log) || p.log.length > 500 || !p.letters || Array.isArray(p.letters)) invalid()
    for (const entry of p.log)
      if (
        !short(entry.date) ||
        !index(entry.index) ||
        !integer(entry.level, 8) ||
        !short(entry.target) ||
        typeof entry.correct !== 'boolean' ||
        typeof entry.confusion !== 'string' ||
        entry.confusion.length > 160
      )
        invalid()
    for (const [key, a] of Object.entries(p.letters)) {
      if (
        !index(+key) ||
        !unique(a.heard, (id) => lessons[key].sounds.some((x) => x.id === id), 7) ||
        !unique(a.words, (id) => ids.has(id), 85) ||
        !unique(a.games, (v) => integer(v, 20) && v > 0, 20) ||
        ![a.right, a.wrong, a.writing].every((v) => integer(v, 1e7))
      )
        invalid()
    }
  }
  return data
}
export function reports(profiles) {
  const scores = [
    ['رمز', 'حرف', 'استماع', 'المقاطع', 'ألعاب', 'مفردات', 'كتابة', 'صحيح', 'محاولات أخرى', 'اقتراح'],
  ]
  const history = [['التاريخ', 'رمز', 'حرف', 'المستوى', 'المطلوب', 'الاختيار', 'النتيجة']]
  const name = (v) => sounds.find((x) => x.id === v)?.text ?? v
  for (const child of profiles) {
    for (const [i, v] of Object.entries(child.letters)) {
      const remaining = lessons[i].sounds.filter((x) => !v.heard.includes(x.id))
      scores.push([
        child.code,
        lessons[i].letter,
        v.heard.length,
        v.heard.map((id) => name(id)).join(' '),
        v.games.length,
        v.words.length,
        v.writing,
        v.right,
        v.wrong,
        v.wrong > v.right / 4
          ? 'مراجعة الأصوات المتشابهة'
          : remaining.length
            ? 'استمع إلى ' + remaining.map((s) => s.text).join(' ')
            : 'بناء كلمة',
      ])
    }
    if (!Object.keys(child.letters).length) scores.push([child.code, 'لم يبدأ'])
    for (const row of child.log)
      history.push([
        row.date,
        child.code,
        lessons[row.index].letter,
        row.level + 1,
        name(row.target),
        name(row.confusion),
        row.correct ? 'صحيح' : 'مراجعة',
      ])
  }
  return [scores, history]
}
