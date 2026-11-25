/**
 * 键盘快捷键判定（纯函数，不依赖 Electron 实例）。
 *
 * 抽出来是因为 before-input-event 是浏览器层事件，CDP 注入的按键直接进 renderer、
 * 不会触发它，端到端测不到；判定逻辑本身可以直接单测。
 */

/** Ctrl+R / Cmd+R 重新加载（仅开发版启用） */
function isReloadShortcut(input) {
  if (!input || input.type !== 'keyDown') return false
  const ctrl = input.control || input.meta
  if (!ctrl || input.shift || input.alt) return false
  return String(input.key || '').toLowerCase() === 'r'
}

/** F11 切换全屏（不区分修饰键，与系统默认行为一致） */
function isFullscreenToggle(input) {
  if (!input || input.type !== 'keyDown') return false
  return input.key === 'F11'
}

module.exports = { isReloadShortcut, isFullscreenToggle }