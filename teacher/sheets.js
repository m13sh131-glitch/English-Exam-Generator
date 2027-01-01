// Reserve space below flowing columns or use a separate writing page. Coordinates
// are integer percentages of the space between the measured header and footer.
import { escape as e } from '../engine.js'
import { validImage, decodeImages } from '../shared/packages.js'
import { illustration } from '../shared/media.js'
import { choosePicture } from './pictures.js'
const kinds = ['Text', 'Rectangle', 'Ellipse', 'Writing lines', 'Picture', 'Table']
const geometry = ['x', 'y', 'w', 'h']
const maxPages = 12,
  maxLayers = 20
export function validateSheets(layout) {
  if (layout.sheets === undefined) return []
  const pages = layout.sheets
  if (!Array.isArray(pages) || pages.length > maxPages) throw Error('Invalid worksheet pages.')
  const anchors = layout.attach ?? []
  if (
    !Array.isArray(anchors) ||
    anchors.length > pages.length ||
    anchors.some((v) => !Number.isInteger(v) || v < 0 || v > 100) ||
    new Set(anchors.filter(Boolean)).size !== anchors.filter(Boolean).length
  )
    throw Error('Use a different exam page for each drawing.')
  for (const page of pages) {
    if (!Array.isArray(page) || !page.length || page.length > maxLayers)
      throw Error('Invalid worksheet layers.')
    for (const item of page) {
      if (
        !item ||
        !kinds.includes(item.kind) ||
        !geometry.every((k) => Number.isInteger(item[k]) && item[k] >= 0 && item[k] <= 100) ||
        item.w < 5 ||
        item.h < 5 ||
        item.x + item.w > 100 ||
        item.y + item.h > 100 ||
        typeof item.text !== 'string' ||
        item.text.length > 400 ||
        /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(item.text) ||
        (['Text', 'Table'].includes(item.kind) && !item.text.trim()) ||
        (item.kind === 'Picture' ? !item.image || !validImage(item.image) : item.image !== undefined)
      )
        throw Error('Check worksheet content and printable bounds.')
    }
  }
  return pages
}
export function decodeLayout(layout) {
  return decodeImages([{ image: layout.logo }, ...validateSheets(layout).flat()])
}
export const sheetCSS = `.folio .drawing{position:relative;flex:1;min-height:0;direction:ltr}
.folio .object{position:absolute;white-space:pre-wrap;overflow-wrap:anywhere;padding:0;line-height:1.2}
.folio .shape{border:1.4pt solid #283a5b}
.folio .ellipse{border-radius:50%}
.folio .object img{width:100%;height:100%!important;object-fit:contain}
.folio .ruled{display:flex;flex-direction:column}
.folio .ruled i{flex:1;border-bottom:1px dotted #485367}
.folio .object table{table-layout:fixed;font-size:inherit;line-height:inherit}`
function position(node, item) {
  for (const [i, k] of geometry.entries()) node.style[['left', 'top', 'width', 'height'][i]] = item[k] + '%'
}
export async function drawSheet(frame, items, number, attached = false) {
  const board = document.createElement('div')
  board.className = 'drawing'
  board.dataset.sheet = number
  const columns = frame.querySelector('.cols')
  if (attached) {
    board.style.flex = '0 0 35%'
    columns.after(board)
  } else columns.replaceWith(board)
  for (const item of items) {
    const node = document.createElement('div')
    node.className = 'object'
    node.dir = 'auto'
    position(node, item)
    board.append(node)
    if (item.kind === 'Picture') {
      node.innerHTML = illustration(item)
      await node.firstChild.decode()
    } else if (item.kind === 'Table') {
      node.innerHTML =
        '<table>' +
        item.text
          .split('\n')
          .map(
            (line) =>
              '<tr>' +
              line
                .split('|')
                .map((cell) => '<td>' + e(cell) + '</td>')
                .join('') +
              '</tr>',
          )
          .join('') +
        '</table>'
    } else if (item.kind === 'Writing lines') {
      node.classList.add('ruled')
      node.innerHTML = '<i></i>'.repeat(Math.max(1, Math.round(item.h / 6)))
    } else if (item.kind === 'Text') node.textContent = item.text
    else {
      node.classList.add('shape')
      if (item.kind === 'Ellipse') node.classList.add('ellipse')
    }
  }
  if (
    board.clientHeight < 50 ||
    [...board.children].some(
      (node) => node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1,
    )
  )
    throw Error('Worksheet ' + (number + 1) + ' does not fit. Increase object size or shorten text.')
}
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
export function moved(item, dx, dy, unit = 1) {
  const snap = (v) => Math.round(v / unit) * unit
  return {
    ...item,
    x: clamp(snap(item.x + dx), 0, 100 - item.w),
    y: clamp(snap(item.y + dy), 0, 100 - item.h),
  }
}
export function bindDrawing(container, ui, layout, change) {
  for (const board of container.querySelectorAll('.drawing')) {
    const index = Number(board.dataset.sheet)
    const list = layout.sheets[index]
    for (const [k, node] of [...board.children].entries()) {
      const item = list[k]
      node.onpointerdown = (event) => {
        if (event.button !== 0 || !event.isPrimary) return
        event.preventDefault()
        const startX = event.clientX,
          startY = event.clientY,
          bounds = board.getBoundingClientRect()
        const next = (ev) =>
          moved(
            item,
            (100 * (ev.clientX - startX)) / bounds.width,
            (100 * (ev.clientY - startY)) / bounds.height,
            ui.snap ? 5 : 1,
          )
        node.setPointerCapture(event.pointerId)
        board.classList.add('guides')
        node.onpointermove = (ev) => {
          if (ev.pointerId === event.pointerId) position(node, next(ev))
        }
        const stop = () => {
          node.onpointermove = node.onpointerup = node.onpointercancel = node.onlostpointercapture = null
          board.classList.remove('guides')
          position(node, item)
        }
        node.onpointercancel = node.onlostpointercapture = stop
        node.onpointerup = (ev) => {
          if (ev.pointerId !== event.pointerId) return
          stop()
          ui.page = index
          ui.layer = k
          ui.open = true
          change(() => Object.assign(item, next(ev)))
        }
      }
    }
  }
}

export function sheetEditor(root, ui, layout, change, refresh, state) {
  const pages = validateSheets(layout)
  ui.page = clamp(ui.page, 0, Math.max(0, pages.length - 1))
  const page = pages[ui.page]
  ui.layer = clamp(ui.layer, 0, Math.max(0, (page?.length ?? 1) - 1))
  const item = page?.[ui.layer]
  const details = document.createElement('details')
  details.id = 'worksheetEditor'
  details.open = ui.open
  details.ontoggle = () => {
    if (details.isConnected) ui.open = details.open
  }
  root.append(details)
  function select(id, label, values, n) {
    return (
      '<label>' +
      label +
      '<select id="' +
      id +
      '">' +
      values
        .map((v, i) => '<option value="' + i + '" ' + (n === i ? 'selected' : '') + '>' + e(v) + '</option>')
        .join('') +
      '</select></label>'
    )
  }
  details.innerHTML =
    '<summary>Extra writing pages</summary><p data-safety>Student pages only. Drag or enter percentages. Positions can overlap. Word uses reading order.</p><button id="addSheet">Add writing page</button>'
  const $ = (id) => details.querySelector('#' + id)
  const add = (kind, image) => ({
    kind,
    x: 5,
    y: 5,
    w: kind === 'Writing lines' ? 90 : 45,
    h: kind === 'Writing lines' ? 36 : 20,
    text: kind === 'Text' ? 'Notes' : kind === 'Table' ? 'Word|Meaning' : '',
    ...(image ? { image } : {}),
  })
  if (page) {
    details.insertAdjacentHTML(
      'beforeend',
      select(
        'sheetIndex',
        'Writing page',
        pages.map((_, i) => String(i + 1)),
        ui.page,
      ) +
        '<label>Exam page (0 for separate sheet)<input id="attach" type="number" min="0" max="100" required value="' +
        (layout.attach?.[ui.page] || 0) +
        '"></label>' +
        (page.some((a, i) =>
          page
            .slice(i + 1)
            .some((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h),
        )
          ? '<p role="status" id="overlap">Objects overlap. Check their layers.</p>'
          : '') +
        '<button id="duplicateSheet">Duplicate page</button><button id="removeSheet">Remove page</button>' +
        select(
          'layerIndex',
          'Layer',
          page.map((o, i) => i + 1 + ' · ' + o.kind),
          ui.layer,
        ) +
        select('shapeKind', 'New object', kinds, 0) +
        '<button id="newObject">Add object</button><button id="dropObject">Remove object</button><button id="backLayer">Send to back</button><button id="frontLayer">Bring to front</button>' +
        (['Text', 'Table'].includes(item.kind)
          ? '<label>Object text<textarea id="objectText" maxlength="400" dir="auto">' +
            e(item.text) +
            '</textarea></label>'
          : '') +
        '<div class="formgrid">' +
        geometry
          .map(
            (k, i) =>
              '<label>' +
              ['Left %', 'Top %', 'Width %', 'Height %'][i] +
              '<input id="object' +
              k +
              '" type="number" min="' +
              (i < 2 ? 0 : 5) +
              '" max="100" step="1" required value="' +
              item[k] +
              '"></label>',
          )
          .join('') +
        '</div>' +
        '<label><input type="checkbox" id="snapSheet" ' +
        (ui.snap ? 'checked' : '') +
        '>Snap to 5% grid</label>',
    )
    $('attach').onchange = ({ target }) => {
      const n = Number(target.value),
        links = pages.map((_, i) => layout.attach?.[i] || 0)
      if (!target.reportValidity() || (n && links.some((v, j) => j !== ui.page && v === n))) {
        target.value = links[ui.page]
        state.textContent = 'Use a different exam page for each drawing.'
        return
      }
      links[ui.page] = n
      change(() => (layout.attach = links))
    }
    $('sheetIndex').onchange = (ev) => {
      ui.page = +ev.target.value
      ui.layer = 0
      refresh()
    }
    $('layerIndex').onchange = (ev) => {
      ui.layer = +ev.target.value
      refresh()
    }
    $('snapSheet').onchange = (ev) => (ui.snap = ev.target.checked)
    $('duplicateSheet').disabled = pages.length >= maxPages
    $('duplicateSheet').onclick = () =>
      change(() => {
        layout.attach?.splice(ui.page + 1, 0, 0)
        pages.splice(ui.page + 1, 0, structuredClone(page))
        ui.page++
      })
    $('removeSheet').onclick = () => {
      if (confirm(document.documentElement.lang === 'ar' ? 'حذف صفحة الكتابة؟' : 'Remove this writing page?'))
        change(() => {
          layout.attach?.splice(ui.page, 1)
          pages.splice(ui.page, 1)
        })
    }
    $('newObject').disabled = page.length >= maxLayers
    $('newObject').onclick = () => {
      const kind = kinds[+$('shapeKind').value]
      const insert = (image) => {
        if (!details.isConnected) return
        change(() => {
          const obj = add(kind, image)
          obj.y = clamp(5 + page.length * 10, 0, 100 - obj.h)
          page.push(obj)
          ui.layer = page.length - 1
        })
      }
      if (kind === 'Picture')
        choosePicture(undefined, (image) => {
          if (image) insert(image)
        })
      else insert()
    }
    $('dropObject').disabled = page.length === 1
    $('dropObject').onclick = () => change(() => page.splice(ui.layer, 1))
    for (const [id, to] of [
      ['frontLayer', page.length - 1],
      ['backLayer', 0],
    ]) {
      $(id).disabled = to === ui.layer
      $(id).onclick = () =>
        change(() => {
          page.splice(ui.layer, 1)
          page.splice(to, 0, item)
          ui.layer = to
        })
    }
    if ($('objectText'))
      $('objectText').onchange = (ev) => {
        if (!ev.target.value.trim()) {
          ev.target.value = item.text
          return
        }
        change(() => (item.text = ev.target.value))
      }
    for (const k of geometry) {
      const el = $('object' + k)
      el.onchange = () => {
        if (!el.reportValidity()) {
          el.value = item[k]
          return
        }
        const next = { ...item, [k]: Number(el.value) }
        if (next.x + next.w > 100 || next.y + next.h > 100) {
          state.textContent = 'Keep objects inside the printable area.'
          el.value = item[k]
          return
        }
        change(() => Object.assign(item, next))
      }
    }
  }
  $('addSheet').disabled = pages.length >= maxPages
  $('addSheet').onclick = () =>
    change(() => {
      layout.sheets = pages
      ui.page = pages.length
      ui.layer = 0
      pages.push([add('Writing lines')])
    })
}
