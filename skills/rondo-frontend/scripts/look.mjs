#!/usr/bin/env node
// Lets an agent see and measure its own page. Needs Node 22+ and Chrome; installs nothing.
//
//   node look.mjs <url|file.html> <out-dir> [options]     take pictures and measure
//   node look.mjs beside <out.png> <a.png> <b.png> ...    put pictures next to each other
//   node look.mjs login <url> --profile <dir>             opens a window for the person to sign in, then close
//
//   --w 1440,1920      widths (a width under 760 is shown as a phone)     --h 900
//   --theme light,dark what prefers-color-scheme says, one picture each
//   --full             the whole page, not only the first screen; a part that scrolls by itself is opened up too
//   --profile <dir>    a browser folder that stays signed in. It holds a login: keep it outside every repository
//   --calm             with "reduce motion" switched on
//   --init "js"        runs before the page's own code, e.g. "localStorage.theme=THEME" (THEME is filled in)
//   --do "js"          runs after the page has settled: click, type, open something. Write "await" to have it
//                      waited for; what it returns is printed
//   --keys "Tab Tab Enter Shift+Tab j"   real key presses, after --do
//   --frames 8 --gap 60  a strip of pictures while --do plays (or while the page arrives, without --do)
//   --slow 0.1         plays CSS and Web Animations at a tenth of their speed
//   --clip ".menu"     only this element, with a little room      --scale 2   sharper, to look at details
//   --wait 1200        how long the page gets to settle, in ms
//   --name home        first part of the file names
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const args = process.argv.slice(2), plain = [], o = { w: '1440', h: '900', theme: 'light', wait: '1200', gap: '60', frames: '0', name: 'page', slow: '1', scale: '1' }
const FLAGS = ['full', 'calm'], TAKES = [...Object.keys(o), 'init', 'do', 'keys', 'clip', 'profile']
for (let i = 0; i < args.length; i++) {
  const key = args[i].startsWith('--') ? args[i].slice(2) : null
  if (!key) plain.push(args[i])
  else if (FLAGS.includes(key)) o[key] = true
  else if (TAKES.includes(key) && i + 1 < args.length) o[key] = args[++i]
  else stop(`Unknown option or missing value: ${args[i]}`)
}
if (plain.length < 2) stop(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 21).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'))
function stop(why) { console.error(why); process.exit(1) }

const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => p && existsSync(p))
if (!CHROME) stop('No Chrome found. Set CHROME to its path.')
if (typeof WebSocket === 'undefined') stop(`This needs Node 22 or newer, here is ${process.version}.`)
class Stop extends Error {} // inside the browser: closes it first, then says why
const rest = (ms) => new Promise((r) => setTimeout(r, ms))

/** Runs in the page: everything the browser itself moves, and when it is 90% there. Springs run by a script are not in this list. */
async function motion(ms) {
  const share = (easing) => { const a = new Animation(new KeyframeEffect(null, null, { duration: 1000, easing, fill: 'both' }), null); let first = 1, last = 0; for (let i = 0; i <= 200; i++) { a.currentTime = i * 5; const p = a.effect.getComputedTiming().progress; if (first === 1 && p >= 0.9) first = i / 200; if (Math.abs(1 - p) > 0.1) last = i / 200 } return [first, Math.max(first, last)] }
  const seen = new Map(), old = new Set(document.getAnimations()), end = performance.now() + ms // what ran before is not ours
  while (performance.now() < end) {
    for (const a of document.getAnimations()) {
      const t = a.effect?.getComputedTiming(), el = a.effect?.target
      if (!el || old.has(a) || seen.has(a) || t.iterations === Infinity) continue
      const [first, last] = share(t.easing !== 'linear' ? t.easing : a.effect.getKeyframes()[0]?.easing ?? 'linear')
      seen.set(a, { who: el.tagName.toLowerCase() + [...el.classList].map((c) => '.' + c).join('') + (a.effect.pseudoElement ?? ''), what: a.transitionProperty ?? a.animationName ?? 'script', wrote: t.duration, wait: t.delay, felt: Math.round(t.delay + t.duration * first), rests: Math.round(t.delay + t.duration * last) })
    }
    await new Promise(requestAnimationFrame)
  }
  const kinds = new Map() // twenty cells of one kind are one line, the slowest of them
  for (const one of seen.values()) { const key = one.who + one.what, had = kinds.get(key); kinds.set(key, { ...(had && had.rests > one.rests ? had : one), many: (had?.many ?? 0) + 1 }) }
  return [...kinds.values()].sort((a, b) => b.rests - a.rests)
}

/** A browser of its own with an empty profile: never the person's Chrome. */
async function browser(work) {
  const dir = o.profile ? resolve(o.profile) : mkdtempSync(join(tmpdir(), 'look-')), flags = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-pings', '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank']
  if (o.profile) { mkdirSync(dir, { recursive: true }); rmSync(join(dir, 'DevToolsActivePort'), { force: true }) }
  const nice = existsSync('/usr/bin/nice')
  const chrome = nice ? spawn('/usr/bin/nice', ['-n', '10', CHROME, ...flags], { stdio: 'ignore' }) : spawn(CHROME, flags, { stdio: 'ignore' })
  try {
    const file = join(dir, 'DevToolsActivePort')
    for (let i = 0; i < 150 && !(existsSync(file) && readFileSync(file, 'utf8').includes('\n')); i++) await rest(100)
    if (!existsSync(file)) throw new Stop('Chrome did not start. Is a window with this --profile still open?')
    const port = readFileSync(file, 'utf8').split('\n')[0]
    const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page')
    const ws = new WebSocket(page.webSocketDebuggerUrl)
    await new Promise((r, no) => { ws.onopen = r; ws.onerror = () => no(new Error('No connection to Chrome.')) })
    let id = 0; const waits = new Map(), heard = []
    ws.onmessage = (m) => {
      const d = JSON.parse(m.data)
      if (d.id) { waits.get(d.id)?.(d); waits.delete(d.id) }
      else if (d.method === 'Runtime.exceptionThrown') heard.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text)
      else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') heard.push(d.params.args.map((a) => a.value ?? a.description).join(' '))
      else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') heard.push(`${d.params.entry.text} ${d.params.entry.url ?? ''}`)
    }
    const send = (method, params = {}) => new Promise((r, no) => {
      const n = ++id, late = setTimeout(() => { waits.delete(n); no(new Error(`${method} did not answer`)) }, 30000)
      waits.set(n, (d) => { clearTimeout(late); r(d) })
      ws.send(JSON.stringify({ id: n, method, params }))
    })
    const js = async (code) => {
      const r = (await send('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true })).result
      if (r.exceptionDetails) heard.push(`in --do: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`)
      return r.result?.value
    }
    const press = async (keys) => {
      const CODES = { Tab: 9, Enter: 13, Escape: 27, Space: 32, PageUp: 33, PageDown: 34, End: 35, Home: 36, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Backspace: 8, Delete: 46 }
      const HOLDS = { Alt: 1, Control: 2, Meta: 4, Shift: 8 }
      for (const whole of keys.trim().split(/\s+/)) {
        const parts = whole.length > 1 ? whole.split('+') : [whole], last = parts.pop(), key = last === 'Space' ? ' ' : last, code = CODES[last] ?? last.toUpperCase().charCodeAt(0)
        if (last.length > 1 && !CODES[last]) { heard.push(`--keys: unknown key ${last}`); continue }
        const modifiers = parts.reduce((sum, p) => sum + (HOLDS[p] ?? 0), 0), text = last === 'Enter' ? '\r' : key.length === 1 && !(modifiers & 7) ? key : undefined
        const what = { key, code: CODES[last] ? last : /[a-z]/i.test(last) ? `Key${last.toUpperCase()}` : /\d/.test(last) ? `Digit${last}` : '', windowsVirtualKeyCode: code, modifiers }
        await send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...what, ...(text ? { text } : {}) })
        await send('Input.dispatchKeyEvent', { type: 'keyUp', ...what }); await rest(60)
      }
    }
    const snap = async (to, clip) => {
      for (let i = 0; i < 20; i++) {
        const r = await send('Page.captureScreenshot', { format: 'png', ...(clip ? { captureBeyondViewport: true, clip } : {}) })
        if (r.result?.data) { writeFileSync(to, Buffer.from(r.result.data, 'base64')); return }
        await rest(50)
      }
      heard.push(`No picture for ${to}`)
    }
    for (const part of ['Runtime', 'Page', 'Log', 'Animation']) await send(`${part}.enable`)
    await send('Emulation.setFocusEmulationEnabled', { enabled: true }) // or focus events never come
    await work({ send, js, snap, press, heard })
    ws.close()
  } finally {
    chrome.kill(); await rest(300)
    if (!o.profile) try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }) } catch { /* Chrome is still letting go of it */ }
  }
}

/** Runs in the page. Only facts a picture hides or an eye slides over. */
function measure() {
  const seen = (e) => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width > 1 && b.height > 1 && c.visibility !== 'hidden' && +c.opacity > 0.05 && !e.closest('[aria-hidden="true"]') }
  const name = (e) => `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''} "${(e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`
  const ink = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgba = (css) => { ink.clearRect(0, 0, 1, 1); ink.fillStyle = '#000'; ink.fillStyle = css; ink.fillRect(0, 0, 1, 1); const [r, g, b, a] = ink.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255] }
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1)
  const light = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  const reach = document.head.appendChild(document.createElement('style')); reach.textContent = '*{pointer-events:auto!important}'
  /** What lies behind the text, a sliding slip beside it included. Off screen only its parents are known. */
  const behind = (e) => {
    const words = document.createRange(); words.selectNodeContents([...e.childNodes].find((n) => n.nodeType === 3 && n.data.trim())); const b = words.getClientRects()[0]
    const pile = b ? document.elementsFromPoint(b.x + b.width / 2, b.y + b.height / 2) : [], at = pile.indexOf(e)
    if (at >= 0) return pile.slice(at)
    const parents = []; for (let n = e; n; n = n.parentElement) parents.push(n)
    return parents
  }
  const under = (e) => {
    const layers = []; let stops = null // a gradient: every one of its colours is a possible ground
    for (const n of behind(e)) {
      const c = getComputedStyle(n), picture = c.backgroundImage
      if (picture !== 'none') { stops = /url\(/.test(picture) ? null : (picture.match(/(?:rgba?|oklch|oklab|lab|lch|color|hsla?)\([^()]*\)|#[0-9a-f]{3,8}\b/gi) ?? []).map(rgba); if (!stops?.length || stops.some((s) => s[3] < 1)) return null; break }
      const b = rgba(c.backgroundColor); if (b[3] > 0) layers.push(b); if (b[3] === 1) break
    }
    layers.reverse(); return (stops ?? [[255, 255, 255, 1]]).map((ground) => layers.reduce((base, top) => over(top, base), ground))
  }
  const all = [...document.body.querySelectorAll('*')].filter(seen)
  const texts = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()))
  const sizes = {}, pale = [], cut = [], tiny = [], blind = []
  for (const e of texts) {
    const c = getComputedStyle(e), zoom = e.closest('svg') ? e.getScreenCTM?.()?.a ?? 1 : 1, px = Math.round(parseFloat(c.fontSize) * zoom * 10) / 10
    sizes[px] = (sizes[px] ?? 0) + 1
    if (px < 11.5) tiny.push(`${px}px ${name(e)}`)
    const words = document.createRange(); words.selectNodeContents(e); const w = words.getBoundingClientRect()
    for (let n = e, up = 0; n && n !== document.body && up < 4; n = n.parentElement, up++) {
      const s = getComputedStyle(n), b = n.getBoundingClientRect()
      if (/hidden|clip/.test(s.overflowX) && w.right > b.right + 1) { cut.push(name(e)); break }
      if (/hidden|clip/.test(s.overflowY) && w.bottom > b.bottom + px * 0.35) { cut.push(`${name(e)} (below)`); break }
    }
    if (e.closest('svg') || e.matches(':disabled')) continue
    const backs = under(e); if (!backs) { blind.push(name(e)); continue }
    const ratio = Math.min(...backs.map((back) => { const [a, b] = [light(over(rgba(c.color), back)), light(back)].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05) }))
    const big = px >= 24 || (px >= 18.6 && +c.fontWeight >= 700)
    if (ratio < (big ? 3 : 4.5)) pale.push(`${ratio.toFixed(2)} ${name(e)}`)
  }
  const press = all.filter((e) => e.matches('a[href],button,input,select,textarea,[role=button],[role=tab]'))
  const unnamed = press.filter((e) => !(e.innerText || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title || e.placeholder || e.labels?.length || e.querySelector('img[alt]:not([alt=""]),svg title')))
  reach.remove()
  // Element by element: "overflow-x: clip" on the page hides this from scrollWidth. Boxes that scroll by themselves are fine.
  const held = (e) => {
    for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) {
      const how = getComputedStyle(n).overflowX
      if (/auto|scroll/.test(how) || (how !== 'visible' && n.getBoundingClientRect().right < innerWidth - 2)) return true // cut inside a smaller box: meant
    }
    return false
  }
  const out = all.filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !held(e))
  return {
    'sticks out on the right': out.map((e) => `${Math.round(e.getBoundingClientRect().right - innerWidth)}px ${name(e)}`),
    'scrolls sideways inside (meant?)': all.filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1).map((e) => `${e.scrollWidth - e.clientWidth}px ${name(e)}`),
    'text sizes (px: how many)': Object.entries(sizes).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}: ${v}`).join(', '),
    'corner radii in use': [...new Set(all.map((e) => getComputedStyle(e).borderRadius).filter((r) => r !== '0px'))].slice(0, 12).join(' / '),
    'text cut off': cut, 'smaller than 11.5px': tiny, 'too pale to read (under 4.5, big text 3)': [...new Set(pale)], 'on a picture or see-through gradient, contrast not measured: look yourself': blind,
    'controls without a name': unnamed.map(name),
    'transition: all': all.filter((e) => { const c = getComputedStyle(e); return c.transitionProperty === 'all' && parseFloat(c.transitionDuration) > 0 }).length,
  }
}

process.on('uncaughtException', (e) => { console.error(e instanceof Stop ? e.message : e); process.exit(1) })

if (plain[0] === 'login') {
  if (!o.profile) stop('login needs --profile <dir>, outside every repository')
  mkdirSync(resolve(o.profile), { recursive: true })
  console.log('A new Chrome window is open. Sign in there, then quit that window (Cmd+Q).')
  await new Promise((done) => spawn(CHROME, [`--user-data-dir=${resolve(o.profile)}`, '--no-first-run', '--no-default-browser-check', plain[1]], { stdio: 'ignore' }).on('exit', done))
} else if (plain[0] === 'beside') {
  const [, out, ...pics] = plain
  const missing = pics.filter((p) => !existsSync(p)); if (missing.length) stop(`Not found: ${missing.join(', ')}`)
  const page = `<body style="margin:0;background:#777;padding:16px;display:grid;grid-template-columns:repeat(${pics.length},1fr);gap:16px;align-items:start;font:600 22px system-ui;color:#fff">${pics.map((p) => `<div>${basename(p, '.png')}<img src="${pathToFileURL(resolve(p))}" style="display:block;width:100%;margin-top:8px"></div>`).join('')}`
  const dir = mkdtempSync(join(tmpdir(), 'look-beside-')), file = join(dir, 'index.html'); writeFileSync(file, page)
  await browser(async ({ send, js, snap }) => {
    const width = Math.min(2400, 900 * pics.length)
    await send('Emulation.setDeviceMetricsOverride', { width, height: 100, deviceScaleFactor: 1, mobile: false })
    await send('Page.navigate', { url: pathToFileURL(file).href }); await rest(500)
    await js('await Promise.all([...document.images].map((i)=>i.decode()))')
    await snap(resolve(out), { x: 0, y: 0, width, height: await js('return document.documentElement.scrollHeight'), scale: 1 })
  })
  rmSync(dir, { recursive: true, force: true }); console.log(resolve(out))
} else {
  const [where, out] = plain, url = /^[a-z]+:\/\//.test(where) ? where : pathToFileURL(resolve(where)).href
  mkdirSync(out, { recursive: true })
  await browser(async ({ send, js, snap, press, heard }) => {
    let script
    const looks = {}
    for (const w of o.w.split(',').map(Number)) for (const theme of o.theme.split(',')) {
      const small = w < 760, label = `${o.name}-${w}-${theme}${o.calm ? '-calm' : ''}`
      heard.length = 0
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: +o.h, deviceScaleFactor: small ? 2 : +o.scale, mobile: small })
      await send('Emulation.setTouchEmulationEnabled', { enabled: small })
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: o.calm ? 'reduce' : 'no-preference' }] })
      if (script) await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: script })
      script = o.init ? (await send('Page.addScriptToEvaluateOnNewDocument', { source: o.init.replaceAll('THEME', JSON.stringify(theme)) })).result.identifier : null
      await send('Animation.setPlaybackRate', { playbackRate: +o.slow })
      const went = await send('Page.navigate', { url }); if (went.result?.errorText) throw new Stop(`${url}: ${went.result.errorText}`)
      const area = async () => {
        if (!o.clip) return null
        const found = await js(`const e = document.querySelector(${JSON.stringify(o.clip)}); if (!e) return null; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = e.getBoundingClientRect(); return { x: Math.max(0, b.x + scrollX - 12), y: Math.max(0, b.y + scrollY - 12), width: b.width + 24, height: b.height + 24, scale: 1 }`)
        if (!found) heard.push(`--clip: nothing matches ${o.clip}`)
        return found
      }
      const strip = async () => { const part = o.do || o.keys ? await area() : null; for (let i = 0; i < +o.frames; i++) { await snap(join(out, `${label}-${String(i).padStart(2, '0')}.png`), part); await rest(+o.gap) } }
      if (+o.frames && !o.do) await strip()
      await rest(+o.wait)
      if (o.do || o.keys) { const moves = js(`return (${motion})(1500)`).catch(() => []); await rest(30); const going = (async () => { const said = o.do ? await js(o.do) : null; if (o.keys) await press(o.keys); return said })(); if (+o.frames) await strip(); const said = await going; if (said != null) console.log(typeof said === 'object' ? JSON.stringify(said) : said); await rest(500); const slow = (await moves).filter((m) => m.rests > 250); if (slow.length) console.log(`  moves slower than 250ms (at rest within a tenth; give each a reason): ${slow.length}`); for (const m of slow.slice(0, 8)) console.log(`    ${m.rests}ms ${m.who} ${m.what}${m.many > 1 ? ` × ${m.many}` : ''} (written ${Math.round(m.wrote)}ms${m.wait ? ` after ${Math.round(m.wait)}ms` : ''})`) }
      const facts = await js(`return (${measure})()`)
      if (o.full && !+o.frames) { // an app whose middle scrolls: make the window as tall as what is inside
        const more = await js(`return Math.max(0, ...[...document.querySelectorAll('body *')].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientWidth > innerWidth / 2 && e.clientHeight > innerHeight / 2).map((e) => e.scrollHeight - e.clientHeight))`)
        if (more > 4) { await send('Emulation.setDeviceMetricsOverride', { width: w, height: Math.min(12000, +o.h + more), deviceScaleFactor: small ? 2 : +o.scale, mobile: small }); await rest(400) }
      }
      const height = o.full ? await js('return document.documentElement.scrollHeight') : 0, part = +o.frames ? null : await area()
      if (!+o.frames) await js(`await Promise.race([Promise.all([...document.images].filter((i) => i.currentSrc && i.loading !== 'lazy').map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 1500))])`) // a picture still being decoded comes out blank
      if (!+o.frames) await snap(join(out, `${label}.png`), part ?? (o.full ? { x: 0, y: 0, width: w, height, scale: 1 } : null))
      if (!+o.frames) { const now = readFileSync(join(out, `${label}.png`)).toString('base64'); if (Object.values(looks[w] ??= {}).includes(now)) heard.push('This theme looks exactly like the one before: either it has no such theme, then take only the one it has, or it keeps its own setting, see --init'); looks[w][theme] = now }
      console.log(`\n${resolve(out, label)}${+o.frames ? '-00.png …' : '.png'}`)
      for (const [what, found] of Object.entries(facts ?? {})) if (Array.isArray(found) ? found.length : found) console.log(`  ${what}: ${Array.isArray(found) ? `${found.length}\n    ${found.slice(0, 8).join('\n    ')}${found.length > 8 ? '\n    …' : ''}` : found}`)
      const wrong = [...new Set(heard)]; if (wrong.length) console.log(`  errors: ${wrong.length}\n    ${wrong.slice(0, 12).join('\n    ')}`)
    }
  })
}
process.exit(0)
