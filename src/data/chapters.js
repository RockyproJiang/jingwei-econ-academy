/**
 * 章级聚合：把「讲解 / 习题 / 期末」三段内容按章合并成一个阅读单元。
 *
 * 为什么要有这一层
 * ----------------
 * 用户要求每个阅读单元的粒度是**大章节**，而且内部顺序必须是
 *   ① 工具·方法（最干货：方法清单 + 公式）→ ② 讲解 → ③ 习题 → ④ 期末。
 * 数据是按「讲解章 / 习题章 / 冲刺章」三个 bucket 各自成课的，
 * 所以这里按章号把它们重新拼回一个 unit，视图只认 unit。
 *
 * math 科：靠 lesson.title 开头的「第N章」认章，跨 bucket 合并；
 *          认不出章号的课（按题型组织的冲刺课）归入「期末复习」单元。
 * 经管科：章节本身已经是按章分的，一个 chapter = 一个 unit。
 */
import { SUBJECTS, MATH_SUBJECTS } from './index.js'
import { BIG_QUESTIONS } from './big-questions.js'

const CN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 }
const CN_BACK = Object.fromEntries(Object.entries(CN).map(([k, v]) => [v, k]))

/** 从标题里认出章号，返回 { no, name } 或 null */
export function chapterNoOf(title) {
  const m = /^第([一二三四五六七八九十]+)章\s*[·:：]?\s*(.*)$/.exec(title || '')
  if (!m) return null
  const no = CN[m[1]] || null
  if (!no) return null
  return { no, name: (m[2] || '').replace(/^[\s·]+/, '').trim() }
}

/** 「第一章 · 函数与极限」→「函数与极限」，去掉习题课/冲刺/方法清单等后缀 */
function baseName(name) {
  return (name || '')
    .replace(/习题课.*$/, '')
    .replace(/习题评测$/, '')
    .replace(/冲刺$/, '')
    .replace(/方法清单$/, '')
    .replace(/[（(].*?[)）]/g, '')
    .trim()
}

const cnNo = (n) => CN_BACK[n] || String(n)

/**
 * 把一个学科拆成章级单元，按显示顺序编号（no 始终 = 位置，稳定可用于目录/进度）。
 * 返回 [{ key, no, title, type, tools[], explain[], drills[], finals[], lessons[] }]
 */
export function chapterUnits(subject) {
  const isMath = MATH_SUBJECTS.some((s) => s.id === subject.id)
  const hasChapterNo = subject.chapters.some((c) => c.lessons.some((l) => chapterNoOf(l.title)))
  const raw = isMath && hasChapterNo ? mathUnits(subject) : perChapterUnits(subject)
  /* 带了「大题逐题讲解」的章节（目前是中央银行学的第一次小测备考）
   * 是这门课最该先看的东西，整章提到最前面，保持内部顺序不变。 */
  const pinned = raw.filter((u) => u.lessons.some((l) => BIG_QUESTIONS[l.id]))
  const rest = raw.filter((u) => !pinned.includes(u))
  return [...pinned, ...rest].map((u, i) => ({ ...u, no: i + 1 }))
}

/** 一个 chapter = 一个单元（经管全部、线代这类按「第N节」组织、无章号的科目） */
function perChapterUnits(subject) {
  return subject.chapters.map((c) => {
    const isFinal = c.type === 'review' || c.type === 'final'
    const isDrills = c.type === 'drills'
    return {
      key: c.id,
      title: c.title,
      /* 可选分组（如「章节复习」）：目录里同一 group 的单元会归到一个组标题下。
       * mathUnits 不设 group，因此只影响显式声明了 group 的学科。 */
      group: c.group || '',
      /* 配套原始文档（可选）：期末复习单元可放 doc，页面给出下载入口 */
      doc: c.doc || null,
      type: isFinal ? 'final' : isDrills ? 'drills' : 'lecture',
      tools: [],
      explain: isFinal || isDrills ? [] : c.lessons,
      drills: isDrills ? c.lessons : [],
      finals: isFinal ? c.lessons : [],
      lessons: c.lessons,
    }
  })
}

/** 数学：按章号把 讲解/习题/冲刺 三个 bucket 拼回同一章 */
function mathUnits(subject) {
  const byNo = new Map()
  const loose = [] // 认不出章号的课：按题型组织的冲刺课 / 选择题集中讲练

  for (const c of subject.chapters) {
    for (const l of c.lessons) {
      const cn = chapterNoOf(l.title)
      const bucket = c.type === 'drills' ? 'drills' : c.type === 'review' ? 'review' : 'lecture'
      if (!cn) { loose.push({ lesson: l, bucket }); continue }
      if (!byNo.has(cn.no)) byNo.set(cn.no, { no: cn.no, name: cn.name, lecture: [], drills: [], review: [] })
      const u = byNo.get(cn.no)
      if (!u.name) u.name = cn.name
      u[bucket].push(l)
    }
  }

  const units = []
  for (const no of [...byNo.keys()].sort((a, b) => a - b)) {
    const u = byNo.get(no)
    const name = baseName(u.name)
    units.push({
      key: `${subject.id}-ch${no}`,
      title: `第${cnNo(no)}章${name ? ' · ' + name : ''}`,
      type: 'lecture',
      tools: u.lecture,
      explain: u.lecture,
      drills: u.drills,
      finals: u.review,
      lessons: [...u.lecture, ...u.drills, ...u.review],
    })
  }

  // 按题型组织的课（如「选择题 · 集中讲练」）+ 跨章汇总课都进「期末复习」
  const looseFinal = loose.filter((x) => x.bucket === 'review').map((x) => x.lesson)
  const looseOther = loose.filter((x) => x.bucket !== 'review').map((x) => x.lesson)

  if (looseOther.length) {
    units.push({
      key: `${subject.id}-misc`,
      title: '选择题 · 集中讲练',
      type: 'drills',
      tools: [], explain: [], drills: looseOther,
      finals: [], lessons: looseOther,
    })
  }
  if (looseFinal.length) {
    units.push({
      key: `${subject.id}-final`,
      title: '期末复习',
      type: 'final',
      tools: [], explain: [], drills: [],
      finals: looseFinal, lessons: looseFinal,
    })
  }
  return units
}

/** 全站单元索引：unitKey -> { subjectId, unit } */
export const UNIT_OWNER = (() => {
  const map = {}
  for (const s of SUBJECTS) for (const u of chapterUnits(s)) map[u.key] = { subjectId: s.id, unit: u }
  return map
})()

export function unitsOf(subject) {
  return subject ? chapterUnits(subject) : []
}

/** 单元里全部课（视图遍历用），保持 工具→讲解→习题→期末 顺序且去重 */
export function unitLessons(u) {
  const seen = new Set()
  const out = []
  for (const l of [...u.tools, ...u.explain, ...u.drills, ...u.finals]) {
    if (seen.has(l.id)) continue
    seen.add(l.id)
    out.push(l)
  }
  return out
}
