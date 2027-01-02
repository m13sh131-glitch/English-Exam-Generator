// Original vector parts. Every identifier comes from the bundled curriculum.
const ink = '#362750',
  gold = '#ffbc32',
  pink = '#ff627a',
  blue = '#43baf1',
  grass = '#16b885',
  cream = '#fff2cd',
  white = '#fff',
  brown = '#ae5e36',
  violet = '#8954ca'
const c = (x, y, r, color, h = r) =>
  '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + h + '" fill="' + color + '"/>'
const p = (d, color = 'none', line = 'none', w = 4) =>
  '<path d="' +
  d +
  '" fill="' +
  color +
  '" stroke="' +
  line +
  '" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
  w +
  '"/>'
const r = (x, y, w, h, color, rx = 7) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  rx +
  '" fill="' +
  color +
  '"/>'
const g = (cls, body, tf = '') => '<g class="' + cls + '" transform="' + tf + '">' + body + '</g>'
const group = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const wheel = (n, x, y, fn) =>
  group(n, (i) => g('', fn(i), 'rotate(' + (i * 360) / n + ' ' + x + ' ' + y + ')'))
const shine = (x, y) => c(x, y, 5, '#ffffffaa', 8)
const eye = (x, y) => c(x, y, 5, ink, 7) + c(x + 1, y - 3, 2, white)
const face = (x = 60, y = 62) =>
  g(
    '',
    eye(x - 13, y) +
      eye(x + 13, y) +
      c(x - 22, y + 8, 6, '#ff8a87', 3) +
      c(x + 22, y + 8, 6, '#ff8a87', 3) +
      p('M' + (x - 6) + ' ' + (y + 7) + 'q6 8 12 0', 'none', ink, 3),
  )
const leaf = p('M59 40Q55 10 92 13Q90 38 59 40', grass) + p('M59 38L76 24', 'none', '#138363', 3)
const star = p('M60 9L75 41L111 45L85 71L91 106L60 90L29 106L35 71L9 45L45 41Z', gold, '#f79430', 5)
const cloud = c(37, 65, 26, white) + c(59, 50, 32, white) + c(86, 63, 25, white) + r(27, 65, 67, 26, white)
const flower = (color) =>
  g(
    'bloom',
    wheel(8, 60, 59, () => c(60, 33, 15, color, 23)) +
      c(60, 59, 23, gold) +
      g('', face(), 'translate(21 18) scale(.65)'),
  )
const leg = (x, color) => r(x, 73, 12, 35, color) + r(x, 100, 13, 9, brown)
const animal = {
  lion: gold,
  rabbit: '#f8f1ff',
  bear: '#be8054',
  fox: '#ff8540',
  wolf: '#8891ac',
  cat: '#ffb255',
  dog: '#cd7b49',
  mouse: '#9fa3ba',
  sheep: '#fffbec',
  frog: '#7fdb57',
  elephant: '#9a9fea',
  gazelle: '#f9b365',
  camel: '#efae60',
  horse: '#d58756',
  giraffe: gold,
  croc: '#80c747',
  lizard: '#7faa56',
}
function pet(id, a) {
  const wild = ['camel', 'horse', 'gazelle', 'giraffe'].includes(id)
  if (wild)
    return g(
      'walk',
      p('M93 65Q114 59 109 82', 'none', a, 6) +
        leg(33, a) +
        leg(50, a) +
        leg(79, a) +
        leg(92, a) +
        c(68, 70, 36, a, 20) +
        (id === 'camel' ? c(69, 54, 18, a, 23) : id === 'horse' ? p('M54 68L40 25L53 22L71 61', brown) : '') +
        p('M26 70L27 32H47L58 69', a) +
        (id === 'gazelle' ? p('M46 23Q67 10 54 5M31 22L37 6', 'none', ink) : c(47, 22, 6, a, 12)) +
        (id === 'giraffe'
          ? p('M26 26V9M39 28V9', 'none', brown, 5) +
            c(64, 71, 8, brown) +
            c(88, 64, 6, brown) +
            c(40, 58, 5, brown)
          : '') +
        c(34, 35, 21, a, 18) +
        c(23, 42, 18, cream, 11) +
        c(14, 40, 2, brown) +
        eye(36, 31) +
        p('M16 47q6 4 10 0', 'none', ink, 2),
    )
  if (id === 'croc' || id === 'lizard')
    return g(
      'walk',
      p('M9 75Q40 43 69 62Q95 81 110 39Q107 94 63 89L13 88Z', a) +
        c(37, 57, 18, a) +
        eye(35, 53) +
        p('M10 76H44', 'none', ink, 3) +
        r(42, 80, 12, 20, a) +
        r(76, 80, 12, 20, a),
    )
  const ears =
    id === 'elephant'
      ? c(26, 59, 25, a, 38) +
        c(94, 59, 25, a, 38) +
        c(26, 59, 15, '#e1bbf7', 25) +
        c(94, 59, 15, '#e1bbf7', 25)
      : id === 'rabbit'
        ? c(43, 32, 12, a, 30) +
          c(77, 32, 12, a, 30) +
          c(43, 23, 6, '#ffb2ba', 17) +
          c(77, 23, 6, '#ffb2ba', 17)
        : ['fox', 'wolf', 'cat'].includes(id)
          ? p('M20 66L22 14L55 39H65L98 14L100 66', a) + p('M29 47V29L47 44M91 47V29L73 44', '#ffafad')
          : c(33, 40, 19, a) + c(87, 40, 19, a)
  return g(
    'bob',
    (id === 'lion'
      ? wheel(13, 60, 60, () => c(60, 24, 19, '#da6523'))
      : id === 'sheep'
        ? wheel(12, 60, 60, () => c(60, 27, 17, white))
        : ears) +
      c(60, 65, 42, id === 'sheep' ? '#ae7b59' : a, 39) +
      (id === 'dog' ? c(25, 52, 14, brown, 30) + c(95, 52, 14, brown, 30) + c(75, 58, 14, white, 17) : '') +
      (id === 'frog'
        ? c(39, 40, 17, white) +
          c(81, 40, 17, white) +
          eye(39, 40) +
          eye(81, 40) +
          p('M35 69Q60 92 85 69', pink, ink, 3)
        : c(60, 76, 24, cream, 17) + face() + c(60, 71, 6, ink, 4)) +
      (id === 'elephant'
        ? g('trunk', p('M60 72Q57 123 90 91', 'none', '#797fcc', 15))
        : id === 'cat'
          ? p('M33 73L14 70M34 79L14 83M87 73L106 70M86 79L106 83', 'none', ink, 2)
          : '') +
      shine(40, 44),
  )
}
const birds = {
  duck: '#ffda46',
  hoopoe: '#ee9251',
  falcon: '#945744',
  crow: '#434665',
  hen: white,
  dove: '#fcf6ff',
  bird: blue,
}
function bird(id, a) {
  return g(
    'bob',
    p('M52 90L43 107H55M76 90L73 107H83', 'none', '#ec8423', 6) +
      p('M65 71L108 43Q112 75 90 83', a) +
      c(62, 73, 39, a, 24) +
      (id === 'hoopoe'
        ? group(5, (i) =>
            g('', p('M45 42L63 8', 'none', a, 9) + c(63, 8, 5, ink), 'rotate(' + i * 15 + ' 45 42)'),
          )
        : id === 'hen'
          ? c(44, 23, 11, pink) + c(55, 29, 10, pink)
          : '') +
      c(42, 48, 26, a) +
      p(
        id === 'hoopoe' ? 'M21 46L1 70L29 53' : 'M24 44Q-8 46 13 57L27 57',
        id === 'hoopoe' ? ink : '#fb832d',
      ) +
      c(36, 43, 9, white) +
      eye(36, 43) +
      c(47, 54, 6, '#ff9782', 3) +
      g(
        'wing',
        p(
          'M55 64Q66 54 101 58Q90 96 58 82Z',
          id === 'hoopoe' ? ink : id === 'duck' ? '#ffab1a' : id === 'crow' ? '#68698d' : '#e6bd99',
        ) + p('M69 63L89 79M80 61L95 72', 'none', cream, 4),
      ),
  )
}
const produce = {
  apple: '#fc4651',
  pomegranate: '#df3158',
  tomato: '#ef4635',
  lemon: '#ffdd24',
  pumpkin: '#ff9831',
  fig: '#904499',
  berry: '#fb4572',
}
const still = {
  star,
  cloud: cloud + face(),
  sun: wheel(12, 60, 60, () => r(56, 4, 8, 16, '#fb9c23')) + c(60, 60, 36, '#ffce36') + face(),
  banana: p('M31 16Q37 88 104 72Q96 102 60 100Q13 94 20 31L18 15Z', '#ffdb42', '#e99126', 5) + face(55, 75),
  grapes:
    leaf +
    group(4, (y) =>
      group(
        4 - y,
        (x) =>
          c(30 + x * 20 + y * 10, 46 + y * 17, 13, x % 2 ? violet : '#ab70eb') +
          c(26 + x * 20 + y * 10, 41 + y * 17, 3, '#eac7ff'),
      ),
    ),
  daisy: flower(pink),
  rose: flower('#ed4070') + p('M40 37Q89 18 84 53Q78 78 50 65Q37 52 65 46', 'none', '#f84e80', 6),
  fish: g(
    'swim',
    p('M77 58L109 28Q102 62 110 90Z', '#fa6a38') +
      c(54, 60, 42, '#ff9349', 32) +
      p('M54 31Q42 61 54 88M73 36Q63 60 73 84', 'none', cream, 9) +
      eye(32, 51) +
      p('M18 64Q25 72 33 65', 'none', ink, 3),
  ),
  bee:
    c(49, 39, 20, white, 25) +
    c(77, 38, 21, white, 22) +
    c(60, 65, 43, gold, 29) +
    p('M67 41Q54 64 67 89M85 49Q78 67 85 83', 'none', ink, 8) +
    eye(35, 61) +
    c(42, 74, 5, pink),
  door:
    r(23, 10, 74, 100, brown) +
    r(30, 17, 60, 93, ink) +
    g('hinge', r(30, 17, 60, 93, '#e99042') + r(38, 26, 44, 30, cream) + c(77, 75, 6, gold)),
  butterfly:
    g(
      'flap',
      c(34, 41, 25, pink, 29) +
        c(86, 41, 25, pink, 29) +
        c(36, 80, 20, violet) +
        c(84, 80, 20, violet) +
        c(30, 37, 11, gold) +
        c(90, 37, 11, gold),
    ) +
    r(55, 32, 10, 62, ink) +
    p('M60 35L48 19M61 35L72 19', 'none', ink),
  hand:
    p(
      'M22 69Q8 48 27 51L38 64V28Q45 14 51 27V50V17Q59 4 66 17V50V23Q73 12 80 25V53V37Q94 26 94 41L92 79Q88 111 58 109Q39 107 22 69',
      '#ffc085',
      '#c67443',
      3,
    ) + face(64, 75),
  dates: group(
    3,
    (i) => c(31 + i * 28, 61 + (i % 2) * 18, 17, brown, 29) + shine(26 + i * 28, 50 + (i % 2) * 18),
  ),
  seven: p('M28 20L60 101L92 20', 'none', violet, 15),
  medal:
    p('M20 9H48L78 59H45ZM77 9H103L74 59H47Z', blue) +
    c(60, 75, 32, gold) +
    g('', star, 'translate(36 49) scale(.41)'),
  rope:
    p('M9 92Q114 95 99 47C84 -7 0 27 32 66Q53 92 72 53Q98 17 108 25', 'none', '#b17733', 13) +
    p('M9 92Q114 95 99 47C84 -7 0 27 32 66Q53 92 72 53Q98 17 108 25', 'none', cream, 3),
  face: c(60, 62, 43, gold) + face(),
  head: c(60, 62, 43, '#ffc894') + face() + p('M17 51Q19 3 60 14Q110 9 104 54L65 36L61 44L44 34Z', brown),
  eye:
    p('M8 60Q60 5 112 60Q60 115 8 60', white, ink) +
    c(60, 60, 24, grass) +
    c(60, 60, 15, ink) +
    shine(52, 52),
  nose:
    p('M49 16L28 76Q14 98 42 94Q56 109 75 95Q104 96 86 76L73 17', '#ffb982', brown) +
    c(43, 88, 6, brown, 3) +
    c(74, 88, 6, brown, 3),
  ear: p('M25 46C11 -5 121 5 86 67L64 99Q39 116 36 76M46 52Q63 80 70 44Q68 23 44 39', '#ffb582', brown, 5),
  tongue: c(60, 56, 45, ink, 28) + r(37, 55, 46, 51, pink, 20) + p('M60 57V78', 'none', '#cd284f'),
  back: c(60, 24, 17, brown) + p('M16 100V55Q60 25 104 55V100Z', blue) + p('M60 50V94', 'none', white, 5),
  nail: r(34, 12, 52, 94, '#ffc095', 25) + r(41, 19, 38, 40, '#ffecee', 15),
  tooth: p(
    'M60 28C11 -2 11 50 27 82Q45 139 53 78Q60 62 67 78Q80 137 94 79C113 29 94 8 60 28',
    white,
    blue,
    5,
  ),
  snake: p('M19 99Q114 99 87 76Q8 71 66 34', 'none', grass, 17) + c(68, 32, 21, grass) + eye(76, 27),
  tail: p('M20 95C124 122 124 27 73 15Q83 75 20 65', brown) + p('M76 44L73 15L99 42Z', cream),
  whale: c(54, 66, 41, blue, 29) + p('M88 72L81 26L100 40L114 21L110 56Z', blue) + eye(32, 59),
  fly:
    c(37, 45, 23, '#adf2ff', 32) +
    c(83, 45, 23, '#adf2ff', 32) +
    c(60, 72, 17, ink, 30) +
    c(50, 55, 11, pink) +
    c(70, 55, 11, pink),
  ant:
    c(30, 66, 20, brown) +
    c(62, 66, 13, brown) +
    c(88, 66, 17, brown) +
    eye(25, 62) +
    p('M32 83L21 99M63 74L56 99M88 81L94 99', 'none', ink),
}
const icons = {
  crown: 'M14 27L38 52L60 14L82 52L106 27L93 93H27ZM27 79H93',
  needle: 'M20 103L87 17Q106 4 103 27Z',
  robe: 'M18 35L42 18Q60 45 78 18L108 35L94 54L83 46L91 105H30L37 46L24 55Z',
  snow: 'M60 8V112M15 34L105 86M15 86L105 34M46 20L60 34L74 20M46 100L60 86L74 100',
  garlic: 'M59 15Q64 30 43 44Q-6 80 48 99H76Q127 79 76 44Z',
  mountain: 'M8 94L53 17L77 56L88 41L113 94Z',
  carrot: 'M18 101Q18 70 57 26Q91 20 95 61Z',
  bell: 'M15 90Q30 87 32 48Q60 -9 88 48Q90 87 105 90ZM48 98Q60 117 72 98Z',
  cheese: 'M15 52L89 20L106 55V92H15ZM16 53H103',
  bag: 'M35 40C35 7 85 7 85 40M21 37H99V102H21ZM30 68H90V92H30Z',
  shoe: 'M14 71L66 55L76 32H103V88H14ZM14 80H104',
  tent: 'M9 101L61 17L111 101ZM43 101L61 57L82 101',
  bread: 'M32 92L19 53C-5 12 122 12 102 53L90 92Z',
  cucumber: 'M30 102Q4 98 24 69L69 17Q111 6 97 45L53 97Z',
  ring: 'M37 24L48 11H72L83 24L60 46ZM60 44a30 30 0 1 0 1 0Z',
  bucket: 'M24 51Q30 -9 96 51ZM19 51H101L86 102H34Z',
  book: 'M60 35Q31 16 10 24V89Q33 81 60 99Q86 81 110 89V24Q84 16 60 35V99',
  bike: 'M31 76m-22 0a22 22 0 1 0 44 0a22 22 0 1 0 -44 0M89 76m-22 0a22 22 0 1 0 44 0a22 22 0 1 0 -44 0M31 76L48 42L67 76H31M48 42H79L89 76L79 30H92',
  gold: 'M11 90L24 54L84 27L107 67L54 90ZM25 54H44L54 90M44 54L84 27',
  feather: 'M18 102L87 28M32 84Q20 22 102 12Q105 82 32 84',
  flag: 'M25 106V21Q45 12 62 21Q86 30 104 21V66Q80 76 59 63Q43 55 25 68',
  sand: 'M5 93Q54 5 114 93Z',
  bottle: 'M46 12H74V32L86 47V103H34V47L46 32ZM34 54H86M34 80H86',
  boat: 'M9 68H110L89 95H35ZM58 14V68H103Z',
  ship: 'M7 73H113L93 96H30ZM25 40H95V73H25ZM36 40V19H53V40',
  car: 'M9 83V58L27 53L42 28H78L92 53L110 58V83ZM28 54H90M60 30V54',
  tree: 'M55 106V79Q2 80 29 39Q60 -8 91 39Q120 80 65 79V106Z',
  candle: 'M44 53H76V107H44ZM58 9Q28 50 60 46Q88 44 58 9',
  window: 'M19 16H101V101H19ZM60 17V99M20 60H99',
  chest: 'M16 95V39Q16 20 40 20H80Q104 20 104 39V95ZM16 55H104M52 47H68V70H52Z',
  rock: 'M12 92L23 45L52 21L91 31L108 88Z',
  lamp: 'M46 84C41 66 9 43 45 20Q96 1 92 54L74 84ZM48 93H72M53 102H67',
  plane: 'M6 63L51 41L59 8L69 41L114 63V75L70 62L74 92L85 102H37L49 92L51 62L6 75Z',
  drum: 'M15 40H105V94H15ZM15 40L40 92L60 40L80 92L105 40M40 34L16 12M79 34L106 12',
  table: 'M10 36H110V55H10ZM23 55V102M97 55V102',
  envelope: 'M12 27H108V95H12ZM12 27L60 65L108 27',
  shade: 'M8 56L42 13H78L112 56ZM60 56V103M29 104H95',
  honey: 'M31 36H89L100 85L84 101H36L20 85ZM30 20H90V36H30Z',
  nest: 'M7 55Q60 80 113 55Q67 136 7 55ZM18 74L84 89M43 90L99 73',
  branch: 'M11 99L101 24M53 62L45 23M65 53L97 60',
  sub: 'M51 43V21H78V32H63V43M15 45H85Q118 63 85 88H15ZM15 60L4 47V87L15 76',
  cup: 'M17 31H85V86Q51 108 17 86ZM86 37Q130 51 86 71',
  pen: 'M17 103L25 72L85 13L106 34L47 95ZM25 72L47 95',
  heart: 'M60 104Q-16 45 23 24Q40 12 60 32Q95 -1 108 43Q111 65 60 104Z',
  train: 'M25 91V15H95V91ZM34 30H86V58H34ZM40 92L25 107M80 92L95 107',
  chair: 'M26 11H94V67H26ZM20 65H100V80H20ZM30 80V105M90 80V105',
  glass: 'M23 12H97L87 69L60 79L33 69ZM60 79V102M36 104H84',
  milk: 'M25 35L43 12H79L95 35V103H25ZM25 35H95M73 35V103L95 100',
  tongue: '',
  key: 'M51 69L16 106L7 97L41 58Q22 20 71 12Q118 22 94 62Q73 83 51 69ZM66 39a7 7 0 1 0 1 0Z',
  umbrella: 'M8 61Q60 -27 112 61Q86 53 77 65Q60 54 43 65Q29 54 8 61ZM60 64V98Q46 113 39 96',
  palm: 'M50 106L61 49Q30 75 9 57Q26 27 53 40Q21 29 26 12Q60 8 62 39Q83 9 105 22L74 44Q112 33 108 70L67 52L63 106Z',
  crescent: 'M83 11C32 35 66 95 102 81C70 126 6 87 24 42Q40 4 83 11Z',
  gift: 'M18 42H102V101H18ZM60 101V40C-5 32 49 -17 60 40C76 -13 124 36 60 40M19 61H101',
  phone: 'M33 9H87V110H33ZM40 20H80V87H40ZM55 98H65',
  pyramid: 'M6 99L59 15L114 99ZM59 15L74 99',
  leaf: 'M21 93Q4 35 102 14Q101 93 21 93L79 39',
  pillow: 'M11 26Q64 40 109 26Q99 60 109 94Q60 82 11 94Q24 60 11 26',
  valley: 'M6 26L50 77L76 65L114 16V100H6Z',
  yacht: 'M9 76H111L86 97H32ZM53 72H22L53 21ZM63 72V11L101 72Z',
  gem: 'M10 46L32 20H90L110 46L60 105ZM10 46H110M32 20L60 105L90 20',
}
function visual(id) {
  if (id in animal) return pet(id, animal[id])
  if (id in birds) return bird(id, birds[id])
  if (id in produce) return c(60, 69, 42, produce[id], 38) + leaf + shine(36, 55) + face(60, 67)
  if (still[id]) return still[id]
  if (id === 'corn')
    return (
      c(60, 55, 27, gold, 47) +
      group(5, (i) => group(3, (j) => c(45 + j * 15, 25 + i * 14, 6, '#ffe073'))) +
      p('M60 110Q15 87 13 42Q36 43 60 96Q80 40 108 46Q92 100 60 110', grass)
    )
  if (id === 'balloon')
    return (
      p('M60 67Q86 91 54 114', 'none', violet, 2) + c(60, 44, 34, pink, 40) + shine(43, 26) + face(60, 44)
    )
  if (id === 'house')
    return (
      r(24, 49, 72, 55, cream) +
      r(43, 66, 26, 38, brown) +
      p('M9 55L60 10L111 55Z', pink) +
      c(78, 76, 7, blue)
    )
  if (id === 'clock' || id === 'ball' || id === 'plate')
    return (
      c(60, 60, 46, blue) +
      c(60, 60, 39, white) +
      (id === 'clock'
        ? p('M60 31V60L84 73', 'none', ink, 7)
        : id === 'ball'
          ? star
          : c(60, 60, 26, '#d7f8ff'))
    )
  if (['olives', 'nuts'].includes(id))
    return (
      leaf + group(3, (i) => c(28 + i * 30, 65 + (i % 2) * 15, 16, id === 'nuts' ? brown : '#759249', 23))
    )
  if (id === 'soap') return r(13, 43, 94, 55, pink, 22) + c(50, 38, 17, blue) + c(82, 17, 10, blue)
  if (id === 'night' || id === 'moon') return c(60, 60, 51, ink) + visual('crescent')
  if (id === 'rain' || id === 'fog')
    return cloud + group(4, (i) => p('M' + (32 + i * 20) + ' 85l-9 16', 'none', blue, 5))
  if (['river', 'beach', 'sea'].includes(id))
    return (
      (id === 'beach' ? c(65, 60, 38, gold) : id === 'river' ? visual('mountain') : '') +
      group(3, (i) => p('M9 ' + (55 + 17 * i) + 'q15 13 30 0t30 0t30 0', 'none', blue, 11))
    )
  if (!icons[id]) throw Error('Missing illustration ' + id)
  const color = ['cucumber', 'tree', 'leaf', 'palm', 'branch', 'valley'].includes(id)
    ? grass
    : [
          'bread',
          'bell',
          'gold',
          'ring',
          'cheese',
          'lamp',
          'pyramid',
          'sand',
          'honey',
          'key',
          'crescent',
        ].includes(id)
      ? gold
      : ['heart', 'umbrella', 'gift', 'car', 'flag', 'drum', 'chair', 'pen', 'carrot'].includes(id)
        ? pink
        : ['bag', 'book', 'mountain', 'phone', 'train'].includes(id)
          ? violet
          : blue
  return (
    p(icons[id], color, ink, 4) +
    (['train', 'car'].includes(id) ? c(32, 87, 10, ink) + c(88, 87, 10, ink) : '')
  )
}
export const art = (id) =>
  '<svg viewBox="0 0 120 120" aria-hidden="true" class="pic ' +
  id +
  '" xmlns="http://www.w3.org/2000/svg">' +
  visual(id) +
  '</svg>'
// Noura, the little lantern owl
export const owl =
  '<svg aria-hidden="true" viewBox="0 0 128 128" class="owl">' +
  g('waving', c(22, 80, 15, violet, 28)) +
  g('clap', c(106, 80, 15, violet, 28)) +
  c(46, 114, 13, gold, 7) +
  c(82, 114, 13, gold, 7) +
  p('M17 65L10 16L42 28Q62 20 85 28L118 16L111 66Q116 116 64 115Q12 116 17 65', '#6449cd') +
  c(64, 86, 32, cream, 27) +
  c(44, 58, 26, white) +
  c(84, 58, 26, white) +
  g('blink', c(44, 58, 14, ink, 17) + c(84, 58, 14, ink, 17) + c(49, 51, 5, white) + c(89, 51, 5, white)) +
  g('beak', p('M53 70L64 82L75 70L64 64', gold)) +
  g('', star, 'translate(51 80) scale(.21)') +
  '</svg>'
const landscapes = [
  ['palm tree mountain', 'gold'],
  ['reeds duck leaf', 'water'],
  ['tree apple tree', 'green'],
  ['tree tree mushroom', 'forest'],
  ['pyramid palm tent', 'sand'],
  ['barn horse fence', 'field'],
  ['sheep tree fence', 'mint'],
  ['fence barn hen', 'gold'],
  ['corn corn barn', 'field'],
  ['tree pomegranate tree', 'green'],
  ['daisy rose daisy', 'mint'],
  ['whale fish sub', 'deep'],
  ['mountain palm tree', 'gold'],
  ['mountain mountain snow', 'ice'],
  ['reeds leaf frog', 'water'],
  ['cloud plane balloon', 'sky'],
  ['mountain tree gazelle', 'sand'],
  ['grapes fence grapes', 'green'],
  ['cloud star cloud', 'sky'],
  ['tree palm elephant', 'gold'],
  ['house house tree', 'mint'],
  ['ball fence balloon', 'green'],
  ['lemon tree lemon', 'field'],
  ['palm banana palm', 'forest'],
  ['honey daisy bee', 'field'],
  ['branch nest tree', 'mint'],
  ['rose rose butterfly', 'green'],
  ['pen butterfly gem', 'sky'],
]
const palette = {
  gold: ['#ffe6ae', '#f4b057'],
  water: ['#b6efa5', '#3bc5ea'],
  green: ['#b8ee7e', '#66cc80'],
  forest: ['#73dfbc', '#29af8b'],
  sand: ['#ffdb83', '#f2a05d'],
  field: ['#eaf898', '#afd951'],
  mint: ['#b4f2c4', '#56cf9b'],
  deep: ['#72e1f7', '#4190da'],
  ice: ['#c6dffa', '#87acdf'],
  sky: ['#f2faff', '#c3d9fb'],
}
export function scene(i) {
  const [props, zone] = landscapes[i],
    [light, dark] = palette[zone]
  const pieces = props
    .split(' ')
    .map((id, k) => {
      const part =
        id === 'reeds'
          ? group(4, (j) => p('M60 110L' + (22 + j * 22) + ' ' + (31 + (j % 2) * 27), 'none', grass, 10))
          : id === 'fence'
            ? group(5, (j) => r(10 + 20 * j, 41, 10, 62, cream)) + r(4, 64, 114, 10, cream)
            : id === 'barn'
              ? visual('house') + p('M45 68L68 99M68 68L45 99', 'none', white)
              : id === 'mushroom'
                ? r(48, 50, 26, 54, cream) + c(60, 45, 49, pink, 26) + c(48, 38, 8, white)
                : visual(id)
      return g(
        '',
        part,
        'translate(' + [5, 110, 455][k] + ' ' + [63, 93, 32][k] + ') scale(' + [1.23, 0.78, 1.4][k] + ')',
      )
    })
    .join('')
  return (
    '<svg class="vista" viewBox="0 0 620 244" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
    g('drift', g('', cloud, 'translate(164 4) scale(.8)') + g('', cloud, 'translate(363 10) scale(.58)')) +
    p('M0 138Q78 44 276 141Q468 66 620 153V244H0', light) +
    pieces +
    p('M0 172Q210 208 382 171Q540 136 620 167V244H0', dark) +
    group(13, (k) => c(16 + k * 50, 205 + 15 * Math.sin(i + k), 5 + (k % 3), '#ffffff6e', 3)) +
    '</svg>'
  )
}
