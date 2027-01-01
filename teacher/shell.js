import { icon } from '../assets/icons.js'
import { covers } from '../assets/shelves.js'
const sections = [
  [
    'Workspace',
    {
      Library: 'library',
      Planner: 'clipboard-list',
      Resources: 'folder-open',
      'Exam Studio': 'file-pen-line',
      'Question Bank': 'layers',
      'Saved Exams': 'folder-open',
      Backups: 'folder-open',
    },
  ],
  [
    'Create',
    { 'Source Lab': 'files', Listening: 'headphones', 'Game Creator': 'gamepad-2', Presentations: 'layers' },
  ],
  [
    'Practice',
    {
      Classroom: 'graduation-cap',
      'Classroom Live': 'users',
      Scanner: 'scan-line',
      Analytics: 'chart-no-axes-column',
      Quiz: 'clipboard-list',
      Student: 'user-round',
      Parents: 'users',
      'Local AI': 'sparkles',
      About: 'circle-help',
    },
  ],
]
export const navigation = (view) =>
  sections
    .map(
      ([title, group]) =>
        '<small>' +
        title +
        '</small>' +
        Object.entries(group)
          .map(
            ([n, i]) =>
              `<button data-view="${n}" ${n === view ? 'class="active" aria-current="page"' : ''}>${icon(i)}${n}</button>`,
          )
          .join(''),
    )
    .join('')
export const toolbar = () =>
  `<span class="local"><i></i>Local workspace</span><button id="commands" aria-label="Search workspace (Ctrl K)">${icon('search')}<span>Search</span><kbd>Ctrl K</kbd></button><button id="theme"  aria-label="Toggle theme">${icon('moon')}${icon('sun')}</button><button class="primary" data-view="Exam Studio">${icon('plus')} New exam</button>`
const tints = [
  '#fbe6d4',
  '#e9e4ff',
  '#ffe9d7',
  '#d6f2ef',
  '#e2ecff',
  '#fbe1eb',
  '#fff0c6',
  '#e0f2d8',
  '#e9e4ff',
  '#dbeefc',
  '#fbe1eb',
  '#d6f2ef',
  '#ffe9d7',
]
export const gradeName = (g) => (g ? 'Grade ' + g : 'Kindergarten')
export function libraryScreen(root, counts) {
  root.innerHTML = `<section class="banner"><div><span class="edition">${icon('sparkles')} V8.0 BETA</span><h2>What are you teaching?</h2><p>Plan a lesson, draft questions and follow class progress.</p><button data-view="Source Lab" class="primary">Import lesson ${icon('arrow-right')}</button> <button data-view="Planner">My week</button> <button id="tryDemo">Try a sample class</button></div></section>
 <button id="launchPhonics" lang="ar">عالم الحروف العربية · Arabic Phonics World</button><div class="browse"><h2>Browse by grade</h2><div id="levels">${['All grades', 'Elementary', 'Middle', 'High school', 'KG'].map((n, i) => `<button aria-pressed="${!i}">${n}</button>`).join('')}</div></div><div class="grades"></div><p class="muted">General English practice · Includes legacy templates. Review questions before sharing.</p>`
  const levels = root.querySelector?.('#levels')
  if (!levels) return
  const buttons = [...levels.children]
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        buttons.forEach((el) => el.setAttribute('aria-pressed', el === b))
        root.querySelector('.grades').innerHTML = [
          Array.from({ length: 13 }, (_, n) => (n + 1) % 13),
          [1, 2, 3, 4, 5, 6],
          [7, 8, 9],
          [10, 11, 12],
          [0],
        ][i]
          .map(
            (g) =>
              `<button class="shelf" data-grade="${g}" style="--tint:${tints[g]}"><span class="stamp"><img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(covers[g])}"></span><span class="gradeinfo"><strong>${gradeName(g)}</strong><span>${counts[g]} questions</span></span>${icon('chevron-right')}</button>`,
          )
          .join('')
      }),
  )
  buttons[0].onclick()
}
