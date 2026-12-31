import { escape as e } from '../engine.js'
import { parsePack, validText, validImage, decodeImages, licenses, credit } from '../shared/packages.js'
import { validatePlans } from './planner.js'
import { get, put, safeJSON, seal, verify, erase } from '../shared/vault.js'
import { download } from '../shared/storage.js'
export const kinds = ['Title', 'Reading', 'Vocabulary', 'Illustration', 'Quiz', 'Listening']
export function checkSlides(list) {
  if (!Array.isArray(list) || !list.length || list.length > 105) throw Error('Choose 1–105 slides.')
  return list.map(({ kind, title, body, notes, answer, image, options }) => {
    if (
      !kinds.includes(kind) ||
      !validText(title, 400) ||
      !validImage(image) ||
      [body, notes, answer].some((s) => typeof s !== 'string' || s.length > 4000) ||
      !Array.isArray(options) ||
      options.length > 4 ||
      options.some((o) => !validText(o, 140)) ||
      (options.length && (!options.includes(answer) || new Set(options).size !== options.length))
    )
      throw Error('Check slide text, answer and picture.')
    return { kind, title, body, notes, answer, image, options }
  })
}
export async function resource({ kind, title, author, license, content }) {
  if (!validText(title, 120) || !validText(author, 120) || !licenses.includes(license))
    throw Error('Check title, author and license.')
  let items
  if (['exam', 'worksheet', 'game', 'flashcards'].includes(kind)) {
    content = parsePack({
      ...content,
      format: 'eth/7',
      kind: kind === 'flashcards' ? 'worksheet' : kind,
      title,
      author,
      license,
    })
    items = content.items
  } else if (kind === 'presentation') items = content = checkSlides(content)
  else if (kind === 'lesson') {
    validatePlans([content])
    items = []
  } else if (kind === 'illustration' && content && validImage(content)) items = [{ image: content }]
  else throw Error('Unsupported resource kind.')
  if (typeof Image !== 'undefined') await decodeImages(items)
  return seal({ format: 'eth-resource/8', requires: 8, kind, title, author, license, credit, content })
}
export async function unpack(data) {
  if (data?.format === 'eth/7') return resource({ ...data, content: data })
  const record = await verify(data)
  if (record?.format !== 'eth-resource/8' || record.requires !== 8) throw Error('Check resource version.')
  return resource(record)
}
export async function resources(root, open, signal) {
  const $ = (id) => root.querySelector('#' + id)
  const records = (await get('resources')) || []
  if (signal.aborted) return
  root.innerHTML = `<section class="panel"><h2>Resource library</h2><p>Only install material you have permission to use. Files can include answers and notes. Hashes check file integrity, not authorship.</p>
 <div class="formgrid"><label>Preview a local resource or V7 teacher file<input type=file id="resourceFile" accept=".json"></label><button id="example">Browse catalog · The garden</button></div>
 <p role="status" id="notice"></p><div id="resourcePreview"></div></section><section class="panel"><h2>Installed on this device</h2><div id="installed"></div><button id="wipeResources">Clear installed resources</button></section>`
  const msg = (s) => ($('notice').textContent = s)
  async function inspect(row) {
    const data = await unpack(row)
    if (signal.aborted) return
    const { title, kind, author, license, content } = data.data
    const sample = content.items?.[0]?.question || content[0]?.title || content.objective || content.alt
    $('resourcePreview').innerHTML =
      '<h3>' +
      e(title) +
      '</h3><p>' +
      e([kind, author, license].join(' · ')) +
      '</p><p>' +
      e(sample) +
      '</p><details><summary>Inspect contents</summary><pre></pre></details><button class="primary" id="installResource">Install resource</button>'
    $('resourcePreview').querySelector('pre').textContent = JSON.stringify(
      content,
      (k, v) => (k === 'data' ? '[embedded image]' : v),
      2,
    ).slice(0, 25000)
    $('installResource').onclick = async () => {
      try {
        if (records.some((r) => r.sha256 === data.sha256)) throw Error('Already installed.')
        if (records.length >= 50) throw Error('Remove a package before installing more.')
        await put('resources', [...records, data])
        records.push(data)
        list()
        msg('Installed locally.')
      } catch (err) {
        msg(err.message)
      }
    }
    msg('Preview ready.')
  }
  function list() {
    $('installed').innerHTML =
      records
        .map(
          ({ data: r }, i) =>
            '<div class="bankrow"><strong>' +
            e(r.title) +
            '</strong> · ' +
            e(r.kind) +
            '<div class="toolbar"><button data-use="' +
            i +
            '">Open</button><button data-export="' +
            i +
            '">Export</button><button data-uninstall="' +
            i +
            '">Remove</button></div></div>',
        )
        .join('') || '<p>Preview a package to start your library.</p>'
  }
  $('installed').onclick = async (ev) => {
    try {
      const { use, uninstall, export: out } = ev.target.dataset
      if (use != null) open((await unpack(records[+use])).data)
      if (out != null) download('resource.eth.json', JSON.stringify(records[+out]))
      if (uninstall != null && confirm('Remove resource?')) {
        await put(
          'resources',
          records.filter((_, i) => i !== +uninstall),
        )
        records.splice(+uninstall, 1)
        list()
      }
    } catch (err) {
      msg(err.message)
    }
  }
  $('wipeResources').onclick = async () => {
    if (confirm('Delete all installed resources and their recovery copy?')) {
      await erase('resources')
      records.length = 0
      list()
    }
  }
  $('example').onclick = async () => {
    try {
      await inspect(await (await fetch('./assets/garden.json')).json())
    } catch (err) {
      msg(err.message)
    }
  }
  $('resourceFile').onchange = async (ev) => {
    $('resourcePreview').replaceChildren()
    try {
      const f = ev.target.files[0]
      if (f.size > 12000000) throw Error('Choose a file under 12 MB.')
      await inspect(safeJSON(await f.text()))
    } catch (err) {
      msg(err.message)
    }
  }
  list()
}
