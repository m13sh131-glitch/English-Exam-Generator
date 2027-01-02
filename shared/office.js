import { escape as e } from '../engine.js'
import { download } from './storage.js'
export function zip(files) {
  let enc = new TextEncoder(),
    parts = [],
    central = [],
    offset = 0
  const u = (n, b) => Array.from({ length: b }, (_, i) => (n >>> (8 * i)) & 255)
  for (let [name, text] of Object.entries(files)) {
    let n = enc.encode(name),
      d = text instanceof Uint8Array ? text : enc.encode(text),
      crc = ~0
    for (let x of d) {
      crc ^= x
      for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    crc = ~crc >>> 0
    let local = new Uint8Array([
      80,
      75,
      3,
      4,
      ...u(20, 2),
      ...u(0, 2),
      ...u(0, 2),
      ...u(0, 4),
      ...u(crc, 4),
      ...u(d.length, 4),
      ...u(d.length, 4),
      ...u(n.length, 2),
      0,
      0,
      ...n,
    ])
    parts.push(local, d)
    central.push(
      new Uint8Array([
        80,
        75,
        1,
        2,
        ...u(20, 2),
        ...u(20, 2),
        ...u(0, 2),
        ...u(0, 2),
        ...u(0, 4),
        ...u(crc, 4),
        ...u(d.length, 4),
        ...u(d.length, 4),
        ...u(n.length, 2),
        ...u(0, 2),
        ...u(0, 2),
        ...u(0, 2),
        ...u(0, 2),
        ...u(0, 4),
        ...u(offset, 4),
        ...n,
      ]),
    )
    offset += local.length + d.length
  }
  let size = central.reduce((s, x) => s + x.length, 0)
  return new Blob(
    [
      ...parts,
      ...central,
      new Uint8Array([
        80,
        75,
        5,
        6,
        0,
        0,
        0,
        0,
        ...u(central.length, 2),
        ...u(central.length, 2),
        ...u(size, 4),
        ...u(offset, 4),
        0,
        0,
      ]),
    ],
    { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
  )
}
export function workbook(tables, filename = 'Class-results.xlsx') {
  const ns = 'http://schemas.openxmlformats.org/',
    rel = ns + 'officeDocument/2006/relationships',
    main = ns + 'spreadsheetml/2006/main'
  const relations = (rs) =>
    '<Relationships xmlns="' +
    ns +
    'package/2006/relationships">' +
    rs
      .map(
        ([type, path], i) =>
          '<Relationship Id="rId' + (i + 1) + '" Type="' + rel + '/' + type + '" Target="' + path + '"/>',
      )
      .join('') +
    '</Relationships>'
  const files = {
    '[Content_Types].xml':
      '<Types xmlns="' +
      ns +
      'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      ['workbook', 'worksheets/sheet1', 'worksheets/sheet2']
        .map(
          (p, i) =>
            '<Override PartName="/xl/' +
            p +
            '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.' +
            (i ? 'worksheet' : 'sheet.main') +
            '+xml"/>',
        )
        .join('') +
      '</Types>',
    '_rels/.rels': relations([['officeDocument', 'xl/workbook.xml']]),
    'xl/_rels/workbook.xml.rels': relations([
      ['worksheet', 'worksheets/sheet1.xml'],
      ['worksheet', 'worksheets/sheet2.xml'],
    ]),
    'xl/workbook.xml':
      '<workbook xmlns="' +
      main +
      '" xmlns:r="' +
      rel +
      '"><sheets><sheet name="Scores" sheetId="1" r:id="rId1"/><sheet name="Questions" sheetId="2" r:id="rId2"/></sheets></workbook>',
  }
  tables.forEach(
    (t, i) =>
      (files['xl/worksheets/sheet' + (i + 1) + '.xml'] =
        '<worksheet xmlns="' +
        main +
        '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="2" width="19" customWidth="1"/><col min="3" max="3" width="' +
        (i ? 72 : 12) +
        '" customWidth="1"/></cols><sheetData>' +
        t
          .map(
            (r) =>
              '<row>' +
              r
                .map((x) =>
                  typeof x === 'number'
                    ? '<c><v>' + x + '</v></c>'
                    : '<c t="inlineStr"><is><t>' + e(x) + '</t></is></c>',
                )
                .join('') +
              '</row>',
          )
          .join('') +
        '</sheetData></worksheet>'),
  )
  download(
    filename,
    new Blob([zip(files)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  )
}
