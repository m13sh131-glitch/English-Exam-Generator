import { progress, directory, removeStudent } from '../shared/progress.js'
import { csv } from './insights.js'
import { download } from '../shared/storage.js'

const ratio = (n, d) => (d ? Math.round((100 * n) / d) + '%' : '—')
export function groups(root, activities, current, commit) {
  const $ = (id) => root.querySelector('#' + id)
  const source = directory(activities)
  const options = $('knownClasses')
  options.replaceChildren(...[...source.keys()].map((code) => new Option(code, code)))
  $('copyClass').disabled = !source.size
  $('copyClass').onclick = () => {
    const code = options.value
    if (!source.has(code)) return
    if (
      $('roster').value.trim() &&
      !confirm(
        document.documentElement.lang === 'ar' ? 'استبدال مسودة القائمة؟' : 'Replace the roster draft?',
      )
    )
      return
    $('groupCode').value = code
    $('roster').value = source.get(code).join('\n')
    $('attendance').textContent =
      document.documentElement.lang === 'ar'
        ? 'راجع القائمة ثم احفظها.'
        : 'Check the roster and save to apply.'
  }
  const panel = $('groupProgress')
  panel.replaceChildren()
  if (!current.group) return
  const totals = progress(activities, current)
  panel.innerHTML =
    '<h3></h3><p data-safety>Percentages use marks on submitted work. Missing activities are listed separately.</p><label>Student code<select id="groupLearner"></select></label><div id="groupTotals" aria-live="polite"></div><button id="groupCSV">Download class progress</button><button id="forgetCode">Delete code from this class</button>'
  panel.querySelector('h3').textContent = current.group
  const list = $('groupLearner')
  list.replaceChildren(...totals.map((r, i) => new Option(r.code, i)))
  $('groupCSV').disabled = $('forgetCode').disabled = !totals.length
  const ar = document.documentElement.lang === 'ar'
  const show = () => {
    const student = totals[list.value]
    if (!student) return
    const out = $('groupTotals')
    const skills = [...student.skills].map(([skill, [points, max]]) => skill + ' · ' + ratio(points, max))
    const lines = [
      student.earned + ' / ' + student.possible + ' · ' + ratio(student.earned, student.possible),
      (ar ? 'المسلّمة · ' : 'Submitted · ') + student.submitted,
      (ar ? 'غير المسلّمة · ' : 'Missing · ') + (student.missing.join(', ') || '—'),
      ...skills,
    ]
    out.replaceChildren(
      ...lines.map((value) => {
        const p = document.createElement('p')
        p.textContent = value
        return p
      }),
    )
  }
  list.onchange = show
  show()
  $('groupCSV').onclick = () =>
    download(
      'class-progress.csv',
      csv([
        ['Group', 'Code', 'Submitted', 'Earned', 'Possible', 'Percent', 'Missing', 'Skills'],
        ...totals.map((s) => [
          current.group,
          s.code,
          s.submitted,
          s.earned,
          s.possible,
          ratio(s.earned, s.possible),
          s.missing.join(' / '),
          [...s.skills].map(([skill, [n, d]]) => skill + ' ' + ratio(n, d)).join(' / '),
        ]),
      ]),
      'text/csv',
    )
  $('forgetCode').onclick = async () => {
    const code = totals[list.value]?.code
    if (
      !code ||
      !confirm(
        (ar
          ? 'حذف جميع نتائج هذا الرمز من صفه وإزالته من قوائمه؟ تبقى النسخ المصدّرة منفصلة.'
          : 'Delete this code and its results from every activity in this class? Existing exported copies remain.') +
          '\n' +
          current.group +
          ' · ' +
          code,
      )
    )
      return
    try {
      await commit(removeStudent(activities, current, code))
    } catch (error) {
      $('attendance').textContent = error.message
    }
  }
}
