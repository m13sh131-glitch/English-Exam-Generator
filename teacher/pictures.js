import { catalog } from '../assets/catalog.js'
import { escape as e } from '../engine.js'
import { picture, art, illustration } from '../shared/media.js'
import { validImage } from '../shared/packages.js'
export function choosePicture(current, apply) {
  const el = document.createElement('dialog')
  el.setAttribute('aria-label', 'Picture library')
  el.className = 'picker panel'
  document.body.append(el)
  el.innerHTML = `<div class="toolbar"><h2>Picture library</h2><button id="closePic">Cancel</button></div>
 <label>Search ${Object.keys(catalog).length.toLocaleString('en')} illustrations<input type="search" placeholder="Try animals, apple or school"></label>
 <div class="thumbs"></div><div class="toolbar"><button id="backPic">Previous</button><button id="morePic">Next</button></div>
 <label>Or upload a PNG or JPEG under 5 MB<input type="file" accept="image/png,image/jpeg"></label><div id="crop" hidden>
 ${['Zoom', 'Horizontal', 'Vertical'].map((name, i) => `<label>${name}<input type="range" min="${i ? 0 : 100}" max="${i ? 100 : 300}" value="${i ? 50 : 100}"></label>`).join('')}</div>
 <div class="chosen"></div><label>Alternative text<input id="alt" maxlength="240"></label>
 <label>Height (px)<input type="number" id="size" min="45" max="180" value="${current?.size ?? 90}"></label>
 <p class="muted">Only use images you can share. Twemoji © Twitter and contributors, CC BY 4.0. Original diagrams MIT.</p>
 <p role="alert"></p><button class="primary" id="applyPic">Apply picture</button> <button id="clearPic">Remove picture</button>`
  const $ = (sel) => el.querySelector(sel)
  const alt = $('#alt'),
    crop = $('#crop'),
    search = $('input'),
    ranges = [...crop.querySelectorAll('input')]
  let selected = current,
    page = 0,
    source
  function refresh(p) {
    selected = p
    $('.chosen').innerHTML = illustration({ image: p })
  }
  function select(p) {
    crop.hidden = true
    alt.value = p?.alt || ''
    refresh(p)
  }
  select(current)
  function list() {
    const match = Object.entries(catalog).filter(([id, [name, cat]]) =>
      (
        id +
        ' ' +
        name +
        ' ' +
        cat +
        (['mammals', 'birds', 'marine life', 'reptiles', 'bugs'].includes(cat) ? ' animals' : '')
      )
        .toLowerCase()
        .includes(search.value.toLowerCase()),
    )
    $('.thumbs').innerHTML =
      match
        .slice(page * 16, page * 16 + 16)
        .map(
          ([id, [label]]) =>
            `<button data-pic="${e(id)}" title="${e(label)}">${art(id)}<span>${e(label)}</span></button>`,
        )
        .join('') || 'No matches'
    $('#backPic').disabled = page === 0
    $('#morePic').disabled = page * 16 + 16 >= match.length
  }
  list()
  search.oninput = () => {
    page = 0
    list()
  }
  $('#backPic').onclick = () => {
    page--
    list()
  }
  $('#morePic').onclick = () => {
    page++
    list()
  }
  $('.thumbs').onclick = (ev) => {
    const b = ev.target.closest('button')
    if (b) select(picture(b.dataset.pic))
  }
  function redraw() {
    const [zoom, x, y] = ranges.map((r) => Number(r.value) / 100)
    const w = source.width,
      h = source.height,
      scale = Math.min(1, 560 / Math.max(w, h))
    const cv = document.createElement('canvas')
    cv.width = Math.max(1, w * scale)
    cv.height = Math.max(1, h * scale)
    const c = cv.getContext('2d')
    c.fillStyle = '#fff'
    c.fillRect(0, 0, cv.width, cv.height)
    c.drawImage(source, x * (w - w / zoom), y * (h - h / zoom), w / zoom, h / zoom, 0, 0, cv.width, cv.height)
    refresh({ data: cv.toDataURL('image/jpeg', 0.78), size: 90, alt: alt.value })
  }
  crop.oninput = redraw
  $('[type=file]').onchange = async (ev) => {
    try {
      const f = ev.target.files[0]
      if (!f || !['image/jpeg', 'image/png'].includes(f.type) || f.size > 5000000) throw Error()
      const bytes = new Uint8Array(await f.slice(0, 4).arrayBuffer())
      if (!((bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) || bytes.join() === '137,80,78,71'))
        throw Error()
      source?.close()
      source = await createImageBitmap(f)
      if (source.width * source.height > 20000000) throw Error()
      alt.value = ''
      crop.hidden = false
      redraw()
    } catch {
      $('[role=alert]').textContent = 'Choose a valid PNG or JPEG under 5 MB and 20 megapixels.'
    }
  }
  $('#applyPic').onclick = () => {
    const p = { ...selected, alt: alt.value.trim(), size: Number($('#size').value) }
    if (!validImage(p))
      return ($('[role=alert]').textContent =
        'Choose a picture, enter a description and set a height of 45–180.')
    apply(p)
    el.close()
  }
  $('#closePic').onclick = () => el.close()
  $('#clearPic').onclick = () => {
    apply(undefined)
    el.close()
  }
  el.onclose = () => {
    source?.close()
    el.remove()
  }
  el.showModal()
}
