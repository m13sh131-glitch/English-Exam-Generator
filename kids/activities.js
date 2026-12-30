// One activity represents a discrete objective. Difficulty levels and translations share its ID.
export const worlds = [
  ['Arabic Alphabet Island|جزيرة الحروف العربية', '🏝', '#d6f5ef'],
  ['English Alphabet Castle|قلعة الحروف الإنجليزية', '🏰', '#f1e4ff'],
  ['Mathematics City|مدينة الرياضيات', '🏙', '#ffeac4'],
  ['Animal Forest|غابة الحيوانات', '🦒', '#def1cf'],
  ['Science Planet|كوكب العلوم', '🪐', '#dfe6ff'],
  ['Art and Creativity World|عالم الفن والإبداع', '🎨', '#ffe0e8'],
  ['Memory and Logic Island|جزيرة الذاكرة والمنطق', '🧩', '#e1dcff'],
  ['Sports and Challenges Arena|ساحة الرياضة والتحديات', '⚽', '#cfeafc'],
  ['Reading Village|قرية القراءة', '📚', '#ffeaca'],
  ['Writing Academy|أكاديمية الكتابة', '✏', '#d8f0de'],
]
export const activities = []
const add = (world, id, title, mode, instruction, rounds, age = 1) =>
  activities.push({ world, id, title, mode, instruction, rounds, age })
const split = (s) => s.split(' ')
const rows = (s) => s.split(';').map((x) => x.split('/'))
const ask = (prompt, answer, others, more = {}) => ({
  prompt,
  answer,
  choices: [...new Set([answer, ...others.filter((x) => x !== answer)])].slice(0, 4),
  ...more,
})
function match(w, id, title, mode, ins, data, age = 1) {
  const pairs = typeof data === 'string' ? rows(data) : data
  add(
    w,
    id,
    title,
    mode,
    ins,
    pairs.map(([prompt, a, hint], i) =>
      ask(
        prompt,
        a,
        [...pairs.slice(i + 1), ...pairs.slice(0, i)].map((r) => r[1]),
        { hint },
      ),
    ),
    age,
  )
}
function multi(w, id, title, ins, s, age = 2, mode = 'quiz') {
  add(
    w,
    id,
    title,
    mode,
    ins,
    rows(s).map(([q, a, b, c, d, hint]) => ask(q, a, [b, c, d].filter(Boolean), { hint })),
    age,
  )
}
function order(w, id, title, ins, data, age = 2) {
  add(
    w,
    id,
    title,
    'order',
    ins,
    rows(data).map(([prompt, words]) => ({ prompt, sequence: split(words) })),
    age,
  )
}
function pairs(w, id, title, s, age = 1, mode = 'pairs') {
  add(
    w,
    id,
    title,
    mode,
    mode === 'memory'
      ? 'Turn over two cards and find a pair.|اقلب بطاقتين وابحث عن الزوج المتطابق.'
      : 'Pick a tile on the left, then its partner on the right.|اختر بطاقة من اليسار ثم ما يناسبها من اليمين.',
    [{ pairs: rows(s) }],
    age,
  )
}
function sort(w, id, title, ins, ...groups) {
  const bins = groups.map((s) => s.split('/')[0])
  add(
    w,
    id,
    title,
    'sort',
    ins,
    groups.flatMap((s, i) => split(s.split('/')[1]).map((x) => ask(x, bins[i], bins))),
    2,
  )
}
const letters = split('ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي')
const alphabet = Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
const after = (w, id, title, set) =>
  match(
    w,
    id,
    title,
    'balloon',
    'Pop the next letter.|اضغط على بالون الحرف التالي.',
    set.slice(0, -1).map((x, i) => [x, set[i + 1]]),
    2,
  )
const pop = (w, id, title, set) =>
  match(
    w,
    id,
    title,
    'balloon',
    'Pop the matching balloon.|اضغط على البالون المطابق.',
    set.map((x) => [x, x]),
  )
const listen = (w, id, title, words, age = 1) =>
  match(
    w,
    id,
    title,
    'listen',
    'Play the sound. Choose what you heard.|استمع ثم اختر ما سمعت.',
    rows(words),
    age,
  )
pop(0, 'ar-find', 'Letter balloons|بالونات الحروف', letters)
after(0, 'ar-next', 'Alphabet trail|مسار الحروف', letters)
match(
  0,
  'ar-initial',
  'First sound|أول الكلمة',
  'quiz',
  'Which letter starts the word?|ما أول حرف في الكلمة؟',
  'باب/ب;شمس/ش;تفاح/ت;جمل/ج;حوت/ح;قمر/ق;نجم/ن;ورد/و;ماء/م;عنب/ع',
)
match(
  0,
  'ar-final',
  'Word endings|نهاية الكلمة',
  'quiz',
  'Pick the last letter.|اختر الحرف الأخير.',
  'دار/ر;كتاب/ب;حصان/ن;قلم/م;فيل/ل;عين/ن;ولد/د;بيت/ت',
  2,
)
match(
  0,
  'ar-dots',
  'Dot detective|عدّ النقاط',
  'quiz',
  'How many dots are on the letter?|كم نقطة على الحرف؟',
  'س/0;ب/1;ت/2;ث/3;ش/3;ج/1;ر/0;ق/2;ف/1',
)
pairs(
  0,
  'ar-image',
  'Picture words|الكلمة والصورة',
  '🍎/تفاح;🐘/فيل;🐟/سمكة;🚪/باب;🐇/أرنب;🌙/قمر;🐪/جمل;📖/كتاب',
)
pairs(0, 'ar-shape', 'Joining letters|الحروف المتصلة', 'ب/ـبـ;س/ـسـ;ك/ـكـ;ع/ـعـ;م/ـمـ;ه/ـهـ;ج/ـجـ;ف/ـفـ', 2)
order(
  0,
  'ar-build',
  'Build Arabic words|ركّب الكلمات',
  'Pick the letters in order.|اضغط الحروف بالترتيب الصحيح.',
  '🐘/ف ي ل;🌙/ق م ر;📖/ك ت ا ب;🐪/ج م ل;☀/ش م س;🚪/ب ا ب',
)
multi(
  0,
  'ar-vowel',
  'Short vowels|الحركات القصيرة',
  'Which vowel is shown?|ما الحركة على هذا الحرف؟',
  'بَ/فتحة/كسرة/ضمة;سِ/كسرة/فتحة/ضمة;مُ/ضمة/فتحة/كسرة;لَ/فتحة/ضمة/كسرة;تِ/كسرة/ضمة/فتحة;قُ/ضمة/كسرة/فتحة',
)
listen(0, 'ar-listen', 'Listen in Arabic|اسمع الكلمة', 'باب/🚪;أسد/🦁;تفاحة/🍎;موز/🍌;كرة/⚽;فيل/🐘')
pop(1, 'en-find', 'ABC balloons|بالونات الإنجليزية', alphabet)
after(1, 'en-next', 'Next in line|الحرف التالي', alphabet)
pairs(
  1,
  'case',
  'Capital partners|الحروف الكبيرة والصغيرة',
  alphabet.map((c) => c + '/' + c.toLowerCase()).join(';'),
)
match(
  1,
  'start',
  'First letters|بدايات الكلمات',
  'balloon',
  'Which letter starts the English word?|ما أول حرف في الكلمة الإنجليزية؟',
  '🐈/c;🐕/d;🐘/e;🐟/f;🍌/b;🍎/a;🦁/l;🍇/g;🦓/z;🐢/t',
)
match(
  1,
  'final',
  'Last letters|آخر حرف',
  'quiz',
  'Which letter ends the word?|ما الحرف الأخير؟',
  'sun/n;bed/d;hat/t;cup/p;bag/g;fox/x;bee/e;car/r',
)
sort(
  1,
  'vowels',
  'Vowel baskets|سلال الحروف',
  'Sort the letters. Drag or tap the basket.|صنّف الحروف بالسحب أو بالضغط على السلة.',
  'Vowel|حرف علة/A E I O U',
  'Consonant|حرف ساكن/B K L N S',
)
match(
  1,
  'rhyme',
  'Rhyme time|القوافي',
  'quiz',
  'Which English word rhymes?|أي كلمة لها القافية نفسها؟',
  'cat/hat;dog/frog;sun/fun;bed/red;tree/bee;mouse/house;boat/goat;king/ring',
  2,
)
listen(
  1,
  'en-listen',
  'Sound safari|رحلة الاستماع',
  'bear/🐻;monkey/🐒;tiger/🐅;panda/🐼;zebra/🦓;elephant/🐘',
)
multi(
  1,
  'digraph',
  'Two-letter sounds|حرفان وصوت',
  'Complete the missing sound.|أكمل الصوت الناقص.',
  '__ip 🚢/sh/ch/th/ph;__air 🪑/ch/sh/ph/th;__ree 3/th/ch/sh/ph;__one 📱/ph/sh/ch/th;__oe 👟/sh/ph/ch/th',
  2,
)
order(
  1,
  'abc-order',
  'Dictionary dash|ترتيب القاموس',
  'Arrange the words in alphabetical order.|رتب الكلمات أبجديًا.',
  'A → Z/ant bear cat dog;A → Z/fish goat horse lion;A → Z/kite milk nose sun;A → Z/apple egg map zip',
  3,
)
const nums = (n, fn) => Array.from({ length: n }, (_, i) => fn(i + 1))
function maths(w, id, title, mode, ins, fn, age = 2, n = 12) {
  add(
    w,
    id,
    title,
    mode,
    ins,
    nums(n, (i) => {
      const [prompt, a, hint] = fn(i)
      return ask(prompt, String(a), [a + 1, a > 0 ? a - 1 : a + 3, a + 2].map(String), { hint })
    }),
    age,
  )
}
maths(
  2,
  'count',
  'Counting stars|عدّ النجوم',
  'quiz',
  'How many stars?|كم نجمة؟',
  (i) => ['⭐'.repeat(i), i],
  1,
  9,
)
match(
  2,
  'digits',
  'Number names|أسماء الأعداد',
  'balloon',
  'Pop the number.|اختر العدد.',
  split('one two three four five six seven eight nine ten').map((s, i) => [s, String(i + 1)]),
)
maths(2, 'sum', 'Addition street|شارع الجمع', 'quiz', 'Add the numbers.|اجمع العددين.', (i) => [
  i + ' + ' + ((i % 4) + 1),
  i + (i % 4) + 1,
  'Count forward.|عدّ إلى الأمام.',
])
maths(
  2,
  'difference',
  'Take away|اطرح',
  'quiz',
  'Subtract the second number.|اطرح العدد الثاني من الأول.',
  (i) => [i + 4 + ' − ' + ((i % 4) + 1), i + 3 - (i % 4), 'Count back.|عدّ إلى الخلف.'],
)
maths(
  2,
  'times',
  'Equal groups|المجموعات المتساوية',
  'quiz',
  'Multiply.|اضرب العددين.',
  (i) => [i + ' × ' + ((i % 5) + 2), i * ((i % 5) + 2), 'Add equal groups.|اجمع مجموعات متساوية.'],
  3,
)
maths(
  2,
  'share',
  'Fair shares|قسمة بالتساوي',
  'quiz',
  'Divide into equal groups.|قسّم إلى مجموعات متساوية.',
  (i) => [i * ((i % 3) + 2) + ' ÷ ' + ((i % 3) + 2), i],
  3,
)
sort(
  2,
  'even',
  'Odd or even|زوجي أم فردي',
  'Sort by pairs.|صنّف الأعداد إلى زوجية وفردية.',
  'Even|زوجي/2 4 6 8 10 12',
  'Odd|فردي/1 3 5 7 9 11',
)
order(
  2,
  'numeric',
  'Number stairs|سلم الأرقام',
  'Smallest to largest.|رتب من الأصغر إلى الأكبر.',
  '↑/2 5 8;↑/1 4 9 12;↑/3 6 7 11;↑/8 10 12 14;↑/7 9 13 15',
)
maths(
  2,
  'tens',
  'Tens and ones|العشرات والآحاد',
  'quiz',
  'How many tens?|كم عشرة؟',
  (i) => [String(i * 10 + (i % 9)), i, 'Group into tens.|كوّن مجموعات من عشرة.'],
  2,
  9,
)
match(
  2,
  'clock',
  'Clock tower|برج الساعة',
  'clock',
  'Read the hour.|اقرأ الساعة.',
  nums(12, (i) => [String(i), i + ':00']),
  2,
)
match(
  3,
  'animal',
  'Animal names|أسماء الحيوانات',
  'quiz',
  'Name the animal in English.|اختر اسم الحيوان بالإنجليزية.',
  '🦒/giraffe;🐅/tiger;🐘/elephant;🐒/monkey;🐇/rabbit;🐻/bear;🐪/camel;🐼/panda',
)
listen(3, 'calls', 'Animal calls|أصوات الحيوانات', 'moo/🐄;woof/🐕;meow/🐈;quack/🦆;baa/🐑;oink/🐖')
pairs(
  3,
  'babies',
  'Baby animals|صغار الحيوانات',
  'cow/calf;dog/puppy;cat/kitten;horse/foal;sheep/lamb;duck/duckling',
  2,
)
sort(
  3,
  'home',
  'Where I live|أين أعيش',
  'Sort by habitat.|اختر موطن الحيوان.',
  'Ocean|المحيط/🐋 🦈 🐙 🐬',
  'Land|اليابسة/🐘 🦁 🦒 🦓',
)
sort(
  3,
  'feathers',
  'Fur or feathers|فراء أم ريش',
  'Which covering?|بماذا يغطى جسمه؟',
  'Fur|فراء/🐇 🐅 🐻 🐈',
  'Feathers|ريش/🦉 🦆 🦜 🦩',
)
sort(
  3,
  'diet',
  'Animal diets|غذاء الحيوانات',
  'What does it usually eat?|ماذا يأكل عادة؟',
  'Plants|نباتات/🐄 🦒 🐎 🐇',
  'Meat|لحوم/🐅 🦁 🦈 🐊',
)
maths(
  3,
  'legs',
  'Leg count|عدد الأرجل',
  'quiz',
  'How many legs does one have?|كم رجلًا لهذا الحيوان؟',
  (i) => [['🦆', '🐎', '🐜', '🕷', '🐍', '🐘', '🦩', '🐝'][i - 1], [2, 4, 6, 8, 0, 4, 2, 6][i - 1]],
  1,
  8,
)
pairs(
  3,
  'shelter',
  'Animal homes|بيوت الحيوانات',
  'bee/hive;bird/nest;rabbit/burrow;horse/stable;spider/web;dog/kennel',
  2,
)
sort(
  3,
  'vertebrate',
  'Animal families|مجموعات الحيوان',
  'Classify the animal.|صنّف الحيوان.',
  'Mammal|ثديي/🐋 🦇 🐬 🐄',
  'Reptile|زاحف/🐊 🐍 🐢 🦎',
  'Bird|طائر/🐧 🦅 🦜 🐓',
)
order(
  3,
  'growth',
  'Life cycles|دورات الحياة',
  'Start at the egg.|ابدأ بالبيضة.',
  '🦋/egg caterpillar chrysalis butterfly;🐸/egg tadpole froglet frog;🐔/egg chick hen',
  3,
)
sort(
  4,
  'matter',
  'States of matter|حالات المادة',
  'Choose a state at room temperature.|اختر الحالة عند حرارة الغرفة.',
  'Solid|صلب/🪨 🪑 🥄 🧱',
  'Liquid|سائل/💧 🥛 oil|زيت',
  'Gas|غاز/air|هواء oxygen|أكسجين helium|هيليوم',
)
pairs(4, 'sense', 'Five senses|الحواس الخمس', 'see/👀;smell/👃;taste/👅;hear/👂;touch/✋')
match(
  4,
  'weather',
  'Weather station|محطة الطقس',
  'quiz',
  'Name the weather.|صف الطقس.',
  '🌧/rainy|ممطر;☀/sunny|مشمس;🌨/snowy|مثلج;🌫/foggy|ضبابي;🌪/tornado|إعصار',
)
multi(
  4,
  'plant',
  'Plant helpers|أجزاء النبات',
  'Pick the plant part.|اختر جزء النبات.',
  'Absorbs water|يمتص الماء/root|الجذر/leaf|الورقة/flower|الزهرة;Makes food in sunlight|يصنع الغذاء في الشمس/leaf|الورقة/root|الجذر/seed|البذرة;Supports leaves|يحمل الأوراق/stem|الساق/seed|البذرة/petal|بتلة;Can grow into a new plant|ينمو إلى نبات/seed|البذرة/petal|بتلة/pollen|لقاح',
  2,
  'space',
)
sort(
  4,
  'recycle',
  'Recycling bins|إعادة التدوير',
  'Sort by material.|صنّف حسب المادة.',
  'Paper|ورق/📰 📄 📦',
  'Metal|معدن/🥄 📎 🔑',
  'Glass|زجاج/🫙 🥛',
)
match(
  4,
  'flags',
  'Flag explorer|مستكشف الأعلام',
  'quiz',
  'Identify the flag.|لأي بلد هذا العلم؟',
  '🇸🇦/Saudi Arabia|السعودية;🇪🇬/Egypt|مصر;🇶🇦/Qatar|قطر;🇮🇳/India|الهند;🇨🇦/Canada|كندا;🇧🇷/Brazil|البرازيل;🇦🇺/Australia|أستراليا',
  2,
)
match(
  4,
  'maps',
  'Land and water|الأرض والماء',
  'quiz',
  'Find the matching landscape.|اختر شكل سطح الأرض.',
  '🏝/island|جزيرة;🏜/desert|صحراء;🌋/volcano|بركان;🏔/mountain|جبل;🏖/beach|شاطئ;🌊/wave|موجة',
)
match(
  4,
  'planets',
  'Space pilot|رائد الفضاء',
  'space',
  'Fly to the right planet.|اختر الكوكب الصحيح.',
  'Red planet|الكوكب الأحمر/Mars|المريخ;Our home|موطننا/Earth|الأرض;Largest planet|أكبر كوكب/Jupiter|المشتري;Closest to the Sun|الأقرب للشمس/Mercury|عطارد;Most visible rings|أوضح الحلقات/Saturn|زحل;Hottest planet|أحر كوكب/Venus|الزهرة',
  3,
)
sort(
  4,
  'living',
  'Alive or not|حي أم غير حي',
  'Find living things.|ميّز الكائنات الحية.',
  'Living|حي/🐜 🌳 🐎 🌵 🦋',
  'Nonliving|غير حي/🧱 🚗 🎸 🔑 🪨',
)
pairs(
  4,
  'lab',
  'Lab tools|أدوات المختبر',
  'temperature|درجة الحرارة/🌡;distant stars|نجوم بعيدة/🔭;tiny cells|خلايا صغيرة/🔬;direction|الاتجاه/🧭;length|الطول/📏;elapsed time|المدة/⏱',
  3,
)
match(
  5,
  'color',
  'Paint pots|علب الطلاء',
  'quiz',
  'Name the color.|ما اللون؟',
  '🔴/red|أحمر;🔵/blue|أزرق;🟡/yellow|أصفر;🟢/green|أخضر;🟣/purple|بنفسجي;🟠/orange|برتقالي',
)
multi(
  5,
  'mix',
  'Mix paints|مزج الألوان',
  'Mix these traditional paints.|امزج لوني الطلاء.',
  '🔴 + 🟡/🟠/🟣/🟢;🔵 + 🟡/🟢/🟣/🟠;🔴 + 🔵/🟣/🟢/🟠;🔴 + ⚪/pink|وردي/green|أخضر/black|أسود',
)
sort(
  5,
  'shape',
  'Shape sorter|فرز الأشكال',
  'Sort by outline.|صنّف وفق الشكل.',
  'Round|دائري/🔵 🟠 🔴 ⚪',
  'Square|مربع/🟩 🟦 🟥 🟨',
  'Triangle|مثلث/🔺 🔻 △',
)
match(
  5,
  'sides',
  'Side detective|عدد الأضلاع',
  'quiz',
  'How many straight sides?|كم ضلعًا مستقيمًا؟',
  '△/3;□/4;⬟/5;⬡/6;○/0;◇/4',
)
pairs(
  5,
  'tools',
  'Artist tools|أدوات الفنان',
  'paint|تلوين/🖌;draw|رسم بقلم/✏;cut|قص/✂;sew|خياطة/🪡;measure|قياس/📏;photograph|تصوير/📷',
)
sort(
  5,
  'warm',
  'Warm and cool|دافئ وبارد',
  'Sort these colors.|صنّف الألوان.',
  'Warm|دافئ/🟥 🟡 🟠',
  'Cool|بارد/🟦 🟢 🟣',
)
order(
  5,
  'rainbow',
  'Rainbow ribbons|شرائط الطيف',
  'Start at the red end of the rainbow.|ابدأ من جهة اللون الأحمر.',
  '🌈/🔴 🟠 🟡;🌈/🟡 🟢 🔵;🌈/🔴 🟡 🔵 🟣;🌈/🟠 🟢 🔵 🟣',
)
add(
  5,
  'jigsaw',
  'Picture puzzle|أجزاء الصورة',
  'jigsaw',
  'Swap two pieces to match the small picture.|بدّل بين قطعتين لتكوين الصورة الصغيرة.',
  ['🦒', '🎨', '🚀', '🦋', '🏰'].map((prompt) => ({ prompt })),
)
multi(
  5,
  'mirror',
  'Mirror patterns|صورة المرآة',
  'Reflect across the line.|اعكس الترتيب حول الخط.',
  '🟢 🔴 │ ?/🔴 🟢/🟢 🔴/🔴 🔴;△ □ │ ?/□ △/△ □/□ □;A B C │ ?/C B A/A B C/B C A;🟣 🟡 🟢 │ ?/🟢 🟡 🟣/🟣 🟡 🟢/🟡 🟢 🟣',
)
sort(
  5,
  'instruments',
  'Music workshop|آلات موسيقية',
  'How is it played?|كيف تعزف عليها؟',
  'Blow|نفخ/🎺 🎷 🪈',
  'Strings|أوتار/🎻 🎸 🪕',
  'Strike|قرع/🥁 🪘',
)
pairs(
  6,
  'memory',
  'Hidden pairs|الصور المخفية',
  '🦋/🦋;🐟/🐟;🎈/🎈;👑/👑;🎁/🎁;🐇/🐇;🐒/🐒;🍇/🍇',
  1,
  'memory',
)
pairs(
  6,
  'opposites',
  'Opposite pairs|بطاقات الأضداد',
  'big/small;hot/cold;high/low;day/night;open/closed;fast/slow;happy/sad',
  2,
  'memory',
)
multi(
  6,
  'repeat',
  'Pattern train|قطار الأنماط',
  'What comes next?|ما التالي؟',
  '🔵 🟡 🔵 🟡/🔵/🟡/🟣;⭐ ⭐ 🌙 ⭐ ⭐/🌙/⭐/☀;A B C A B/C/A/B;1 2 2 1 2/2/1/3;🐟 🐘 🐟 🐘/🐟/🐘/🐇',
  1,
)
maths(6, 'skip', 'Skip counting|العد بالقفز', 'quiz', 'Continue the pattern.|أكمل النمط.', (i) => {
  const d = (i % 3) + 2
  return [
    [i, i + d, i + 2 * d, '?'].join(' · '),
    i + 3 * d,
    'Add the same amount each time.|أضف المقدار نفسه كل مرة.',
  ]
})
multi(
  6,
  'odd',
  'Odd one out|المختلف',
  'Which one does not belong?|اختر العنصر المختلف.',
  'Fruit|الفواكه/🚲/🍎/🍐/🍇;Animals|الحيوانات/🧢/🐕/🐈/🐇;Things to wear|الملابس/🚂/👕/🧣/🧤;Vehicles|المركبات/🍉/🚗/🚌/🚲;Foods|الطعام/🔭/🥪/🍞/🍕',
  1,
)
add(
  6,
  'maze',
  'Forest maze|متاهة الغابة',
  'maze',
  'Reach the flag. Use arrow keys or the arrows below.|صل إلى العلم باستخدام أسهم الاتجاهات.',
  [
    ['..#..', '#...#', '..#..', '.###.', '...#.'],
    ['.#...', '.#.#.', '...#.', '####.', '.....'],
    ['...#.', '##.#.', '.#...', '.###.', '.....'],
    ['..#..', '#.#.#', '....#', '.##.#', '..#..'],
  ].map((map) => ({ map })),
)
match(
  6,
  'treasure',
  'Treasure map|خريطة الكنز',
  'treasure',
  'Row first, then column. Open the correct chest.|اختر صندوق الكنز حسب الصف ثم العمود.',
  nums(9, (i) => [String(Math.ceil(i / 3)) + ' · ' + (1 + ((i - 1) % 3)), String(i)]),
  2,
)
multi(
  6,
  'turn',
  'Compass turns|اتجاهات البوصلة',
  'Turn a quarter clockwise.|استدر ربع دورة مع عقارب الساعة.',
  '↑/→/←/↓;→/↓/←/↑;↓/←/↑/→;←/↑/→/↓',
  2,
)
order(
  6,
  'routine',
  'Daily planner|خطط ليومك',
  'Put events in time order.|رتب الأحداث زمنيًا.',
  'Day|اليوم/sunrise noon sunset;Meals|الوجبات/breakfast lunch dinner;Age|العمر/baby child adult;School|الدراسة/kindergarten primary secondary',
  3,
)
multi(
  6,
  'compare',
  'Balance beam|المقارنة',
  'Compare the numbers.|قارن العددين.',
  '3 ? 7/</>/=;6 ? 2/>/</=;8 ? 8/=/>/<;12 ? 9/>/</=;4 ? 5/</>/=;10 ? 10/=/>/<',
)
match(
  7,
  'sports',
  'Sports kit|أدوات الرياضة',
  'quiz',
  'Name the sport.|سمّ الرياضة.',
  '⚽/football|كرة القدم;🏀/basketball|كرة السلة;🎾/tennis|التنس;🏓/table tennis|تنس الطاولة;🥊/boxing|الملاكمة;🏐/volleyball|كرة الطائرة',
)
maths(
  7,
  'race',
  'Racing doubles|سباق الضعف',
  'race',
  'Double the number to move.|ضاعف العدد لتحريك السيارة.',
  (i) => [String(i), i * 2, 'Add the number to itself.|اجمع العدد مع نفسه.'],
)
maths(
  7,
  'goal',
  'Score a goal|سجّل هدفًا',
  'goal',
  'How many more goals to reach ten?|كم هدفًا تحتاج للوصول إلى عشرة؟',
  (i) => [i + ' + ? = 10', 10 - i],
  2,
  9,
)
sort(
  7,
  'surface',
  'Playing fields|أماكن الرياضة',
  'Where do we play?|أين نمارس الرياضة؟',
  'Water|الماء/🏊 🤽 🚣 🏄',
  'Land|اليابسة/🏃 🚴 ⚽ 🏀',
)
pairs(7, 'actions', 'Action match|طابق الفعل', 'run/🏃;swim/🏊;climb/🧗;cycle/🚴;row/🚣;lift/🏋;walk/🚶')
multi(
  7,
  'safety',
  'Safety coach|مدرب السلامة',
  'Choose the safe action.|اختر التصرف الآمن.',
  'Thirsty after a run|عطشان بعد الجري/Drink water|اشرب الماء/Skip water|تجنب الماء;Bike ride|ركوب الدراجة/Wear a helmet|البس الخوذة/Close your eyes|أغمض عينيك;Cross the street|عبور الطريق/Look both ways|انظر في الاتجاهين/Run without looking|اركض دون نظر;Before a swim|قبل السباحة/Find an adult|اطلب إشراف شخص بالغ/Swim alone|اسبح وحدك',
  1,
  'goal',
)
multi(
  7,
  'ordinal',
  'Finish line|خط النهاية',
  'Read the podium from left to right.|اقرأ الترتيب من اليسار إلى اليمين.',
  '🐇 🐢 🐕 · 2nd/🐢/🐇/🐕;🐎 🐅 🐘 · 1st/🐎/🐅/🐘;🦊 🐒 🐇 · 3rd/🐇/🦊/🐒;🐕 🐈 🐇 · 2nd/🐈/🐕/🐇',
  2,
  'race',
)
maths(
  7,
  'score',
  'Three-point shots|ثلاثيات السلة',
  'goal',
  'Each basket is three points. Total?|كل سلة بثلاث نقاط. ما المجموع؟',
  (i) => [i + ' × 🏀', i * 3],
  3,
  8,
)
multi(
  7,
  'elapsed',
  'Race timer|وقت السباق',
  'How many minutes passed?|كم دقيقة مضت؟',
  '2:00 → 2:15/15/10/30;1:10 → 1:30/20/10/40;4:30 → 5:00/30/25/60;2:50 → 3:00/10/20/50;5:45 → 6:30/45/30/15',
  3,
  'race',
)
order(
  7,
  'podium',
  'Race results|نتائج السباق',
  'Fastest time first.|ابدأ بأسرع وقت.',
  '100 m/12s 14s 16s;200 m/25s 28s 30s;400 m/55s 61s 72s;800 m/121s 140s 162s',
  3,
)
pairs(
  8,
  'word',
  'Lunchbox labels|كلمات الطعام',
  'apple/🍎;banana/🍌;cheese/🧀;bread/🍞;carrot/🥕;egg/🥚;rice/🍚;milk/🥛',
)
match(
  8,
  'jobs',
  'Who helps us?|من يساعدنا؟',
  'quiz',
  'Read the clue and find the job.|اقرأ الوصف واختر المهنة.',
  'I teach a class./🧑‍🏫;I put out fires./🧑‍🚒;I grow crops./🧑‍🌾;I fix cars./🧑‍🔧;I work in space./🧑‍🚀;I cook meals./🧑‍🍳',
  2,
)
multi(
  8,
  'where',
  'Where is it?|أين هو؟',
  'Choose the place named in the story.|اختر المكان المذكور.',
  'Ali left his bag at school. Where is it?/🏫/🏠/🏥;She reads at home. Where is she?/🏠/🏫/🏖;We play on the beach. Where are we?/🏖/🏫/🏥;Omar is in the hospital. Where is he?/🏥/🏠/🏭',
)
multi(
  8,
  'why',
  'Story detective|محقق القصة',
  'Choose the most likely reason.|اختر السبب الأرجح.',
  'Lina took an umbrella. The sky was dark./She expected rain./She wanted to swim./She lost a book.;Ali ate two sandwiches after missing lunch./He was hungry./He was cold./He was sleepy.;Noor put on a coat. Snow covered the path./She felt cold./She was thirsty./She felt hot.;Maya whispered beside the sleeping baby./She wanted to be quiet./She wanted to sing loudly./She was running.',
  3,
)
multi(
  8,
  'main',
  'Best title|أفضل عنوان',
  'Find the best title.|اختر العنوان الأنسب.',
  'We plant seeds, water them and watch leaves grow./Our garden/A snow day/My bike;A red bus stops. I climb aboard and find a seat./My bus ride/An island/Our lunch;A kitten drinks milk and curls up on my knee./My little cat/At the zoo/Counting stars;The waves splash as I build a sandcastle./Beach day/Winter snow/At school',
  3,
)
match(
  8,
  'sign',
  'Street signs|لافتات الشارع',
  'quiz',
  'What does the sign mean?|ماذا تعني اللافتة؟',
  '🛑/Stop;🚳/No bicycles;🚯/No littering;🚷/No pedestrians;📵/No mobile phones;🚸/Children crossing',
  2,
)
pairs(
  8,
  'synonym',
  'Similar words|كلمات مترادفة',
  'quick/fast;large/big;small/tiny;happy/glad;begin/start;finish/end;silent/quiet',
  3,
)
listen(
  8,
  'listen-fact',
  'Listen for details|اسمع التفاصيل',
  'Mona has three red books. How many books?/3;We saw five ducks. How many ducks?/5;Omar ate two dates. How many dates?/2;Four cats slept. How many cats?/4;I bought six pens. How many pens?/6',
  2,
)
match(
  8,
  'meaning',
  'Word clues|معاني الكلمات',
  'quiz',
  'Read the definition.|اقرأ التعريف.',
  'A place to borrow books/library;A person who writes books/author;A picture in a book/illustration;A list of word meanings/glossary;The name of a book/title;A section of a book/chapter',
  3,
)
multi(
  8,
  'time-words',
  'Time clues|دلائل الزمن',
  'When did it happen?|متى حدث ذلك؟',
  'She will travel tomorrow./future/past/present;He painted yesterday./past/present/future;We are reading now./present/past/future;I visited last week./past/future/present;I will study next year./future/past/present',
  3,
)
add(
  9,
  'trace-en',
  'English strokes|تتبع الإنجليزية',
  'trace',
  'Trace each line from its dot, in order.|تتبع كل خط من النقطة بالترتيب.',
  alphabet.map((prompt) => ({ prompt })),
)
add(
  9,
  'trace-ar',
  'Arabic strokes|تتبع العربية',
  'trace',
  'Begin at the dot. Follow each arrow.|ابدأ من النقطة واتبع الأسهم.',
  'ا ب ت ث د ر ز س ش ن و ي'.split(' ').map((prompt) => ({ prompt })),
)
order(
  9,
  'spell',
  'Spell the picture|تهجئة الصورة',
  'Pick the letters in order.|اختر الحروف بالترتيب.',
  '🐈/c a t;🐕/d o g;☀/s u n;🐟/f i s h;🐘/e l e p h a n t;🌙/m o o n',
)
order(
  9,
  'sentence',
  'Sentence builder|تركيب الجملة',
  'Build an English sentence.|كوّن جملة إنجليزية.',
  '🐇/The rabbit can jump.;🐦/A bird can fly.;🐈/My cat is sleeping.;🎒/I have a bag.;🍎/She eats an apple.',
)
multi(
  9,
  'punctuate',
  'Punctuation marks|علامات الترقيم',
  'Choose a question mark or period.|اختر علامة الاستفهام أو النقطة.',
  'What is your name__/?/.;She likes milk__/./?;Where is Ali__/?/.;I have a pencil__/./?;Is it blue__/?/.',
)
match(
  9,
  'plural',
  'More than one|صيغة الجمع',
  'quiz',
  'Find the plural.|اختر صيغة الجمع.',
  'child/children;foot/feet;mouse/mice;tooth/teeth;goose/geese;person/people',
  3,
)
sort(
  9,
  'articles',
  'A or an?|أداة التنكير',
  'Pick the article before this word.|اختر أداة التنكير المناسبة.',
  'a/cat book pencil kite tree',
  'an/apple egg orange umbrella insect',
)
multi(
  9,
  'verbs',
  'Verb workshop|ورشة الأفعال',
  'Complete the sentence.|أكمل الجملة.',
  'He ___ football every day./plays/play/playing;They ___ to school each day./walk/walks/walking;I ___ happy./am/is/are;She ___ a red pen./has/have/having;We ___ ready./are/is/am',
  2,
)
order(
  9,
  'puzzle',
  'Compound puzzle|كلمات مركبة',
  'Join the pieces to name the picture.|اجمع جزأي الكلمة لتسمية الصورة.',
  '🌻/sun flower;🌈/rain bow;🏀/basket ball;🦋/butter fly;☃/snow man',
)
multi(
  9,
  'missing',
  'Missing vowels|حروف العلة الناقصة',
  'Choose the missing English vowel.|اختر حرف العلة الإنجليزي الناقص.',
  '🐈 c_t/a/i/o/u;🐕 d_g/o/a/e/i;🐟 f_sh/i/a/o/u;☀ s_n/u/o/i/e;🥚 _gg/e/o/i/a',
  2,
)
