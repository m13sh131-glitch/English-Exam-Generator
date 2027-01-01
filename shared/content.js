import { revise, originals } from './editorial.js'
import { bank as legacy } from '../bank.js'
import { catalog } from '../assets/catalog.js'
import { picture } from './media.js'
import { validate } from '../engine.js'
// Each row is a set of related but visually different referents. Keep alternatives parallel.
const levels = [
  `🐈cat 🐕dog 🐇rabbit 🐁mouse
🐄cow 🐎horse 🐑sheep 🐐goat
🐅tiger 🦁lion 🦓zebra 🦒giraffe
🐘elephant 🐻bear 🐒monkey 🐼panda
🦆duck 🐔chicken 🦉owl 🐧penguin
🐢turtle 🐍snake 🐸frog 🐊crocodile
🐋whale 🐬dolphin 🦈shark 🐙octopus
🐝bee 🐜ant 🦋butterfly 🐌snail
🍎apple 🍌banana 🍐pear 🍊orange
🍉watermelon 🍓strawberry 🍇grapes 🍒cherries
🍋lemon 🍍pineapple 🥭mango 🥥coconut
🥕carrot 🥔potato 🧅onion 🍅tomato
🥒cucumber 🥦broccoli 🌽corn 🧄garlic
🍞bread 🧀cheese 🥚egg 🍚rice
🍕pizza 🥪sandwich 🍔burger 🍟fries
🍪cookie 🎂cake 🍯honey 🍫chocolate
🧊ice 🥛milk 🧃juice ☕coffee
👂ear 👃nose 🦷tooth 👅tongue
🦶foot 🦵leg 🧠brain 🦴bone
👖jeans 🧦socks 👗dress 👕T-shirt
🧢cap 🧤gloves 🧣scarf 👓glasses
👟shoe 👢boot 👑crown 🧥coat
✏pencil 📏ruler ✂scissors 🎒backpack
📖book 🖍crayon 🖌paintbrush 🖊pen
🎨palette 🧩puzzle 🧸teddy_bear 🪁kite
🎈balloon 🎁gift 🔔bell 🎀ribbon
🚗car 🚌bus 🚲bicycle 🚆train
🚚truck 🚑ambulance 🚜tractor 🚕taxi
✈plane 🚁helicopter 🚀rocket ⛵sailboat
🏠house 🏫school 🏥hospital 🏰castle
🌳tree 🌵cactus 🌻sunflower 🍄mushroom
☀sun 🌙moon ⭐star ☁cloud
❄snowflake 🌈rainbow ⚡lightning 💧drop
🔥fire 🌊wave 🪨rock 🍁leaf
🛏bed 🪑chair 🚪door 🪟window
🧹broom 🪣bucket 🧼soap 🪥toothbrush
🥄spoon 🥣bowl 🍴fork_and_knife 🫖teapot
⌚watch 🔑key 💡light_bulb 📷camera
📺television 💻laptop 📱phone 🖨printer
🎸guitar 🎹keyboard 🎺trumpet 🥁drum`,
  `🦊fox 🐺wolf 🦌deer 🦘kangaroo
🦏rhinoceros 🦛hippopotamus 🦬bison 🐪camel
🐿squirrel 🦇bat 🦔hedgehog 🦥sloth
🐹hamster 🦫beaver 🦝raccoon 🦨skunk
🦩flamingo 🦜parrot 🦅eagle 🦢swan
🐞ladybird 🦟mosquito 🕷spider 🦂scorpion
🦀crab 🦭seal 🪼jellyfish 🦐shrimp
🪶feather 🐾paw_prints 🐚seashell 🕸web
🌷tulip 🌹rose 💐bouquet 🌸blossom
🌱seedling 🌲evergreen 🌴palm_tree 🌾grain
🍑peach 🍈melon 🫐blueberries 🥝kiwi
🍆eggplant 🫑bell_pepper 🥑avocado 🥜peanuts
🥐croissant 🥨pretzel 🥞pancakes 🧇waffle
🍝spaghetti 🥗salad 🍿popcorn 🍳fried_egg
🧁cupcake 🍭lollipop 🍩doughnut 🥧pie
🥢chopsticks 🫙jar 🧂salt 🧈butter
🥾hiking_boot 👡sandal 🥿flat_shoe 🩰ballet_shoes
👔necktie 🩳shorts 👛purse 👜handbag
🥽goggles 🥼lab_coat 🦺safety_vest 🕶sunglasses
🚒fire_engine 🚓police_car 🏍motorcycle 🛴scooter
🚂locomotive 🚠cable_car 🛶canoe 🛳passenger_ship
🚦traffic_light 🛑stop_sign 🚏bus_stop ⛽fuel_pump
⚓anchor 🛟life_ring 🪂parachute 🧳suitcase
🏖beach 🏜desert 🏝island 🌋volcano
🏭factory 🏨hotel 🏦bank 🏟stadium
⛺tent ⛲fountain 🛝slide 🎡Ferris_wheel
🌡thermometer 🌪tornado ☔umbrella ☃snowman
🪐planet ☄comet 🌌galaxy 🛰satellite
🏀basketball ⚽football ⚾baseball 🏐volleyball
🎾tennis 🏓table_tennis 🏸badminton 🏏cricket
🏊swimming 🚴cycling 🚣rowing 🏄surfing
🧑‍🏫teacher 🧑‍🍳cook 🧑‍🌾farmer 🧑‍🚒firefighter
🧑‍🚀astronaut 🧑‍🔬scientist 🧑‍🎨artist 🧑‍🔧mechanic
📅calendar 📌pushpin 📎paper_clip 📋clipboard
🔍magnifying_glass 🖥monitor 🖱mouse 🎧headphones
🎤microphone 📻radio 🔦flashlight 🕯candle
🔨hammer 🪛screwdriver 🪚saw 🔧wrench
🚿shower 🛁bathtub 🪞mirror 🛋sofa
🧵thread 🪡needle 🧶yarn 🧺basket
🎻violin 🎷saxophone 🪈flute 🪗accordion`,
  `🦧orangutan 🦍gorilla 🐆leopard 🦣mammoth
🫎moose 🐃water_buffalo 🐗boar 🦙llama
🦦otter 🦡badger 🐏ram 🫏donkey
🦚peacock 🦤dodo 🦃turkey 🐓rooster
🪲beetle 🦗cricket 🪱earthworm 🐛caterpillar
🐡pufferfish 🦑squid 🪸coral 🦪oyster
🪷lotus 🌺hibiscus 🪻hyacinth 🥀wilted_flower
🌿herb 🍀clover 🪴potted_plant 🪺nest
🫚ginger 🫛pea_pod 🫘beans 🌰chestnut
🫒olives 🌶chili_pepper 🥬leafy_greens 🍠sweet_potato
🥖baguette 🥯bagel 🫓flatbread 🥟dumpling
🍣sushi 🌮taco 🍜noodles 🥙stuffed_flatbread
🧑‍🎓graduate 🧑‍💻technologist 🧑‍🏭factory_worker 🕵detective
🤺fencing 🏋weightlifting 🤸gymnastics 🤽water_polo
🥌curling 🏒ice_hockey 🥍lacrosse 🏉rugby
🎿skis ⛸ice_skate 🥊boxing_glove 🤿diving_mask
🪀yo-yo ♟chess_pawn 🎲die 🎯target
🛹skateboard 🛼roller_skate 🛷sled 🪃boomerang
🏗construction_site 🏚abandoned_house 🛖hut 🏛classical_building
🛤railway 🛣motorway 🚧barrier ⛴ferry
🚝monorail 🛺auto_rickshaw 🚛articulated_truck 🚇subway
🛫departure 🛬arrival 🚨emergency_light 🛞wheel
🏔snow-capped_mountain 🌉bridge 🗽Statue_of_Liberty 🗼Tokyo_Tower
🌍globe 🧭compass 🗺world_map 🗾map_of_Japan
🌑new_moon 🌕full_moon 🌓first_quarter 🌗last_quarter
🌅sunrise 🌃night_sky 🌫fog 🌨snowfall
🔬microscope 🔭telescope 🧪test_tube 🧫Petri_dish
🧬DNA 🦠microbe 🧲magnet 📡satellite_dish
🩺stethoscope 🩼crutch 🩹bandage 🩻X-ray
🫀heart 🫁lungs 🦾mechanical_arm 🦻hearing_aid
🪜ladder 🛡shield ⛏pickaxe 🪝hook
⚙gear ⚖balance_scale 🔩nut_and_bolt 🗜clamp
🧯fire_extinguisher 🧽sponge 🧴lotion_bottle 🧷safety_pin
📽projector 🎬clapperboard 📹video_camera 🎞film_strip
💾floppy_disk 🖲trackball 🔌plug 🔋battery
🧮abacus ⌛hourglass ⏱stopwatch ⏰alarm_clock
📜scroll 🔖bookmark 🏷label 📰newspaper
🗄filing_cabinet 🗑wastebasket 💼briefcase 📁folder
✉envelope 📦parcel 📮postbox 🗳ballot_box
🪙coin 💳credit_card 🧾receipt 💎gemstone`,
]
export const vocabulary = levels.map((rows) =>
  rows.split('\n').map((row) =>
    row.split(' ').map((token) => {
      const [, id, word] = token.match(/^([^a-zA-Z]+)(.*)$/)
      if (!catalog[id]) throw Error(token)
      return [id, word.replaceAll('_', ' ')]
    }),
  ),
)
const visual = (grade, id, question, options, correct, alt) => ({
  id: 'art-' + grade + '-' + id + '-' + question,
  grade,
  category: 'Illustrated',
  source: 'Visual practice V7',
  question,
  options,
  correct,
  image: picture(id, alt, id.length > 5 ? 145 : 90),
})
export function illustrated(grade) {
  const band = grade < 5 ? 0 : grade < 9 ? 1 : 2
  const rows = vocabulary[band]
  const out = []
  for (const group of rows.slice(0, grade ? 40 : 10)) {
    const opts = group.map((x) => x[1])
    for (const [id, word] of group) {
      let stem = 'Which label matches the picture?',
        answer = word,
        choices = opts
      if ([2, 4, 6, 8, 10, 12].includes(grade) && /^[a-z]{4,}$/.test(word)) {
        const index = grade <= 4 ? 0 : Math.floor(word.length / 2)
        stem = 'Complete the pictured word. ' + word.slice(0, index) + '_' + word.slice(index + 1)
        answer = word[index]
        choices = [...new Set([answer, ...'tlaries'])].slice(0, 4)
      }
      out.push(visual(grade, id, stem, choices, answer, word))
    }
  }
  const scene = (id, stem, ...opts) => out.push(visual(grade, id, stem, opts, opts[0]))
  scene('classroom', 'The ball is ___ the desk.', 'under', 'on', 'above', 'inside')
  scene('classroom', 'How many books are on the desk?', 'two', 'one', 'three', 'four')
  scene(
    'classroom',
    'Choose the matching sentence.',
    'The chair is to the right of the desk.',
    'The board is under the desk.',
    'The ball is on the chair.',
    'The books are on the floor.',
  )
  scene(
    'cycle',
    'Read the pictures from left to right. What happens after the seed sprouts?',
    'A flower opens.',
    'Snow falls.',
    'The leaves disappear.',
    'A bird lands.',
  )
  if (grade >= 3) {
    scene('cycle', 'Complete the caption. A seed ___ into a plant.', 'grows', 'grow', 'growing', 'have grown')
    scene(
      'chart',
      'The chart shows books borrowed each day. When were the most books borrowed?',
      'Tuesday',
      'Monday',
      'Wednesday',
      'The numbers are equal.',
    )
    scene(
      'chart',
      'Which statement about the number of books borrowed is supported by the chart?',
      'Wednesday exceeded Monday by four.',
      'Monday was the busiest day.',
      'Tuesday matched Wednesday.',
      'The number rose every day.',
    )
  }
  return out
}
export const additions = Array.from({ length: 13 }, (_, g) => illustrated(g)).flat()
export const baseline = [...legacy, ...additions]
export const bank = [...baseline.map(revise), ...originals]
export const available = (g) => bank.filter((q) => q.grade === g && validate(q))
