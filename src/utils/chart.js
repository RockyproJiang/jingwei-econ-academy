/**
 * ECharts option 净化 / 适配
 * ==========================
 * 单一职责：把数据文件里的图表 option 做「非破坏性」增强，统一配色与可读性，
 * 同时严格保留 option 中的函数字段（tooltip/label formatter、itemStyle.color 回调等）。
 *
 * 背景（本次修复的根因之一）：
 *   旧实现用 JSON.parse(JSON.stringify(option)) 深拷贝，函数字段会被静默丢弃，
 *   导致部分图的标签、提示框、条件着色失效甚至整图异常。这里改用「保留函数的
 *   递归深拷贝」，并且只对确实含笛卡尔坐标系的图补 grid / axis，避免给
 *   pie / radar / graph 强塞无意义（且会告警）的 xAxis / yAxis / grid。
 *
 * 本模块为纯 JS、无任何浏览器 API，可被 Vue 组件与 Node 校验脚本共同 import。
 */

/**
 * 保留函数的递归深拷贝。
 * - 函数 / 原始值：typeof !== 'object'，原样返回（函数引用保留）。
 * - 数组：逐项递归。
 * - plain object：逐键递归。
 * - 其它内建对象（Date/RegExp/Map…）：原样返回，避免被拆成空对象。
 */
export function cloneOpt(v) {
  if (v == null || typeof v !== 'object') return v
  if (Array.isArray(v)) return v.map(cloneOpt)
  const proto = Object.getPrototypeOf(v)
  if (proto !== Object.prototype && proto !== null) return v
  const o = {}
  for (const k in v) o[k] = cloneOpt(v[k])
  return o
}

/** 只有值是「普通对象」时才参与浅合并，避免把函数/字符串展开成空对象而丢失 */
function mergeObj(base, extra) {
  const right = extra && typeof extra === 'object' && !Array.isArray(extra) ? extra : {}
  return { ...base, ...right }
}

/** 无笛卡尔坐标系的 series 类型：不应补 grid / xAxis / yAxis */
export const COORDLESS = new Set([
  'pie', 'radar', 'graph', 'gauge', 'funnel', 'sankey',
  'treemap', 'sunburst', 'themeRiver', 'wordCloud',
])

/** 判断该 option 是否真的需要坐标系美化 */
function needsCoord(o) {
  const ss = Array.isArray(o.series) ? o.series : (o.series ? [o.series] : [])
  if (!ss.length) return false
  if (ss.every((s) => s && COORDLESS.has(s.type))) return false
  // 没有任何显式坐标配置时也不强行补，交给 ECharts 默认布局
  return o.xAxis != null || o.yAxis != null || o.grid != null
}

/** 坐标轴美化：字号 / 颜色 / 名称间距 / 网格线；已有配置（含函数）一律保留 */
function fixAxis(ax) {
  if (ax == null) return ax
  const arr = Array.isArray(ax) ? ax : [ax]
  arr.forEach((a) => {
    if (!a || typeof a !== 'object') return
    a.axisLabel = mergeObj({ fontSize: 10.5, color: '#56544c' }, a.axisLabel)
    if (a.name) {
      a.nameTextStyle = mergeObj({ fontSize: 10.5, color: '#8b897e', padding: [0, 0, 0, 0] }, a.nameTextStyle)
      if (a.nameGap == null) a.nameGap = 12
    }
    if (a.type === 'value' && a.splitLine == null) {
      a.splitLine = { lineStyle: { color: '#e0dccf' } }
    }
    if (a.type === 'category' && a.axisTick == null) {
      a.axisTick = { show: false }
    }
  })
  return Array.isArray(ax) ? arr : arr[0]
}

/** 与设计系统一致的默认色板（黛蓝 / 赤陶 / 苔绿 / 金 / 绛紫 / 青） */
export const CHART_PALETTE = ['#3E5C76', '#C4693F', '#6E8B5E', '#B08D3E', '#7B4B6B', '#3aa7b8']

/**
 * 净化并增强一个 ECharts option，返回新对象（绝不改动原始数据）。
 * 保留：色板、tooltip confine、legend scroll、axis 美化。
 * 新增：函数字段零丢失；pie/radar/graph 不再被塞 grid/xAxis/yAxis；
 *       legend 已指定位置（top/bottom/left/right）时不再重复补 top:0。
 */
export function sanitizeChart(option) {
  if (!option || typeof option !== 'object') return option
  const o = cloneOpt(option) // ← 关键：保留函数

  /* 1) 网格 + 坐标轴：仅对确有坐标系的图处理 */
  if (needsCoord(o)) {
    if (o.grid != null || o.xAxis != null || o.yAxis != null) {
      const grids = Array.isArray(o.grid) ? o.grid : [o.grid || {}]
      grids.forEach((g) => {
        g.containLabel = true
        if (g.left == null) g.left = 14
        if (g.right == null) g.right = 18
        if (g.top == null) g.top = 34
        if (g.bottom == null) g.bottom = 10
      })
      o.grid = Array.isArray(o.grid) ? grids : grids[0]
    }
    if (o.xAxis != null) o.xAxis = fixAxis(o.xAxis)
    if (o.yAxis != null) o.yAxis = fixAxis(o.yAxis)
  }

  /* 2) 图例：滚动防溢出（兼容数组写法），不破坏已有位置与 formatter */
  if (o.legend != null) {
    const legends = Array.isArray(o.legend) ? o.legend : [o.legend]
    legends.forEach((lg) => {
      if (!lg || typeof lg !== 'object') return
      if (lg.type == null) lg.type = 'scroll'
      lg.textStyle = mergeObj({ fontSize: 11, color: '#56544c' }, lg.textStyle)
      if (lg.top == null && lg.bottom == null && lg.left == null && lg.right == null) lg.top = 0
    })
    o.legend = Array.isArray(o.legend) ? legends : legends[0]
  }

  /* 3) 统一色板：仅当数据未显式定义时使用，避免覆盖逐图精心配好的颜色 */
  if (o.color == null) o.color = [...CHART_PALETTE]

  /* 4) tooltip：限定在容器内（手机不出界），保留已有 formatter（函数或模板串）与 trigger */
  if (Array.isArray(o.tooltip)) {
    o.tooltip = o.tooltip.map((t) => mergeObj({ confine: true }, t))
  } else {
    o.tooltip = mergeObj({ confine: true }, o.tooltip)
  }

  return o
}
