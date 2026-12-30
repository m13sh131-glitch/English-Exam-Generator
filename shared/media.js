import { catalog } from '../assets/catalog.js'
import { drawings } from '../assets/drawings.js'
import { escape as e } from '../engine.js'
export const picture = (id, alt = catalog[id]?.[0], size = 90) => ({ id, alt, size })
export const imageURL = (p) =>
  p.id ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(drawings[p.id]) : p.data
export const art = (id) => `<img src="${imageURL({ id })}" alt="">`
export const illustration = (q) =>
  q.image
    ? `<img class="illustration" src="${e(imageURL(q.image))}" alt="${e(q.image.alt)}" style="height:${Number(q.image.size)}px">`
    : ''
