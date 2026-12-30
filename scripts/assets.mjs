import { scenes } from '../shared/scenes.js'
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'
const read = (name) => readFileSync('node_modules/' + name, 'utf8')
const subjects = JSON.parse(read('emojibase-data/en/data.json'))
const groups = JSON.parse(read('emojibase-data/en/messages.json')).subgroups
const catalog = {},
  drawings = {},
  manifest = []
const select = {
  0: '😀😁😆😅🤣🙂🙃🫠😉😊😇',
  1: '🥰😍🤩🥲',
  2: '😋😜',
  3: '🤗🫢🫣🤫🤔🫡',
  4: '🤐🤨😐😶😶‍🌫️🙄😬😮‍💨🤥🫨',
  5: '😌😔😴',
  6: '😷🤒🤕🤢🤧🥵🥶😵',
  9: '😕😟☹️😮😲😳🥺😨😥😢😭😱😣😓🥱',
  10: '😤😠',
  11: '🤡👻👽🤖',
  14: '❤️💔❤️‍🩹',
  15: '💯💥💫💦💨🕳️💬💭💤',
  16: '👋✋🫴',
  17: '👌🤏✌️🤞🤟🤙',
  18: '👈👉👆👇🫵',
  19: '👍👎✊',
  22: '💪🦾🦿🦵🦶👂🦻👃🧠🫀🫁🦷🦴👀👅👄',
  23: '👶🧒👦👧👨👩🧔👴👵',
  25: '🧑‍⚕️🧑‍🎓🧑‍🏫🧑‍⚖️🧑‍🌾🧑‍🍳🧑‍🔧🧑‍🏭🧑‍💼🧑‍🔬🧑‍💻🧑‍🎤🧑‍🎨🧑‍✈️🧑‍🚀🧑‍🚒👮🕵️💂👷🤴👸🧕🤵👰🧑‍🍼',
  26: '🦸🧙🧚🧜🧞',
  30: '🧑‍🤝‍🧑👨‍👩‍👧‍👦👨‍👦👩‍👧',
  31: '🗣️👤👥🫂👣',
  48: '🍼🥛☕🫖🍵🥤🧋🧃🧉🧊',
  59: '⌛⏳⌚⏰⏱️⏲️🕰️',
  62: '🏆🏅',
  83: '🗿🪧🪪',
  86: '⬆️↗️➡️↘️⬇️↙️⬅️↖️↕️↔️🔃🔄',
  89: '🔀🔁▶️⏩️⏭️⏮️⏪️⏸️⏹️⏺️⏏️🎦📶🛜📳📴',
  92: '‼️⁉️❓❗',
  94: '⚕️♻️⭕✅❌©️®️™️',
  97: '🔴🟦🔶🔺',
  98: '🏁🚩🏳️',
  // Distinct emblems or layouts for flag geography. Omit plain tricolour variants.
  99: '🇦🇱🇦🇴🇦🇷🇦🇺🇦🇿🇧🇦🇧🇧🇧🇩🇧🇷🇧🇸🇧🇹🇧🇼🇧🇿🇨🇦🇨🇨🇨🇩🇨🇭🇨🇱🇨🇲🇨🇳🇨🇺🇨🇻🇨🇾🇨🇿🇩🇲🇩🇴🇩🇿🇪🇨🇪🇬🇪🇷🇪🇸🇪🇹🇪🇺🇫🇮🇫🇯🇫🇲🇬🇧🇬🇩🇬🇪🇬🇭🇬🇷🇬🇹🇬🇾🇭🇰🇭🇳🇭🇷🇭🇹🇮🇳🇮🇴🇮🇶🇮🇷🇮🇸🇯🇲🇯🇴🇰🇪🇰🇬🇰🇭🇰🇮🇰🇲🇰🇷🇰🇼🇰🇿🇱🇦🇱🇧🇱🇰🇱🇸🇲🇦🇲🇩🇲🇪🇲🇰🇲🇳🇲🇷🇲🇹🇲🇻🇲🇼🇲🇽🇲🇾🇳🇦🇳🇵🇴🇲🇵🇦🇵🇬🇵🇭🇵🇰🇵🇹🇵🇾🇶🇦🇷🇼🇸🇦🇸🇨🇸🇬🇸🇮🇸🇰🇸🇲🇸🇷🇸🇸🇸🇻🇸🇿🇹🇯🇹🇱🇹🇲🇹🇳🇹🇴🇹🇹🇹🇻🇺🇬🇺🇳🇺🇸🇺🇾🇺🇿🇻🇦🇻🇨🇻🇪🇻🇺🇼🇸🇿🇦🇿🇲🇿🇼',
}
const symbols = (s) =>
  Array.from(
    new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s.replaceAll('\ufe0f', '')),
    (x) => x.segment,
  )
const skip = symbols(
  '🌆🩸🐵🐶🐱🐈‍⬛🐯🐴🐮🐷🐭🐰🐤🐦‍⬛🐲🐳🍏🔪🏩🚍🚔🚖🚘🌚🌛🌜🌝🌞🌟⛄🎇🧨🔫🎰♠️♥️♦️♣️🩲👙🔉📀🔎📗📘📙💴💶💷🗡️⚔️💣🚬🔞',
)
for (const { emoji, label, hexcode, subgroup: i, version } of subjects) {
  const symbol = emoji.replaceAll('\ufe0f', '')
  if (
    version > 15 ||
    skip.includes(symbol) ||
    !(select[i]
      ? symbols(select[i]).includes(symbol)
      : [7, 8, 13, 20, 21, 24, 27, 28, 29, 91, 95].includes(i) || (i >= 34 && i <= 85))
  )
    continue
  if ([24, 27, 28, 29].includes(i) && /♀|♂|👨|👩/.test(symbol)) continue
  const id = hexcode.toLowerCase().replace(/-fe0f(?!-200d)/g, '')
  let svg
  try {
    svg = read('@twemoji/svg/' + id + '.svg')
  } catch {
    continue
  }
  if (!/^<svg /.test(svg) || /<(script|foreignObject|image)|\bon\w+=|href=|url\(/i.test(svg)) continue
  const category =
    {
      25: 'Professions',
      27: 'Daily activities',
      30: 'Family',
      42: 'Fruits',
      43: 'Vegetables',
      73: 'Books',
      76: 'Writing',
      77: 'School objects',
      95: 'Numbers',
      97: 'Shapes',
      99: 'Geography',
    }[i] || groups[i].message
  catalog[symbol] = [label, category]
  drawings[symbol] = svg
  manifest.push({
    id: symbol,
    label,
    category,
    author: 'Twitter, Inc. and other contributors',
    source: 'https://github.com/jdecked/twemoji/blob/v15.0.0/assets/svg/' + id + '.svg',
    license: 'CC-BY-4.0',
    attribution:
      'Twemoji graphics © Twitter and contributors, optimized by @twemoji/svg 15.0.0. https://creativecommons.org/licenses/by/4.0/',
  })
}
for (const [id, [label, svg]] of Object.entries(scenes)) {
  catalog[id] = [label, 'Scenes and diagrams']
  drawings[id] = svg
  manifest.push({
    id,
    label,
    category: 'Scenes and diagrams',
    author: 'English Teacher Hub contributors',
    source: 'shared/scenes.js',
    license: 'MIT',
    attribution: 'English Teacher Hub contributors, see LICENSE',
  })
}
writeFileSync('assets/manifest.json', JSON.stringify(manifest, null, 2) + '\n')
for (const [name, data] of Object.entries({ catalog, drawings }))
  writeFileSync('assets/' + name + '.js', 'export const ' + name + ' = ' + JSON.stringify(data) + '\n')
console.log(manifest.length, 'illustrations', new Set(manifest.map((a) => a.label)).size, 'labels')
const icons = {}
for (const name of 'library book-open book-open-check file-pen-line files folder-open book-marked layers headphones graduation-cap scan-line chart-no-axes-column gamepad-2 users circle-help moon sun arrow-right arrow-up-right chevron-right check cloud-off monitor play volume-2 volume-x rotate-ccw house star earth languages settings pencil ruler plus palette shapes puzzle image upload save download printer menu x presentation school notebook-pen flask-conical trophy sparkles mic search panel-left user-round clipboard-list check-check undo-2 expand'.split(
  ' ',
)) {
  const svg = read('lucide-static/icons/' + name + '.svg')
  icons[name] = svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.indexOf('</svg>')).trim()
}
writeFileSync(
  'assets/icons.js',
  'const paths = ' +
    JSON.stringify(icons, null, 2) +
    '\nexport const icon = name => `<svg class="icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`\n',
)
for (const [src, dest] of Object.entries({
  '@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2': 'dm.woff2',
  '@fontsource-variable/dm-sans/LICENSE': 'DM-Sans.txt',
  'lucide-static/LICENSE': 'Lucide.txt',
  'emojibase-data/LICENSE': 'Emojibase.txt',
}))
  copyFileSync('node_modules/' + src, 'assets/' + dest)
