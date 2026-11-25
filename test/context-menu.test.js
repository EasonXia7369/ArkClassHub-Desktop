/* 右键菜单模板单测：原生 Menu 抓不到 DOM，直接断言模板数组 */
const { buildContextMenuTemplate } = require('../context-menu')

const results = []
const ok = (name, cond, extra = '') => {
  results.push({ name, pass: !!cond, extra })
}

const labels = (t) => t.filter((x) => x.label).map((x) => x.label)

// ① 输入框（开发版）：剪切/复制/粘贴/全选，不给重新加载
const editable = buildContextMenuTemplate(
  { isEditable: true, selectionText: '', mediaType: 'none' },
  { isPackaged: false },
)
ok('输入框有剪切/复制/粘贴', ['剪切', '复制', '粘贴'].every((l) => labels(editable).includes(l)))
ok('输入框有全选', labels(editable).includes('全选'))
ok('输入框无重新加载', !labels(editable).includes('重新加载'))
ok(
  '输入框用 role 而非自定义 click',
  editable.filter((x) => ['cut', 'copy', 'paste', 'selectAll'].includes(x.role)).length === 4,
)

// ② 选中文字（非输入框，打包版）：复制 + 全选
const selection = buildContextMenuTemplate(
  { isEditable: false, selectionText: '这是一段被选中的文字', mediaType: 'none' },
  { isPackaged: true },
)
ok('选中文字有复制', labels(selection).includes('复制'))
ok('选中文字有全选', labels(selection).includes('全选'))
ok('选中文字无图片另存为', !labels(selection).some((l) => l.includes('图片')))

// ③ 图片（打包版）：图片另存为 在最前，且回调收到正确 URL
let savedUrl = null
const image = buildContextMenuTemplate(
  { isEditable: false, selectionText: '', mediaType: 'image', srcURL: 'https://ach.macrostar.top/a.png?token=t' },
  { isPackaged: true, onSaveImage: (u) => (savedUrl = u) },
)
ok('图片有"图片另存为"', labels(image)[0] === '图片另存为…', labels(image).join('/'))
ok('图片菜单只有一项（不叠全选）', image.length === 1, `items=${image.length}`)
image[0].click()
ok('图片回调收到 srcURL', savedUrl === 'https://ach.macrostar.top/a.png?token=t', String(savedUrl))

// ④ 空白处 + 打包版：只有全选（最小可用菜单，非空）
const blankProd = buildContextMenuTemplate(
  { isEditable: false, selectionText: '', mediaType: 'none' },
  { isPackaged: true },
)
ok('打包版空白处非空菜单', blankProd.length > 0)
ok('打包版空白处只有全选', labels(blankProd).join('/') === '全选', labels(blankProd).join('/'))
ok('打包版空白处无开发者工具', !labels(blankProd).includes('开发者工具'))

// ⑤ 空白处 + 开发版：全选 + 重新加载 + 开发者工具
let reloadHit = 0
let devtoolsHit = 0
const blankDev = buildContextMenuTemplate(
  { isEditable: false, selectionText: '', mediaType: 'none' },
  { isPackaged: false, onReload: () => reloadHit++, onDevTools: () => devtoolsHit++ },
)
ok('开发版空白处有重新加载', labels(blankDev).includes('重新加载'))
ok('开发版空白处有开发者工具', labels(blankDev).includes('开发者工具'))
ok('重新加载绑了 Ctrl+R', blankDev.find((x) => x.label === '重新加载')?.accelerator === 'Ctrl+R')
blankDev.find((x) => x.label === '重新加载')?.click()
blankDev.find((x) => x.label === '开发者工具')?.click()
ok('重新加载回调触发', reloadHit === 1, `hit=${reloadHit}`)
ok('开发者工具回调触发', devtoolsHit === 1, `hit=${devtoolsHit}`)

// ⑥ 图片 + 开发版：不叠加重新加载（mediaType 分支互斥）
const imgDev = buildContextMenuTemplate(
  { isEditable: false, selectionText: '', mediaType: 'image', srcURL: 'ark://app/x.png' },
  { isPackaged: false },
)
ok('图片不混入重新加载', !labels(imgDev).includes('重新加载'), labels(imgDev).join('/'))

// ⑦ 空白处无 selectionText 的空字符串（含只有空格）：按空白处理
const spaces = buildContextMenuTemplate(
  { isEditable: false, selectionText: '   \n  ', mediaType: 'none' },
  { isPackaged: true },
)
ok('纯空格视同无选中', labels(spaces).join('/') === '全选', labels(spaces).join('/'))

console.log('\n===== 右键菜单模板 =====')
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.extra ? `  (${r.extra})` : ''}`)
const pass = results.filter((r) => r.pass).length
console.log(`通过 ${pass}/${results.length}`)
process.exit(pass === results.length ? 0 : 1)