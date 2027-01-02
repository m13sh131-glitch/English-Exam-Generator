// Four facts per context. Keep the legacy numeric answer and ID for existing
// grade reports. These are reading drills, never independent authored passages.
const contexts = [
  ['checked the shop list.', ['pens', 'books', 'balls', 'hats'], ['pens', 'books', 'balls', 'hats']],
  ['visited a farm.', ['ducks', 'goats', 'hens', 'cows'], ['ducks', 'goats', 'hens', 'cows']],
  [
    'made a plan.',
    ['Sunday', 'Monday', 'Tuesday', 'Wednesday'],
    ['Sunday', 'Monday', 'Tuesday', 'Wednesday'],
  ],
  [
    'counted the books on four shelves.',
    ['poetry', 'science', 'history', 'art'],
    ['poems', 'experiments', 'the past', 'painting'],
  ],
  [
    'read the club notice. Each club meets in a different room.',
    ['astronomy', 'drama', 'cooking', 'photography'],
    ['watching the stars', 'acting in a play', 'making a meal', 'taking pictures'],
  ],
  [
    'filed travel notes by page in a journal.',
    ['departure', 'arrival', 'accommodation', 'return'],
    ['leaving home', 'reaching the destination', 'where the group stayed', 'the journey back'],
  ],
  [
    'studied a rescue map. Only the numbered points in the key are safe to use.',
    ['first aid', 'water station', 'assembly point', 'information desk'],
    [
      'someone who needs a bandage',
      'a walker with an empty bottle',
      'a class gathering after the alarm',
      'a visitor asking for directions',
    ],
  ],
  [
    'is checking the contest rules. Each action has a numbered form.',
    ['register', 'submit a project', 'correct an entry', 'withdraw'],
    [
      'join the contest',
      'send in the finished work',
      'fix a mistake after submission',
      'leave the competition',
    ],
  ],
  [
    'indexed four sources for a local history project by file number.',
    [
      'a diary written during the flood',
      'a rainfall chart',
      'a current map of the valley',
      'a recent opinion column',
    ],
    [
      'a firsthand account from the time of the event',
      'measured changes in precipitation',
      'the present location of a village',
      'a contemporary argument about what ought to change',
    ],
  ],
  [
    'compared four training programmes. Each figure is a minimum requirement for the application.',
    ['mentoring hours', 'portfolio samples', 'references', 'months of experience'],
    [
      'time spent guiding younger learners',
      'examples of previous work',
      'people willing to recommend the applicant',
      'time already spent in the field',
    ],
  ],
  [
    'catalogued evidence from a field study. The figures identify appendices, not observations.',
    ['the sampling protocol', 'raw measurements', 'a calibration log', 'the limitations section'],
    [
      'how sites were selected',
      'the original readings before averaging',
      'whether instruments were checked for accuracy',
      'why the results may not generalise',
    ],
  ],
  [
    'read a programme report. Only schools with complete records were assessed.',
    [
      'schools invited',
      'schools participating',
      'schools with complete records',
      'schools meeting the improvement threshold',
    ],
    [
      'the reach of the initial recruitment effort',
      'uptake, irrespective of missing data',
      'the denominator for the proportion assessed as successful',
      'the numerator for the proportion reaching the threshold',
    ],
  ],
]

const prompts = [
  (name) => 'How many ' + name + '?',
  (name) => 'How many ' + name + '?',
  (day) => 'How many pages on ' + day + '?',
  (topic) => 'How many books are on the shelf for ' + topic + '?',
  (activity) => 'Which room is for ' + activity + '?',
  (stage) => 'Which page covers ' + stage + '?',
  (person) => 'Which point would help ' + person + '?',
  (action) => 'Which form is needed to ' + action + '?',
  (evidence) => 'Which file provides ' + evidence + '?',
  (requirement) => 'Which minimum applies to ' + requirement + '?',
  (evidence) => 'Which appendix should a reviewer consult to check ' + evidence + '?',
  (group) => 'Which table supplies ' + group + '?',
]
const labels = [
  '',
  '',
  'pages to read',
  'books',
  'room numbers',
  'page numbers',
  'map key',
  'form numbers',
  'files',
  'requirements',
  'appendices',
  'table numbers',
]
export function readingDrill(q) {
  const [intro, facts, meanings] = contexts[q.grade - 1]
  const name = q.question.split(' ')[0]
  const number = Number(q.correct)
  const group = ['Ali', 'Sara', 'Omar', 'Lina', 'Mona', 'Adam', 'Nora', 'Sami'].indexOf(name)
  if (group < 0 || !Number.isInteger(number) || number < 1 || number > 20)
    throw Error('Unexpected reading drill ' + q.id)
  // Each block uses every numeric rank equally. Rotate the requested fact
  // independently of key rank, avoiding an always-first or always-smallest cue.
  const target = (group + Math.floor((number - 1) / 4) + q.grade) % 4
  const first = 1 + 4 * Math.floor((number - 1) / 4)
  const values = facts.map((_, i) =>
    String(first + ((number - first + (i - target) * (group % 2 ? 3 : 1) + 12) % 4)),
  )
  const label = labels[q.grade - 1]
  const detail = facts.map((fact, i) => fact + ' (' + values[i] + ')').join(', ')
  const question =
    name +
    ' ' +
    intro +
    ' ' +
    (label ? label[0].toUpperCase() + label.slice(1) + ' · ' : '') +
    detail +
    '. ' +
    prompts[q.grade - 1](meanings[target])
  return {
    ...q,
    question,
    options: values,
    skill: 'Reading',
    objective:
      q.grade < 4
        ? 'Locate a requested detail among competing facts.'
        : 'Match a paraphrased description to its supporting detail.',
    explanation:
      'Look for “' +
      facts[target] +
      '” in the list. ' +
      (facts[target] === meanings[target] ? '' : 'It matches “' + meanings[target] + '”. ') +
      'The listed figure is ' +
      q.correct +
      '.',
  }
}
