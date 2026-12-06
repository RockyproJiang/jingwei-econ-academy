/**
 * 图表校验脚本（Node，独立于浏览器）
 * ===================================================================
 * 目的：确认全站所有知识点里的 ECharts 图 option 都能被正确渲染。
 *
 * 校验四件事：
 *  1) 结构静态检查：每个 chart.option 有非空 series，每个 series 有 type 与 data，
 *     option 内不存在值为 undefined 的字段。
 *  2) 函数保留检查（针对本次第二大致命根因）：用与前端同一份
 *     src/utils/chart.js 的 sanitizeChart() 处理 option，实证所有函数字段
 *     （formatter / itemStyle.color 等箭头函数）在处理后仍是 function，
 *     没有被 JSON 深拷贝静默丢弃。
 *  3) 坐标判断检查：pie / radar / graph 等无坐标图经 sanitize 后不应被
 *     强塞 grid / xAxis / yAxis（避免 ECharts 告警）。
 *  4) 真实渲染检查：echarts 5.6 SSR（renderer:'svg', ssr:true）对每个
 *     sanitize 后的 option 执行 setOption + renderToSVGString，确认能产出
 *     非空 SVG，即「图表确实能画出来」。
 *
 * 运行：node scripts/validate-charts.mjs
 * 退出码：0 = 全部通过；1 = 存在失败项。
 */
import * as echartsNS from 'echarts'
import { SUBJECTS, allLessons } from '../src/data/index.js'
import { sanitizeChart, cloneOpt, COORDLESS } from '../src/utils/chart.js'

const echarts = echartsNS.init ? echartsNS : echartsNS.default
const canSSR = typeof echarts.init === 'function'

/* ---------- 工具：递归遍历 ---------- */
function isPlainObject(v) {
  if (v === null || typeof v !== 'object') return false
  const p = Object.getPrototypeOf(v)
  return p === Object.prototype || p === null
}

/** 收集所有函数字段的点路径，例如 series[0].label.formatter */
function collectFnPaths(v, prefix, out) {
  if (typeof v === 'function') { out.push(prefix); return }
  if (v == null || typeof v !== 'object') return
  if (Array.isArray(v)) {
    v.forEach((item, i) => collectFnPaths(item, `${prefix}[${i}]`, out))
    return
  }
  if (!isPlainObject(v)) return
  for (const k in v) collectFnPaths(v[k], prefix ? `${prefix}.${k}` : k, out)
}

/** 按点路径取值 */
function getByPath(root, path) {
  let cur = root
  const re = /([^.[\]]+)|\[(\d+)\]/g
  let m
  while ((m = re.exec(path))) {
    if (cur == null) return undefined
    cur = cur[m[1] !== undefined ? m[1] : m[2]]
  }
  return cur
}

/** 收集所有值为 undefined 的字段路径 */
function collectUndefined(v, prefix, out) {
  if (v === undefined) { out.push(prefix); return }
  if (v == null || typeof v !== 'object') return
  if (Array.isArray(v)) { v.forEach((x, i) => collectUndefined(x, `${prefix}[${i}]`, out)); return }
  if (!isPlainObject(v)) return
  for (const k in v) collectUndefined(v[k], prefix ? `${prefix}.${k}` : k, out)
}

/** 判断 series 是否全为「无坐标轴」类型 */
function seriesList(option) {
  if (!option || option.series == null) return []
  return Array.isArray(option.series) ? option.series : [option.series]
}
function allCoordless(option) {
  const ss = seriesList(option)
  return ss.length > 0 && ss.every((s) => s && COORDLESS.has(s.type))
}

/* ---------- 收集所有图表 ---------- */
const charts = []
for (const subj of SUBJECTS) {
  let idx = 0
  for (const lesson of allLessons(subj)) {
    if (!lesson.chart) continue
    idx++
    charts.push({
      subject: subj.short,
      lesson: lesson.title,
      lessonId: lesson.id,
      noInSubject: idx,
      title: lesson.chart.title || '(无标题)',
      option: lesson.chart.option,
    })
  }
}

console.log('='.repeat(72))
console.log('经纬学堂 · 图表校验')
console.log(`echarts SSR: ${canSSR ? '可用（将真实渲染）' : '不可用（仅静态检查）'}`)
console.log(`共发现图表：${charts.length} 个`)
for (const s of SUBJECTS) {
  const n = charts.filter((c) => c.subject === s.short).length
  process.stdout.write(`  ${s.short} ${n}   `)
}
console.log('\n' + '='.repeat(72))

let failures = 0
let fnChartCount = 0
let fnFieldTotal = 0
let fnFieldKept = 0
const errors = []

for (let i = 0; i < charts.length; i++) {
  const c = charts[i]
  const tag = `[${String(i + 1).padStart(2, '0')}/${charts.length}] ${c.subject} · ${c.title}`
  const problems = []

  /* ---- 1) 结构静态检查 ---- */
  if (!c.option || typeof c.option !== 'object') {
    problems.push('option 缺失或非对象')
  } else {
    const ss = seriesList(c.option)
    if (ss.length === 0) {
      problems.push('series 不存在或为空')
    } else {
      ss.forEach((s, j) => {
        if (!s || typeof s !== 'object') { problems.push(`series[${j}] 非对象`); return }
        if (!s.type) problems.push(`series[${j}] 缺 type`)
        if (!Array.isArray(s.data)) problems.push(`series[${j}] 缺 data（或 data 非数组）`)
      })
    }
    const undef = []
    collectUndefined(c.option, '', undef)
    if (undef.length) problems.push(`存在 undefined 字段: ${undef.slice(0, 4).join(', ')}${undef.length > 4 ? '…' : ''}`)
  }

  /* ---- 2) 函数保留检查（用同一份 sanitizeChart） ---- */
  const before = []
  collectFnPaths(c.option, '', before)
  let sanitized = null
  try {
    sanitized = sanitizeChart(c.option)
  } catch (e) {
    problems.push(`sanitizeChart 抛异常: ${e.message}`)
  }
  if (sanitized) {
    if (before.length) fnChartCount++
    fnFieldTotal += before.length
    const lost = []
    for (const p of before) {
      const v = getByPath(sanitized, p)
      if (typeof v === 'function') fnFieldKept++
      else lost.push(p)
    }
    if (lost.length) problems.push(`函数字段丢失: ${lost.join(', ')}`)
    /* 色板 / tooltip confine 仍应生效 */
    if (!Array.isArray(sanitized.color)) problems.push('统一色板未写入')
    if (!sanitized.tooltip || sanitized.tooltip.confine !== true) problems.push('tooltip.confine 未生效')
  }

  /* ---- 3) 无坐标图不应被塞 grid/xAxis/yAxis ---- */
  if (allCoordless(c.option) && sanitized) {
    const injected = []
    if (sanitized.grid != null) injected.push('grid')
    if (sanitized.xAxis != null) injected.push('xAxis')
    if (sanitized.yAxis != null) injected.push('yAxis')
    if (injected.length) problems.push(`无坐标图被注入 ${injected.join('/')}`)
  }

  /* ---- 4) 真实渲染（echarts SSR） ---- */
  let ssrOk = 'skip'
  if (canSSR && sanitized) {
    let inst = null
    try {
      inst = echarts.init(null, null, {
        renderer: 'svg', ssr: true, width: 720, height: 360,
      })
      inst.setOption(cloneOpt(sanitized), true)
      const svg = inst.renderToSVGString()
      if (typeof svg !== 'string' || !svg.includes('<svg') || svg.length < 200) {
        ssrOk = 'empty'
        problems.push('SSR 输出为空 / 不是合法 SVG')
      } else {
        ssrOk = 'ok'
      }
    } catch (e) {
      ssrOk = 'throw'
      problems.push(`SSR setOption 抛异常: ${e.message}`)
    } finally {
      try { inst && inst.dispose() } catch { /* ignore */ }
    }
  }

  const fnNote = before.length ? `函数 ${before.length}` : '函数 0'
  const coordNote = allCoordless(c.option) ? '无坐标' : '有坐标'
  const flag = problems.length === 0 ? '✓ OK  ' : '✗ FAIL'
  console.log(`${flag} ${tag} | ${fnNote} | ${coordNote} | SSR:${ssrOk}`)
  if (problems.length) {
    failures++
    problems.forEach((p) => console.log(`        ↳ ${p}`))
    errors.push({ tag, problems })
  }
}

console.log('='.repeat(72))
console.log(`图表总数            : ${charts.length}`)
console.log(`含函数的图表        : ${fnChartCount}`)
console.log(`函数字段 保留/总数  : ${fnFieldKept} / ${fnFieldTotal}`)
console.log(`SSR 真实渲染        : ${canSSR ? '已执行' : '未执行（echarts SSR 不可用）'}`)
console.log(`失败图表            : ${failures}`)
console.log('='.repeat(72))

if (failures || charts.length !== 45) {
  if (charts.length !== 45) console.log(`⚠ 图表数量不是预期的 45，而是 ${charts.length}，请复核数据。`)
  console.log('结论：校验未通过。')
  process.exit(1)
} else {
  console.log('结论：全部 45 个图表结构合法、函数字段完整保留、SSR 均能渲染。✓')
  process.exit(0)
}
