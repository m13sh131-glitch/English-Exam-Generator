// These short rules only depend on the current item. No learner text is sent anywhere.
const rules = {
  sum: 'Start with the first number and count forward.|ابدأ بالعدد الأول وعدّ إلى الأمام.',
  difference: 'Start with the first number and count back.|ابدأ بالعدد الأول وعدّ للخلف.',
  clock: 'The short hand points to the hour.|العقرب القصير يشير إلى الساعة.',
  even: 'Make pairs. One left over means odd.|كوّن أزواجًا. بقاء واحد يعني أن العدد فردي.',
  articles: 'Use an before a vowel sound.|استعمل an قبل الصوت المتحرك.',
  vowels: 'Look for A, E, I, O or U.|ابحث عن A أو E أو I أو O أو U.',
  tens: 'Ignore the last digit to find whole tens.|احذف رقم الآحاد لتعرف عدد العشرات الكاملة.',
  goal: 'Count up from the first number to ten.|عدّ من العدد الأول حتى عشرة.',
  count: 'Touch each star once from left to right.|المس كل نجمة مرة واحدة من اليسار إلى اليمين.',
  share:
    'Which number times the divisor gives the first number?|ما العدد الذي إذا ضربته في المقسوم عليه أعطاك العدد الأول؟',
  verbs: 'Find the subject first. Is it one person or a group?|حدد الفاعل أولًا. هل هو فرد أم مجموعة؟',
  rhyme: 'Say both words. Listen to their ending sounds.|انطق الكلمتين واستمع إلى الصوت الأخير.',
  'ar-dots': 'Look above and below the letter.|انظر فوق الحرف وتحته.',
  treasure: 'Start at the top left. Count down, then across.|ابدأ من أعلى اليسار وعدّ لأسفل ثم لليمين.',
  maze: 'Follow the pale squares to the bottom right.|اتبع المربعات الفاتحة إلى أسفل اليمين.',
  jigsaw: 'Match the edges to the small picture.|طابق الحواف مع الصورة الصغيرة.',
  trace: 'Start at green and follow the purple line.|ابدأ من الأخضر واتبع الخط البنفسجي.',
  compare: 'The wide end points to the larger number.|الجهة المفتوحة تقابل العدد الأكبر.',
  'time-words': 'Yesterday means past. Tomorrow means future.|أمس للماضي وغدًا للمستقبل.',
  plural: 'These words change their middle sound or ending.|يتغير وسط هذه الكلمات أو نهايتها في الجمع.',
  'ar-vowel': 'Look for a mark above or below the letter.|لاحظ شكل الحركة وموقعها.',
  punctuate: 'Does the speaker want an answer?|هل ينتظر المتحدث جوابًا؟',
  planets: 'Earth is third from the Sun. Mars is fourth.|الأرض ثالث كوكب من الشمس والمريخ رابعها.',
  order: 'Build the sequence one piece at a time.|كوّن التسلسل قطعة بعد أخرى.',
  memory: 'Remember the position before turning a second card.|تذكّر المكان قبل قلب البطاقة الثانية.',
  pairs: 'Start on the left, then find a match on the right.|ابدأ باليسار ثم ابحث عن المطابق على اليمين.',
}
export function coach(game, r, t, attempts) {
  const clue = rules[game.id] || r.hint || rules[game.mode]
  if (attempts < 2 && clue) return t(clue)
  if (r.sequence) return t('Read in this order · |اقرأ بالترتيب · ') + r.sequence.join(' ')
  if (r.answer && game.mode !== 'treasure') {
    if (attempts < 2 && r.answer.length > 2 && !r.answer.includes('|'))
      return t('Starts with |يبدأ بـ ') + Array.from(r.answer)[0]
    return t('Look for |ابحث عن ') + t(r.answer)
  }
  return t(clue || game.instruction)
}
