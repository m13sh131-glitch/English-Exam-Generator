import { escape as e } from '../engine.js'
import { review, credit } from '../shared/packages.js'
import { download } from '../shared/storage.js'
import { csv } from './insights.js'
import { raster } from './exports.js'
import { cards } from './lesson.js'
export function live(root, items, signal) {
  root.innerHTML = `<section class="panel" id="setup"><h2>Host a round</h2><p>${items.length ? items.length + ' questions from Exam Studio. Question marks apply, with no speed bonus.' : 'Build an exam first, then come back to play.'}</p><div class="toolbar"><button data-view="Exam Studio">Exam Studio</button>${items.length ? '<button id="projector">One device · show &amp; reveal</button>' : ''}</div><details open><summary>Local network setup</summary><p>On the teacher computer run <code>npm run live -- --list</code> to find your private IP. Run <code>npm run live -- YOUR_IP</code> and open http://127.0.0.1:8137 here. Use a trusted private network only. The student link uses plain HTTP. Share nicknames and original material only. Stop the server after class.</p></details>
 ${items.length ? '<div class="formgrid"><label>Time per question (seconds)<input type=number id="timer" min=5 max=300 value=30></label><label>Scoring<select id="teams"><option value="Individual">Individual</option><option value="Teams">Teams</option></select></label></div><button id="host" class="primary">Open lobby</button>' : ''}</section><p role="status" id="connection"></p><section class="panel" id="session" hidden></section>`
  const $ = (id) => root.querySelector('#' + id)
  const local = location.origin === 'http://127.0.0.1:8137'
  const storageKey = 'eth.live.control'
  let control
  try {
    control = sessionStorage.getItem(storageKey)
  } catch {}
  let polling = false,
    busy = false,
    last = ''
  async function send(action, extra = {}) {
    if (busy) return
    busy = true
    try {
      if (!local) throw Error('Start the optional host and open the loopback teacher address.')
      const res = await fetch('/live', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, control, ...extra }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
      })
      if (res.status === 403 || res.status === 404)
        throw Error('Start npm run live on the teacher computer first.')
      const s = await res.json()
      if (s.error) throw Error(s.error)
      if (s.control || s.phase === 'Closed') {
        control = s.control
        try {
          if (control) sessionStorage.setItem(storageKey, control)
          else sessionStorage.removeItem(storageKey)
        } catch {
          /* current tab can continue without reload recovery */
        }
      }
      polling = s.phase !== 'Closed'
      $('session').hidden = !polling
      $('setup').hidden = polling
      $('connection').textContent = polling
        ? 'Connected · ' +
          s.phase +
          ' · ' +
          s.answered +
          ' / ' +
          s.joined +
          ' answered' +
          (s.phase === 'Question' ? ' · ' + s.remaining + ' s' : '')
        : 'Session closed.'
      const signature = JSON.stringify([s.phase, s.round, s.roster])
      if (!polling || last === signature) return
      last = signature
      $('session').innerHTML =
        `${s.join ? '<h2 data-live-label>Join with code ' + e(s.code) + '</h2><img aria-label="QR join link" alt="QR join link" src="' + s.qr + '"><p>' + e(s.join) + '</p>' : ''}
 ${s.question ? '<h2>' + (s.round + 1) + ' / ' + s.total + ' · ' + e(s.question) + '</h2>' + (s.image ? '<img height="130" alt="' + e(s.alt) + '" src="' + e(s.image) + '">' : '') + s.options.map((o, i) => '<p>' + 'ABCD'[i] + ' · ' + e(o) + '</p>').join('') : ''}
 ${s.phase === 'Review' ? '<strong><span data-live-label>Answer ·</span> ' + e(s.correct) + '</strong><p>' + e(s.explanation) + '</p>' : ''}
 <div class="toolbar">${s.results ? '<button id="saveLive" class="primary">Download summary CSV</button>' : '<button id="progressLive" class="primary">' + (s.phase === 'Question' ? 'Reveal' : s.round + 1 === s.total ? 'Finish' : 'Next question') + '</button>'}<button id="endLive">Close session</button></div>
 ${s.teamScores?.length ? '<h3><span data-live-label>Mean points ·</span> ' + s.teamScores.join(' / ') + '</h3>' : ''}
 ${s.scores ? s.scores.map((r) => '<p>' + e(r.nickname) + ' · ' + r.score + '</p>').join('') : s.roster.map((r) => e(r.name) + ' ' + e(r.team) + (r.active ? '' : ' (offline)')).join(' · ')}
 <small>${e(credit)}</small>`
      if (s.results)
        $('saveLive').onclick = () =>
          download(
            'Live.csv',
            csv([
              ['Nickname', 'Team', 'Score', ...Array.from({ length: s.total }, (_, i) => 'Q' + (i + 1))],
              ...s.results,
            ]),
            'text/csv',
          )
      else $('progressLive').onclick = () => send(s.phase === 'Question' ? 'reveal' : 'next')
      $('endLive').onclick = () => {
        if (
          confirm(
            document.documentElement.lang === 'ar'
              ? 'هل تريد إغلاق الجلسة وحذف نتائجها؟'
              : 'Close the session and erase its scores?',
          )
        )
          send('end')
      }
    } catch (err) {
      if (!signal.aborted && action !== 'resume') $('connection').textContent = err.message
    } finally {
      busy = false
    }
  }
  if (items.length) {
    $('projector').onclick = () => cards(items)
    $('host').onclick = async () => {
      try {
        review(items)
        if (items.some((q) => q.status === 'Rejected')) throw Error('Remove rejected items first.')
        if (
          !confirm(
            document.documentElement.lang === 'ar'
              ? 'راجعت الأسئلة ويحق لي مشاركتها على هذه الشبكة.'
              : 'I reviewed the items and can share them on this network.',
          )
        )
          return
        const pictures = await raster(items)
        if (signal.aborted) return
        const quiz = items.map(({ question, options, correct, explanation, image, marks }, i) => {
          const pic = pictures[i]
          return {
            question,
            options,
            correct,
            explanation,
            marks,
            image: pic
              ? {
                  data:
                    'data:image/jpeg;base64,' +
                    btoa(Array.from(pic.bytes, (b) => String.fromCharCode(b)).join('')),
                  alt: image.alt,
                  size: image.size,
                }
              : undefined,
          }
        })
        send('create', { seconds: +$('timer').value, teams: $('teams').value === 'Teams', items: quiz })
      } catch (err) {
        if (!signal.aborted) $('connection').textContent = err.message
      }
    }
  }
  if (local && control) send('resume')
  const interval = setInterval(() => {
    if (polling) send('state')
  }, 1500)
  signal.addEventListener('abort', () => clearInterval(interval))
}
