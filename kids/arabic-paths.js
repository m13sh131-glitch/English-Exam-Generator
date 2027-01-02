// A contextual guide starts or ends at the baseline anchor (110,75) or
// (10,75). The short horizontal segments show the connection to a neighbour.
// Dots are separate strokes and stay in the same order as the base letter.
export const connected = {}
function forms(letters, initial, medial, final, dots = {}) {
  for (const c of letters) {
    const marks = dots[c] || ''
    if (initial) connected[c + 'ـ'] = initial + marks
    if (medial) connected['ـ' + c + 'ـ'] = medial + marks
    connected['ـ' + c] = final + marks
  }
}
forms('ا', null, null, 'M110 75H56L54 16')
forms(
  'بثتني',
  'M84 45Q95 75 61 75H10',
  'M110 75H85Q67 75 67 49Q69 75 48 75H10',
  'M110 75H91Q80 75 80 53C89 98 8 101 17 54',
  {
    ب: ' M54 101h5',
    ت: ' M69 33h5 M46 33h5',
    ث: ' M57 17h5 M69 33h5 M46 33h5',
    ن: ' M57 34h5',
    ي: ' M66 102h5 M44 102h5',
  },
)
connected['ـن'] = 'M110 75H91Q82 75 82 46C108 116 8 115 26 54 M53 49h5'
connected['ـي'] = 'M110 75H86C56 73 34 63 66 62C112 62 24 129 15 65 M58 105h5 M39 105h5'
forms(
  'جحخ',
  'M39 47Q48 31 68 42L93 56Q63 75 10 75',
  'M110 75Q87 75 76 55Q46 32 30 48Q62 47 83 58Q52 75 10 75',
  'M110 75Q88 75 79 55Q46 25 28 46Q59 42 83 54C11 58 9 115 82 99',
  { ج: ' M55 85h5', خ: ' M49 21h5' },
)
forms('دذ', null, null, 'M110 75Q81 78 69 38Q105 85 26 79', { ذ: ' M58 20h5' })
forms('رز', null, null, 'M110 75Q80 75 80 49Q93 88 25 100', { ز: ' M73 26h5' })
forms(
  'سش',
  'M100 49Q102 84 77 69Q65 81 55 64Q55 75 38 75H10',
  'M110 75Q92 75 94 52Q94 84 73 69Q59 80 50 62Q50 75 33 75H10',
  'M110 75Q99 75 99 53Q99 85 81 70Q63 85 55 64C65 111 4 110 16 72',
  { ش: ' M65 21h5 M76 36h5 M54 36h5' },
)
forms(
  'صض',
  'M38 72Q89 19 97 54Q108 83 38 72Q31 62 29 68Q26 75 10 75',
  'M110 75H43Q92 20 97 57Q102 81 43 75Q31 61 28 70Q24 75 10 75',
  'M110 75H52Q93 24 98 56Q104 81 52 75Q46 63 44 70C47 107 6 110 14 75',
  { ض: ' M82 22h5' },
)
forms(
  'طظ',
  'M32 75Q83 14 94 55Q102 75 55 75H10 M47 14V58',
  'M110 75H33Q85 11 93 55Q102 75 55 75H10 M47 14V58',
  'M110 75H33Q85 11 93 55Q102 75 55 75H25 M47 14V58',
  { ظ: ' M80 19h5' },
)
forms(
  'عغ',
  'M72 39Q46 21 41 51Q39 69 64 63L92 52Q58 75 10 75',
  'M110 75Q65 75 35 45Q54 26 81 44Q61 75 10 75',
  'M110 75Q75 75 39 40Q63 26 85 39C24 70 3 108 86 99',
  { غ: ' M57 12h5' },
)
forms(
  'فق',
  'M72 55C40 48 73 19 81 44Q97 75 52 75H10',
  'M110 75C36 75 54 22 75 40Q92 61 40 75H10',
  'M110 75Q76 74 74 46C75 21 42 57 72 58C95 99 5 94 19 57',
  { ف: ' M68 15h5', ق: ' M78 15h5 M56 15h5' },
)
connected['ـق'] = 'M110 75Q78 75 76 45C74 22 48 52 76 55C99 105 6 118 24 60 M77 16h5 M55 16h5'
forms(
  'ك',
  'M94 15L48 46Q114 75 55 75H10',
  'M110 75H88L47 46L88 16 M47 46Q107 75 52 75H10',
  'M110 75Q83 75 83 17L85 72Q85 94 33 86Q15 84 22 60 M61 34L43 49Q65 47 46 62',
)
forms(
  'ل',
  'M70 13L73 53Q75 75 42 75H10',
  'M110 75Q72 75 68 55L65 13 M68 55Q71 75 39 75H10',
  'M110 75Q78 75 78 53L75 13 M78 53C100 111 11 115 25 66',
)
forms(
  'م',
  'M52 66C55 28 105 77 72 75Q57 74 51 65Q44 75 10 75',
  'M110 75Q74 75 55 57C55 28 93 67 70 74Q58 76 55 57Q52 75 10 75',
  'M110 75Q80 74 62 57C63 26 99 72 72 73Q58 74 62 57Q26 56 37 78L41 106',
)
forms(
  'ه',
  'M43 28C134 70 80 97 48 55C34 31 112 58 58 72Q43 75 10 75',
  'M110 75C66 75 39 38 62 32C89 22 58 113 37 95Q21 76 10 75',
  'M110 75Q79 75 76 40C28 44 16 95 77 79L76 40',
)
forms('و', null, null, 'M110 75H78C27 75 65 22 77 55Q94 91 26 104')

const hamza = 'M70 11Q54 6 50 16Q52 21 74 20L47 27'
const specials = {
  أ: 'M59 36L62 96 ' + hamza,
  إ: 'M59 12L62 79 M70 89Q54 84 50 94Q52 99 74 98L47 105',
}
const marks = {
  'َ': 'M74 -8L47 -2',
  'ِ': 'M74 119L47 125',
  'ُ': 'M56 -8C38 -8 62 -25 62 -12Q62 -5 47 1',
  'ْ': 'M62 -12C49 -12 51 1 61 1C72 1 72 -12 62 -12',
}
// The workshop inventory has one vowel, then a closed consonant.
// In the illustrated words the join may continue to a third letter.
export function closedGuide(text, guides) {
  const [first, second, third] = text.match(/[أإء-ي][ً-ْ]*/gu)
  const joins = (c) => !'اأإدذرزو'.includes(c)
  const link = joins(first[0])
  const keys = [
    first[0] + (link ? 'ـ' : ''),
    (link ? 'ـ' : '') + second[0] + (third && joins(second[0]) ? 'ـ' : ''),
  ]
  const strokes = keys.flatMap((key, i) => {
    const base = connected[key] || specials[key] || guides[key]
    return base.split(' M').map((part, j) => ({ path: (j ? 'M' : '') + part, x: i ? 10 : link ? 110 : 130 }))
  })
  strokes.push({ path: marks[first[1]], x: link ? 110 : 130 }, { path: marks['ْ'], x: 10 })
  return { strokes, link, keys, pair: first + second }
}
