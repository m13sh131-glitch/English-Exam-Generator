// Original practice sets. Teachers decide whether an activity fits their class.
const sets = [
  [
    'Weather words',
    3,
    'game',
    'dictation',
    'Listen and spell words for weather.',
    [
      ['Water falling in drops', 'rain'],
      ['Moving air', 'wind'],
      ['A white or gray shape in the sky', 'cloud'],
      ['Frozen flakes falling from the sky', 'snow'],
      ['The sound after lightning', 'thunder'],
      ['A bright flash in a storm', 'lightning'],
    ],
  ],
  [
    'At the library',
    4,
    'game',
    'tiles',
    'Build each word from its clue.',
    [
      ['A row of books rests on this.', 'shelf'],
      ['A person who writes a book', 'author'],
      ['The name of a book', 'title'],
      ['Take a book home for a short time', 'borrow'],
      ['Give the book back', 'return'],
      ['The protective outside of a book', 'cover'],
    ],
  ],
  [
    'Yesterday and today',
    5,
    'flashcards',
    null,
    'Recall the simple past of common verbs.',
    [
      ['go', 'went'],
      ['see', 'saw'],
      ['bring', 'brought'],
      ['write', 'wrote'],
      ['catch', 'caught'],
      ['take', 'took'],
      ['give', 'gave'],
      ['find', 'found'],
    ],
  ],
  [
    'Science in class',
    6,
    'worksheet',
    null,
    'Select the most precise verb for each investigation step.',
    [
      ['Use a ruler to ___ the length.', 'measure'],
      ['Write down your result to ___ it.', 'record'],
      ['Look closely at a leaf to ___ its shape.', 'observe'],
      ['Say what you think will happen next.', 'predict'],
      ['Find differences between two samples.', 'compare'],
      ['Put objects into groups by their properties.', 'classify'],
    ],
  ],
  [
    'Cause and contrast',
    8,
    'exam',
    null,
    'Connect ideas using evidence from each sentence.',
    [
      ['We stayed inside ___ it was raining.', 'because'],
      ['It was raining, ___ we stayed inside.', 'so'],
      ['___ the rain, our match continued.', 'Despite'],
      ['___ it was raining, we continued playing.', 'Although'],
    ],
  ],
  ['Reading for evidence', 7, 'presentation', null, 'Distinguish observations from inferences.'],
]
export const collection = sets.map(([title, grade, kind, mode, objective, pairs]) => {
  const content = pairs
    ? {
        grade,
        mode,
        objective,
        difficulty: 2,
        audio: '',
        items: pairs.map(([question, correct], i) => {
          const options = [1, 2, 3].map((offset) => pairs[(i + offset) % pairs.length][1])
          options.splice(i % 4, 0, correct)
          return { question, correct, options }
        }),
      }
    : [
        ['Title', title, objective],
        [
          'Reading',
          'The quiet yard',
          'At noon, the schoolyard was empty. A wet football lay beside the gate. Small puddles covered the path.',
        ],
        [
          'Quiz',
          'What was beside the gate?',
          'Choose the observation.',
          'A wet football',
          ['A wet football', 'A yellow bag', 'A bus', 'A notebook'],
        ],
        [
          'Quiz',
          'Which statement is an inference?',
          'Explain which words support it.',
          'It may have rained.',
          ['The yard was empty.', 'It was noon.', 'It may have rained.', 'The path had puddles.'],
        ],
        [
          'Listening',
          'A different explanation',
          'A caretaker had just washed the path. How does this change your thinking?',
        ],
        [
          'Reading',
          'Exit ticket',
          'Write one observation and one possible explanation. Underline the evidence.',
        ],
      ].map(([kind, title, body, answer = '', options = []]) => ({
        kind,
        title,
        body,
        answer,
        options,
        notes: '',
      }))
  return {
    title,
    grade,
    kind,
    objective,
    content,
    author: 'English Teacher Hub contributors',
    license: 'MIT',
  }
})
