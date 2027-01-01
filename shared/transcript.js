// Recording is always opt-in. Never substitute browser cloud speech when local
// recognition is unavailable. Convert in memory to mono little-endian PCM.
export async function pcm(blob) {
  if (!blob?.size || blob.size > 12000000) throw Error('Check recording length.')
  const decoder = new OfflineAudioContext(1, 1, 16000)
  const buffer = await decoder.decodeAudioData(await blob.arrayBuffer())
  const count = Math.min(960000, buffer.length)
  const samples = new Float32Array(count)
  for (let i = 0; i < buffer.numberOfChannels; i++) {
    const channel = buffer.getChannelData(i)
    for (let j = 0; j < count; j++) samples[j] += channel[j] / buffer.numberOfChannels
  }
  const bytes = new DataView(new ArrayBuffer(count * 2))
  for (let i = 0; i < count; i++)
    bytes.setInt16(i * 2, Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), true)
  return bytes.buffer
}

export async function recognizeRecording(blob, signal, language = 'en') {
  if (location.origin !== 'http://127.0.0.1:8137')
    throw Error('Local speech unavailable. Type a transcript below.')
  const body = await pcm(blob)
  signal.throwIfAborted()
  const res = await fetch('/speech', {
    method: 'POST',
    body,
    headers: { 'X-Speech-Language': language, 'Content-Type': 'application/octet-stream' },
    signal: AbortSignal.any([signal, AbortSignal.timeout(35000)]),
  })
  if (!res.ok)
    throw Error(
      res.status === 422
        ? 'No words recognized. Listen again or type below.'
        : 'Local speech unavailable. Type a transcript below.',
    )
  const text = await res.text()
  if (!text.trim() || text.length > 4000) throw Error('Check transcript.')
  return text
}
