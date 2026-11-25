/* 快捷键判定单测 */
const { isReloadShortcut, isFullscreenToggle } = require('../shortcuts')

const results = []
const ok = (n, c, e = '') => results.push({ name: n, pass: !!c, extra: e })

const k = (o) => ({ type: 'keyDown', control: false, meta: false, shift: false, alt: false, key: '', ...o })

// Ctrl+R
ok('Ctrl+R 触发重载', isReloadShortcut(k({ control: true, key: 'r' })))
ok('Ctrl+R 大写 R 也触发', isReloadShortcut(k({ control: true, key: 'R' })))
ok('Cmd+R（mac）也触发', isReloadShortcut(k({ meta: true, key: 'r' })))
ok('无修饰的 R 不触发', !isReloadShortcut(k({ key: 'r' })))
ok('Ctrl+Shift+R 不触发（留给硬刷新/其他）', !isReloadShortcut(k({ control: true, shift: true, key: 'r' })))
ok('Ctrl+Alt+R 不触发', !isReloadShortcut(k({ control: true, alt: true, key: 'r' })))
ok('keyUp 不触发（避免重载两次）', !isReloadShortcut(k({ type: 'keyUp', control: true, key: 'r' })))
ok('Ctrl+其他键不触发', !isReloadShortcut(k({ control: true, key: 'e' })))
ok('input 为 null 不崩', !isReloadShortcut(null))

// F11
ok('F11 触发全屏切换', isFullscreenToggle(k({ key: 'F11' })))
ok('F11 keyUp 不触发', !isFullscreenToggle(k({ type: 'keyUp', key: 'F11' })))
ok('F12 不触发全屏', !isFullscreenToggle(k({ key: 'F12' })))
ok('f11 小写形式不触发（真实事件是大写 F11）', !isFullscreenToggle(k({ key: 'f11' })))
ok('F11 null 不崩', !isFullscreenToggle(null))

console.log('\n===== 快捷键判定 =====')
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.extra ? `  (${r.extra})` : ''}`)
const pass = results.filter((r) => r.pass).length
console.log(`通过 ${pass}/${results.length}`)
process.exit(pass === results.length ? 0 : 1)