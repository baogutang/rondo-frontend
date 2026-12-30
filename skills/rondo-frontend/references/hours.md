# 一把时间尺

一天、一周这种长度固定的时间，几张图上下对齐、一起亮时用。变量是 [parts.md](parts.md) 里的那一份。

柱、格子、时间刻度各是一排，都写 `data-hours`，一排里的个数相同（一天 24 个）。指着哪一格，每一排的同一格一起亮。`off` 是和平时不一样，`now` 是现在，`ahead` 是没到，`none` 是没有；柱子的高写成 `style="--v:.62"`。`--soft`、`--care-soft` 是成片用的柔色，比字用的那档浅。

```css
.hours { display: grid; grid-template-columns: repeat(var(--n, 24), 1fr); gap: 3px; touch-action: pan-y; }
.hours > * { transition: opacity .15s ease; } [data-reading] :is(.cells, .bars) > :not(.hot) { opacity: .42; }
.cells > * { height: 20px; border-radius: 4px; background: color-mix(in srgb, var(--ink) 12%, var(--card)); } /* 正常：灰 */
.cells > .off { background: var(--care-soft); }  /* 和平时不一样：才上色 */
.bars { gap: 6px; } .bars > * { height: 104px; border-radius: 8px; background: var(--well); display: flex; align-items: flex-end; }
.bars > ::after { content: ''; width: 100%; height: calc(var(--v, 0) * 100%); border-radius: inherit; background: var(--soft); }
.cells > .ahead, .cells > .none { background: var(--well); } .bars > .ahead::after { background: color-mix(in srgb, var(--ink) 9%, var(--well)); } /* 没到的：淡 */
.hours > .now { background: none; box-shadow: inset 0 0 0 1.5px var(--ink3); } .bars > .now::after { background: none; }
.clock > * { justify-self: center; font: 12px/20px system-ui; color: var(--ink3); font-variant-numeric: tabular-nums; padding: 0 6px; border-radius: 10px; }
.clock > .hot { background: var(--ink); color: var(--ground); }
```

```js
export function sync(board, n, read = () => {}) { // read(k) 把那一刻的数写到页面上，-1 是没在指
  let at = -1
  const light = (k) => {
    if (k === at) return
    at = k; board.toggleAttribute('data-reading', k >= 0)
    for (const row of board.querySelectorAll('[data-hours]')) [...row.children].forEach((e, i) => e.classList.toggle('hot', i === k))
    read(k)
  }
  const move = (e) => { // 按横坐标算是第几格，走在缝里也不闪
    const row = e.target.closest('[data-hours]'); if (!row) return light(-1)
    const r = row.getBoundingClientRect(); light(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - r.left) / r.width) * n))))
  }
  const key = (e) => {
    const k = { ArrowLeft: Math.max(0, at - 1), ArrowRight: Math.min(n - 1, at + 1), Home: 0, End: n - 1, Escape: -1 }[e.key]
    if (k !== undefined && (at >= 0 || e.key !== 'Escape')) { e.preventDefault(); light(k) }
  }
  const off = new AbortController(), on = (type, f) => board.addEventListener(type, f, { signal: off.signal })
  on('pointermove', move); on('pointerdown', move); on('pointerleave', () => light(-1)); on('keydown', key); on('focusout', () => light(-1))
  return () => off.abort()
}
```

`board` 里放一个 `tabindex="0"` 的外框，左右键就能一格格读；手机上按住横着划，竖着还能滚页面。`sync` 返回停止函数，离开页面时叫一次。
