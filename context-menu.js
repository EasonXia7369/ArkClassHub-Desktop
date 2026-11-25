/**
 * 右键菜单模板构建（纯函数，不依赖 Electron 实例）。
 *
 * 抽出来是为了能直接测：原生 Menu 不在 DOM 里，起 GUI 抓不到菜单项，
 * 而模板数组本身就是"菜单长什么样"的唯一真相。
 *
 * 为什么用系统菜单而不是自绘：原生自带键盘导航（方向键+回车）、贴屏幕边缘自动翻转、
 * 点击外部关闭、焦点归还——这些自绘都要自己实现且容易出边界情况。
 * 代价是字体/配色不可自定义，但右键菜单是瞬时 UI，行为正确优先于视觉统一。
 */

/**
 * @param {object} params Electron 的 context-menu 事件参数（mediaType / srcURL / isEditable / selectionText）
 * @param {object} opts
 * @param {boolean} opts.isPackaged 打包版？开发版才给重新加载/开发者工具
 * @param {() => void} opts.onSaveImage 点"图片另存为"的回调（由主进程注入 dialog 逻辑）
 * @param {() => void} opts.onReload
 * @param {() => void} opts.onDevTools
 * @returns {Array} Menu.buildFromTemplate 可用的模板；空数组表示不弹菜单
 */
function buildContextMenuTemplate(params, opts = {}) {
  const { isPackaged = true, onSaveImage, onReload, onDevTools } = opts
  const template = []
  const sel = (params.selectionText || '').trim()
  const devExtras = !isPackaged

  // 图片：另存为（消息里的图片右键可保存）
  if (params.mediaType === 'image' && params.srcURL) {
    template.push({
      label: '图片另存为…',
      click: () => onSaveImage && onSaveImage(params.srcURL),
    })
    // 图片上右键只做这一件事：再叠「全选」对图片没有意义
    return template
  }

  // 输入框：剪切 / 复制 / 粘贴 / 全选（Electron 的 role 会按可用性自动置灰）
  if (params.isEditable) {
    template.push({ role: 'cut', label: '剪切' })
    template.push({ role: 'copy', label: '复制' })
    template.push({ role: 'paste', label: '粘贴' })
    template.push({ type: 'separator' })
    template.push({ role: 'selectAll', label: '全选' })
  } else if (sel) {
    // 选中了文字（非输入框）：复制 + 全选
    template.push({ role: 'copy', label: '复制' })
    template.push({ type: 'separator' })
    template.push({ role: 'selectAll', label: '全选' })
  } else if (!devExtras) {
    // 空白处且非开发版：给一个最小菜单，避免右键毫无反应
    template.push({ role: 'selectAll', label: '全选' })
  }

  // 空白处（开发版）：重新加载 / 开发者工具
  // 注意 Electron 的空白处 mediaType 是字符串 'none'（真值），不能用 !params.mediaType 判断，
  // 否则这一支永远进不来。
  const isMedia = !!params.mediaType && params.mediaType !== 'none'
  if (!params.isEditable && !sel && !isMedia) {
    if (devExtras) {
      if (template.length) template.push({ type: 'separator' })
      template.push({ label: '重新加载', accelerator: 'Ctrl+R', click: () => onReload && onReload() })
      template.push({ label: '开发者工具', accelerator: 'Ctrl+Shift+I', click: () => onDevTools && onDevTools() })
    }
  }

  return template
}

module.exports = { buildContextMenuTemplate }