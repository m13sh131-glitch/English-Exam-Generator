import { readingDrill } from './reading.js'
import { spellingItem } from './spelling.js'
// Stable IDs preserve imports. Contextualized drills remain template practice.
const verbs = {
  play: 'football with friends',
  walk: 'to the library',
  visit: 'the museum',
  clean: 'the classroom',
  watch: 'a nature show',
  study: 'English at home',
  work: 'in the garden',
  cook: 'rice for dinner',
  read: 'a short story',
  write: 'a message',
  go: 'to the park',
  eat: 'an apple',
}
const cap = (s) => s[0].toUpperCase() + s.slice(1)
export function revise(q) {
  if (q.category === 'Reading' && q.source === 'Legacy template practice') return readingDrill(q)
  if (q.category === 'Spelling') return spellingItem(q)
  const match = /^(I|You|He|She|We|They)( will)? ___ (every day|tomorrow|yesterday)\.$/.exec(q.question)
  if (match && q.source === 'Legacy template practice') {
    const [, subject, will, time] = match
    const base = q.options.find((x) => Object.hasOwn(verbs, x))
    if (!base) throw Error('Unknown verb ' + q.id)
    const tense = will ? 'Future with will' : time === 'yesterday' ? 'Simple past' : 'Simple present'
    const rule = will
      ? 'After will use the base verb.'
      : time === 'yesterday'
        ? 'Yesterday places the action in the past.'
        : /^(He|She)$/.test(subject)
          ? 'He and she take the third-person singular present form.'
          : 'Use the base present form with ' + subject + '.'
    return {
      ...q,
      question: tense + ': ' + subject + (will || '') + ' ___ ' + verbs[base] + ' ' + time + '.',
      skill: tense,
      objective: 'Choose the verb form for the time and subject.',
      explanation:
        rule +
        ' ' +
        (base === 'read' && time === 'yesterday'
          ? 'Past read is pronounced like red.'
          : 'The form here is “' + q.correct + '”.'),
    }
  }
  if (q.id === 'E6-0')
    return {
      ...q,
      question: 'The blue bag is heavier ___ the red one.',
      options: ['than', 'then', 'as', 'from'],
      explanation: 'Use than after the comparative heavier.',
    }
  if (q.category === 'Illustrated' && q.question === 'Which label matches the picture?') {
    const title = q.options.some((v) => /^[A-Z]/.test(v))
    const choices = q.options.map((v) => (title ? cap(v) : v)),
      key = title ? cap(q.correct) : q.correct
    const options = choices.includes('hut') ? choices.map((v) => (v === 'hut' ? 'small hut' : v)) : choices
    const correct = key === 'hut' ? 'small hut' : key
    const question = q.options.includes('label') ? 'What does this picture show?' : q.question
    if (title || choices.includes('hut') || q.question !== question)
      return {
        ...q,
        question,
        options,
        correct,
        image: { ...q.image, alt: correct },
        explanation:
          'The supplied illustration depicts ' +
          correct +
          '. Check the picture and alternative labels before assigning.',
      }
  }
  return q
}
// Standalone passages are original drafts for independent educational review.
const passages = [
  [
    'Maha has a red cup and a blue pen. What is blue?',
    'the pen',
    'the cup',
    'the bag',
    'the book',
    'The word blue describes the pen.',
  ],
  [
    'I see two ducks. One swims away. How many ducks stay?',
    'one',
    'two',
    'three',
    'four',
    'One of the two ducks leaves.',
  ],
  [
    'Nora takes her umbrella. Dark clouds cover the sky. What does she expect?',
    'rain',
    'a race',
    'a picnic indoors',
    'a letter',
    'Dark clouds and an umbrella suggest rain.',
  ],
  [
    'The library closes at four. Omar arrives at five. Why can he not borrow a book?',
    'He is too late.',
    'He is too early.',
    'It is lunch time.',
    'He lost a book.',
    'Five is later than the closing time.',
  ],
  [
    'Huda packed water, a map and walking shoes. Which plan would use all three items?',
    'a hike',
    'a concert',
    'a spelling test',
    'a swim',
    'A map and walking shoes help on a hike.',
  ],
  [
    'The glass was fragile, so Sam wrapped it in cloth. What does fragile mean?',
    'easy to break',
    'hard to find',
    'full of water',
    'made of cloth',
    'The wrapping protects the glass from breaking.',
  ],
  [
    'The first bus was full. Rather than wait, Salma cycled. What changed?',
    'her means of travel',
    'her destination',
    'the bus route',
    'the time of the next bus',
    'She used a bicycle instead of a bus.',
  ],
  [
    'The match went ahead despite heavy rain. Which idea does despite introduce?',
    'an unexpected obstacle',
    'a cause of the rain',
    'a sequence of steps',
    'a condition for winning',
    'The match continued even though rain could have stopped it.',
  ],
  [
    'A sign says “Refill here. Help us use fewer bottles.” What action does it encourage?',
    'reuse a container',
    'buy a second bottle',
    'drink less water',
    'leave a full bottle',
    'Refilling the same container reduces the number of bottles needed.',
  ],
  [
    'After shade was added, more people used the park. Which extra fact would most weaken a claim that shade alone caused the increase?',
    'A new bus route opened that week.',
    'The shade covers the benches.',
    'The park has trees.',
    'Visitors prefer cool seats.',
    'A second change offers an alternative explanation.',
  ],
  [
    'Only volunteers in a cycling club answered a survey about journeys to school. Which limitation matters most?',
    'Cyclists may be overrepresented.',
    'No one rides a bicycle.',
    'Volunteers cannot describe journeys.',
    'All pupils belong to the club.',
    'The sample favors people already interested in cycling.',
  ],
  [
    'An editor changes “This policy will reduce waste” to “This policy may reduce waste.” What has changed?',
    'the degree of certainty',
    'the direction of the effect',
    'the policy being discussed',
    'the time frame of the evidence',
    'May presents a possible result without promising it.',
  ],
]
export const originals = passages.map(([question, correct, a, b, c, explanation], i) => ({
  id: 'B4-R' + (i + 1),
  grade: i + 1,
  category: 'Reading',
  skill: i < 2 ? 'Locate details' : i < 8 ? 'Context and inference' : 'Evaluate evidence',
  difficulty: i < 4 ? 'Foundation' : i < 9 ? 'Core' : 'Stretch',
  question,
  correct,
  options: [correct, a, b, c],
  explanation,
  source: 'Original Hub reading draft · beta.4',
  status: 'Pending',
}))
