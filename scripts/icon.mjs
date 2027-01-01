// Original open-book/check mark. Render from the same geometry at each target size.
import { createCanvas } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'
function icon(size) {
  const canvas = createCanvas(size, size),
    c = canvas.getContext('2d')
  c.scale(size / 512, size / 512)
  const gradient = c.createLinearGradient(0, 0, 460, 480)
  gradient.addColorStop(0, '#514ACB')
  gradient.addColorStop(1, '#202058')
  c.fillStyle = gradient
  c.beginPath()
  c.roundRect(4, 4, 504, 504, 113)
  c.fill()
  for (const side of [-1, 1]) {
    c.save()
    c.translate(256, 0)
    c.scale(side, 1)
    c.fillStyle = side === 1 ? '#c9e5ff' : '#ffffff'
    c.beginPath()
    c.moveTo(10, 192)
    c.quadraticCurveTo(82, 139, 180, 155)
    c.lineTo(180, 380)
    c.quadraticCurveTo(92, 363, 10, 418)
    c.closePath()
    c.fill()
    c.restore()
  }
  c.strokeStyle = '#423CA0'
  c.lineWidth = 16
  c.lineCap = 'round'
  for (const y of [226, 279, 332]) {
    c.beginPath()
    c.moveTo(117, y)
    c.quadraticCurveTo(166, y - 2, 206, y + 19)
    c.stroke()
  }
  c.lineWidth = 39
  c.strokeStyle = '#54F1C0'
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(280, 112)
  c.lineTo(323, 155)
  c.lineTo(411, 67)
  c.stroke()
  return canvas.toBuffer('image/png')
}
for (const size of [192, 512]) writeFileSync('icon' + size + '.png', icon(size))
const sizes = [16, 24, 32, 48, 64, 128, 256],
  images = sizes.map(icon)
const header = Buffer.alloc(6 + 16 * sizes.length)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
let offset = header.length
images.forEach((data, i) => {
  const pos = 6 + i * 16
  header[pos] = header[pos + 1] = sizes[i] % 256
  header.writeUInt16LE(1, pos + 4)
  header.writeUInt16LE(32, pos + 6)
  header.writeUInt32LE(data.length, pos + 8)
  header.writeUInt32LE(offset, pos + 12)
  offset += data.length
})
writeFileSync('desktop/app.ico', Buffer.concat([header, ...images]))
