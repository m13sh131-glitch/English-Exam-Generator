import { analyze } from './omr.js'
self.onmessage = ({ data }) => {
  try {
    self.postMessage(analyze(...data))
  } catch (err) {
    self.postMessage({ error: err.message })
  }
}
