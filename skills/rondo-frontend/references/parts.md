# 拿来就能改的代码

不依赖框架和库，都在浏览器里跑通过。色值、形状、曲线换成这个产品自己推出来的；项目里已有同样的东西就用项目的。

目录：放进框架里 · 变量 · 按下和焦点 · 减少动态 · 滑动的选中底 · 弹簧 · 走掉一行 · 展开 · 留住旧数据 · 撤销 · 换明暗 · 拖和甩 · 大字撑满一行。几张图共用一把时间尺的代码在 [hours.md](hours.md)

## 放进框架里

- 都要等元素真的在页面上：Vue 在 `onMounted` 里调，React 在 `useEffect` 里调。
- 返回停止函数的（`slide`、`drag`、`fill`，`keep` 的 `stop`），在 `onBeforeUnmount` 或 `useEffect` 的返回值里叫一次。
- 用到 `calm` 的要一起拷：弹簧、走掉一行、换明暗。

## 变量

一份变量管浅色、深色和那一块深色面板，没指定主题时跟随系统。`‹›` 里的都换成这个产品自己推出来的；括号里前一个是浅色，后一个是深色。

```css
/* 每种颜色管什么：墨=主按钮和选中；好和涨=‹›；当心和跌=‹›；出错和删除=‹›；品牌色只在标志上 */
@property --night { syntax: '<color>'; inherits: true; initial-value: #000; }
:root {
  color-scheme: light dark;
  --ground: light-dark(‹浅底›, ‹深底›);
  --card: light-dark(‹浅面板›, ‹深面板，比底亮›);
  --well: light-dark(‹浅凹槽›, ‹深凹槽›);
  --ink: light-dark(‹主字›, ‹主字›);
  --ink2: light-dark(‹次字›, ‹次字›);
  --ink3: light-dark(‹淡字，也要过 4.5›, ‹淡字›);
  --good: light-dark(‹好›, ‹好，提亮›); --care: light-dark(‹当心›, ‹当心，提亮›); --bad: light-dark(‹出错›, ‹出错，提亮›);
  --lift: color-mix(in srgb, var(--ink) 6%, transparent);
  --line: color-mix(in srgb, var(--ink) 10%, transparent);
  --shadow: 0 1px 1px light-dark(rgb(0 0 0 / .03), transparent), 0 18px 40px -22px light-dark(rgb(0 0 0 / .16), transparent);
  --night: light-dark(‹深底›, ‹比深底再深一级›);
  --out: cubic-bezier(.16, 1, .3, 1);
}
:root[data-theme='light'] { color-scheme: light; } :root[data-theme='dark'] { color-scheme: dark; } .night { color-scheme: dark; background: var(--night); color: var(--ink); }
```

`.night` 里的组件一行不用改。要支持 2024 年以前的浏览器，就把两套值分开写，并在深色和 `.night` 里把 `--lift`、`--line`、`--shadow` 也重写一遍，否则深色面板拿到的还是浅色那份。

## 按下和焦点

```css
button { touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
.btn { white-space: nowrap; flex: none; transition: transform .16s ease-out, background-color .16s ease, color .16s ease; } .btn.main { background: var(--ink); color: var(--ground); }
.btn:not(:disabled):active { transform: scale(.96); } :focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
@media (hover: hover) {
  .btn:not(:disabled, .main):hover { background: color-mix(in srgb, var(--ink) 12%, transparent); }
  .btn.main:not(:disabled):hover { background: color-mix(in srgb, var(--ink) 86%, var(--ground)); }
}
@media (pointer: coarse) { .btn { min-height: 44px; } input, textarea, select { font-size: 16px; } }
```

## 减少动态

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important; scroll-behavior: auto !important;
    transition-property: opacity, color, background-color !important; transition-duration: .15s !important; transition-delay: 0s !important;
  }
  [class*='-enter-from'], [class*='-leave-to'] { transform: none !important; } /* 只关过渡不够：终点还写着位移，会一下跳到旁边再淡掉 */
  [aria-busy='true'] .mark { animation: breathe 1.2s ease-in-out infinite alternate !important; } /* 在等的记号改成一呼一吸，不能停死；@keyframes breathe { to { opacity: .45 } } */
}
```

```js
export const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
```

## 滑动的选中底

容器 `position: relative`，里面第一个元素是空的 `<i class="slip">`，选中的按钮带 `aria-pressed="true"`（导航用 `aria-current="page"`）。选中一变它自己跟过去。

```css
.slip { position: absolute; left: 0; top: 0; z-index: 0; background: var(--ink); border-radius: inherit; pointer-events: none; }
.slip.ready { transition: transform .2s var(--out), width .2s var(--out), height .2s var(--out); }
.slip ~ * { position: relative; z-index: 1; transition: color .2s ease; }
```

```js
export function slide(box) {
  const slip = box.querySelector('.slip')
  const place = () => {
    const on = box.querySelector('[aria-pressed="true"], [aria-current="page"]')
    slip.style.visibility = on ? '' : 'hidden'
    if (!on) return
    let x = 0, y = 0
    for (let e = on; e && e !== box; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop } // 选项外面套了分组也对
    Object.assign(slip.style, { width: on.offsetWidth + 'px', height: on.offsetHeight + 'px', transform: `translate(${x}px, ${y}px)` })
  }
  place()
  requestAnimationFrame(() => slip.classList.add('ready')) // 第一次直接在位，之后才滑；导航自己变成两排时也先拿掉 ready，不然底色会从字上划过去
  const size = new ResizeObserver(place), choice = new MutationObserver(place) // 字体到了、窗口变了、换了选中，都重量
  size.observe(box); choice.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] })
  return () => { size.disconnect(); choice.disconnect() }
}
```

## 弹簧

半路改主意时从眼前的位置和速度接着走。组件卸载时叫 `set` 停在当前值。

```js
/** const s = spring(0, x => el.style.transform = `translateX(${x}px)`); s.to(120); s.to(0, 松手速度) */
export function spring(at, draw, { stiffness = 130, damping = 20 } = {}) {
  let v = 0, goal = at, last = 0, frame = 0
  const step = (now) => {
    let left = Math.min((now - last) / 1000, 0.064); last = now
    for (; left > 0; left -= 0.004) { const dt = Math.min(left, 0.004); v += (stiffness * (goal - at) - damping * v) * dt; at += v * dt }
    if (Math.abs(goal - at) < 0.01 && Math.abs(v) < 0.01) { at = goal; v = 0; frame = 0 } else frame = requestAnimationFrame(step)
    draw(at)
  }
  return {
    to(next, speed = v) { goal = next; v = speed
      if (calm()) { this.set(next); return }
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(step) }
    },
    set(value) { cancelAnimationFrame(frame); frame = 0; v = 0; at = goal = value; draw(at) },
    get at() { return at },
  }
}
```

## 走掉一行

走的先脱离排版，剩下的从旧位置滑到新位置，竖排横排都行。`way` 是 1 或 -1，表示往哪边去。它不删元素，播完再删：不用框架时 `leave(row).then(() => row.remove())`；React 里 `await leave(row)` 之后再改数据。撤销用 `back(list, row, 原来的下一行)`，那一行得还在清单里，放最后就不写。Vue 用 `<TransitionGroup @before-leave>`，在那里照 `leave` 钉住位置和宽高、写 `inert`、交接焦点；同时离开几行时，位置要在第一行脱离排版之前一起量好；再给行写 `:where(li) { transition: none }`，不然没滑完又来一次会跳。只在离场类里写 `position: absolute`，行会缩成一小条，连按两下回车会提交两次。排序、筛选、换列数用 `shift`。表格的 `tr` 不能这样脱离，只淡出。

```js
const slow = (delay) => ({ duration: 320, delay, fill: 'backwards', easing: getComputedStyle(document.documentElement).getPropertyValue('--out') || 'ease-out' })
export async function shift(items, change, delay = 0) { // change() 真的去改页面，框架里在里面等它更新完
  const was = new Map(items.map((r) => [r, r.getBoundingClientRect()])); await change()
  if (!calm()) for (const r of items) {
    const a = was.get(r), b = r.getBoundingClientRect(), x = a.x - b.x, y = a.y - b.y
    if (x || y) r.animate({ transform: [`translate(${x}px, ${y}px)`, 'none'] }, { ...slow(delay), composite: 'add' }) // 叠在没滑完的上面，连着来也不跳
  }
}
function room(list, high) { // 外框和挪动的行一起收、一起长
  list.getAnimations().forEach((a) => a.id === 'room' && a.cancel()); const now = list.offsetHeight
  if (!calm() && Math.abs(high - now) > 1) list.animate({ height: [high + 'px', now + 'px'], alignContent: ['start', 'start'] }, { ...slow(80), id: 'room' })
}
export async function leave(row, way = 1) { // 列表容器写 position: relative
  if (row.inert) return // 连按两下，第二下不算
  const own = getComputedStyle(row), { width, height } = own, top = row.offsetTop - parseFloat(own.marginTop) + 'px', left = row.offsetLeft - parseFloat(own.marginLeft) + 'px'
  const all = [...row.parentElement.children].filter((r) => !r.inert), i = all.indexOf(row), next = all[i + 1] ?? all[i - 1], held = row.contains(document.activeElement) ? document.activeElement.dataset.act : null
  const list = row.parentElement, high = list.offsetHeight, page = document.body.style; page.minHeight = document.documentElement.scrollHeight + 'px' // 页面一瞬间也不能变短，不然滚到最底下时整页会往下掉
  shift(all.filter((r) => r !== row), () => { Object.assign(row.style, { position: 'absolute', top, left, width, height, pointerEvents: 'none' }); row.inert = true }, 80).then(() => { room(list, high); page.minHeight = '' }) // 晚 80 毫秒补位，等走的那行字先淡掉，免得两行叠在一起
  if (held && next) next.querySelector(`[data-act="${held}"]`)?.focus() // 焦点交给补上来那一行的同一个按钮
  if (calm()) { row.style.visibility = 'hidden'; return }
  const how = { duration: 200, easing: 'ease-out', fill: 'forwards' }
  row.animate({ opacity: [1, 0] }, { ...how, duration: 130 }) // 淡出另起一段：和叠加的位移写在一起就不淡了
  await row.animate({ transform: ['none', `translateX(${way * 24}%)`] }, { ...how, composite: 'add' }).finished.catch(() => new Promise(() => {})) // 半路被叫回来，后面的删除就不做了
}
export async function back(list, row, next = null) { // 撤销：放回 next 那行前面，还没走完就叫回来也行
  const rest = [...list.children].filter((r) => r !== row && !r.inert), high = list.offsetHeight
  await shift(rest, () => { list.insertBefore(row, next); row.getAnimations().forEach((a) => a.cancel()); row.inert = false; for (const k of ['position', 'top', 'left', 'width', 'height', 'pointerEvents', 'visibility']) row.style[k] = '' }, 80) // 先放回页面再清动画，不在页面上的清不掉，会一直看不见
  room(list, high); row.animate({ opacity: [0, 1] }, { duration: 150, delay: calm() ? 0 : 200, fill: 'backwards' }) // 其余的先让开，它再淡进来，不压在别人身上
}
```

## 展开

内容多高就开多高，不猜最大高度。

```css
.fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .25s var(--out); } .fold.open { grid-template-rows: 1fr; }
.fold > div { min-height: 0; overflow: clip; visibility: hidden; transition: visibility .25s; } .fold.open > div { visibility: visible; }
```

## 留住旧数据

第一次才有“正在读”；之后旧数据一直在。`busy()` 返回真时，自动刷新先等着。

```js
export function keep(load, show, { every = 60_000, busy = () => false } = {}) {
  let turn = 0, data = null, timer = 0, gone = false
  const read = async () => {
    const mine = ++turn; clearTimeout(timer)
    try { const next = await load(); if (mine !== turn || gone) return; data = next; show({ data, error: null }) }
    catch (error) { if (mine !== turn || gone) return; show({ data, error }) } // 旧的还给，外加一句出了什么事
    timer = setTimeout(quiet, every)
  }
  const quiet = () => (document.hidden || busy() ? (timer = setTimeout(quiet, 2000)) : read())
  show({ data, error: null }); read()
  return { read, stop() { gone = true; clearTimeout(timer) } }
}
```

## 撤销

页面上一直放着 `<div class="notes" role="status"></div>`。指针或焦点在上面、切去别的标签页时不倒数，回来接着数。

```js
export function note(box, text, undo) {
  const el = document.createElement('p'), why = new Set(), over = new AbortController(); el.append(text)
  const clock = el.animate([], undo ? 7000 : 3600), gone = () => { over.abort(); el.remove() }; clock.onfinish = gone
  const when = (to, event, what, yes) => to.addEventListener(event, () => { if (yes()) why.add(what); else why.delete(what); why.size ? clock.pause() : clock.play() }, { signal: over.signal })
  for (const [on, off] of [['pointerenter', 'pointerleave'], ['focusin', 'focusout']]) { when(el, on, on, () => true); when(el, off, on, () => false) }
  when(document, 'visibilitychange', 'away', () => document.hidden)
  if (undo) { const b = document.createElement('button'); b.type = 'button'; b.textContent = '撤销'; b.onclick = () => { gone(); undo() }; el.append(b) } // 接上 Cmd+Z 时只撤最后一条，按住不重复
  for (const old of [...box.children].filter((p, i, all) => !p.querySelector('button') || i < all.length - 1)) old.remove() // 只说一声的留最新一条，能撤销的多留一条
  box.append(el)
}
```

## 换明暗

从按钮处扩开一个圆是 rondo 的做法；换成这个产品自己的动法（盖过去、拉上去），只改 `clipPath` 那一行。切换时关掉所有元素自己的过渡，免得各变各的糊成一片。

```html
<!-- 放在 <head> 最前面：首次显示前就定好，不闪 -->
<script>try { if (localStorage.theme) document.documentElement.dataset.theme = localStorage.theme } catch {}</script>
```

```css
.swapping::view-transition-old(root), .swapping::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
.swapping::view-transition-new(root) { clip-path: circle(0); } /* 动画接手前先藏好，免得整屏闪一下 */ .swapping, .swapping * { transition: none !important; }
```

```js
let turn = 0
export function flip(button) {
  const root = document.documentElement, dark = (root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) !== 'dark'
  const set = () => { root.dataset.theme = dark ? 'dark' : 'light'; try { localStorage.theme = root.dataset.theme } catch {} }
  if (!document.startViewTransition || calm()) return set()
  const r = button.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const mine = ++turn; root.classList.add('swapping')
  const t = document.startViewTransition(set)
  t.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 420, fill: 'forwards', easing: 'cubic-bezier(.65, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' }), () => {}) // 播的时候整页点不动，别再加长
  t.finished.finally(() => mine === turn && root.classList.remove('swapping')) // 又按了一次，就留给最后那次收
}
```

## 拖和甩

`move(dx)` 每次移动都叫，直接写位置；`end(dx, speed, land)` 松手时叫，`land` 是按速度算出会停在哪；被打断时 `end(0, 0, 0)`。元素写 `touch-action: pan-y; user-select: none`。

```js
export function drag(el, { move, end }) {
  let id = null, from = 0, on = false, trail = []
  const over = new AbortController(), listen = (to, what, does) => to.addEventListener(what, does, { signal: over.signal })
  const stop = (ok) => (e) => {
    if (e.pointerId !== id) return
    id = null; if (!on) return
    const eat = (c) => { c.stopPropagation(); c.preventDefault() }; addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true)) // 甩完那一下不算点击，也不打开链接
    if (!ok) return end(0, 0, 0)
    const [t, x] = trail[0], speed = e.timeStamp - trail.at(-1)[0] > 90 ? 0 : ((e.clientX - x) / Math.max(1, e.timeStamp - t)) * 1000
    end(e.clientX - from, speed, e.clientX - from + speed * 0.2)
  }
  listen(el, 'pointerdown', (e) => { if (id !== null || e.button || e.target.closest('button, input, textarea, select')) return; id = e.pointerId; from = e.clientX; on = false; trail = [[e.timeStamp, from]] })
  listen(window, 'pointermove', (e) => { // 听整个窗口：指针甩出卡片也接得住
    if (e.pointerId !== id) return
    if (!e.buttons) return stop(false)(e) // 松手没听到，当作放弃
    if (!on) { if (Math.abs(e.clientX - from) < 6) return; on = true; el.setPointerCapture(id) }
    trail.push([e.timeStamp, e.clientX]); trail = trail.filter(([t]) => e.timeStamp - t < 90) // 只看最后 90 毫秒
    move(e.clientX - from)
  })
  listen(el, 'dragstart', (e) => e.preventDefault()) // 标题常常是链接，按在上面也要能拖
  listen(window, 'pointerup', stop(true)); listen(window, 'pointercancel', stop(false))
  return () => over.abort()
}
```

## 大字撑满一行

公开页的一句话横跨内容区。按内容区的宽度量，不按窗口宽度；字体到了、字换了都重量。窄到放不下时改成折行。

```js
export function fill(line, { most = 160, least = 40 } = {}) { // line 是块级元素
  const fit = () => {
    const box = getComputedStyle(line.parentElement), room = line.parentElement.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight)
    Object.assign(line.style, { whiteSpace: 'nowrap', width: 'max-content', fontSize: '100px' })
    const px = (room / line.offsetWidth) * 100
    Object.assign(line.style, px < least ? { whiteSpace: 'normal', width: 'auto', fontSize: least + 'px' } : { fontSize: Math.min(most, px) + 'px' })
  }
  const size = new ResizeObserver(fit), words = new MutationObserver(fit)
  size.observe(line.parentElement); words.observe(line, { subtree: true, childList: true, characterData: true }); document.fonts.ready.then(fit)
  return () => { size.disconnect(); words.disconnect() }
}
```
