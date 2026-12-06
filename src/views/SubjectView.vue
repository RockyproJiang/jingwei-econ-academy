<script setup>
/**
 * 学科阅读页（章级单元版）
 * ========================
 * 阅读粒度是**整章**，一章之内严格按「先干货、后讲解、再习题、末备考」排列：
 *   ① 工具与考点：本章方法/考点清单 + 公式卡（能直接得分的放最前）
 *   ② 讲解：需要时自己展开看，位置在干货之后
 *   ③ 习题：照上面的方法做，每步可点击跳回对应方法/公式
 *   ④ 本章名词 + 备考问答：自测用
 *   ⑤ 期末复习：最贴近考试的部分
 *
 * 章单元由 src/data/chapters.js 聚合（数学把讲解/习题/冲刺三个 bucket 按章号拼回一章）。
 */
import { ref, computed, watch, onMounted, onBeforeUnmount, shallowRef, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSubject, LESSON_OWNER, MATH_SUBJECTS } from '../data/index.js'
import { chapterUnits, unitLessons } from '../data/chapters.js'
import { pairFor } from '../data/method-pairs.js'
import { linkExamples } from '../data/example-links.js'
import { BIG_QUESTIONS } from '../data/big-questions.js'
import { CHAPTER_QA } from '../data/chapter-qa.js'
import { progress } from '../utils/progress.js'
import { renderRich, renderTex } from '../utils/markdown.js'
import * as echarts from 'echarts'
import { sanitizeChart } from '../utils/chart.js'
import { rankKps, findSimilar, inferChapterNo } from '../utils/pq-match.js'
import QuizBlock from '../components/QuizBlock.vue'
import SectionHead from '../components/SectionHead.vue'
import ExampleCard from '../components/ExampleCard.vue'
import PracticeHub from '../components/PracticeHub.vue'

const route = useRoute()
const router = useRouter()

const subject = computed(() => getSubject(route.params.id) || getSubject('macro'))
const isMath = computed(() => MATH_SUBJECTS.some((s) => s.id === subject.value.id))
const units = computed(() => chapterUnits(subject.value))

const activeKey = ref(route.query.c || progress.getLast(subject.value.id) || units.value[0]?.key)
const drawerOpen = ref(false)

watch(() => route.params.id, () => {
  activeKey.value = progress.getLast(subject.value.id) || units.value[0]?.key
})

const uIdx = computed(() => {
  const i = units.value.findIndex((u) => u.key === activeKey.value)
  return i < 0 ? 0 : i
})
const unit = computed(() => units.value[uIdx.value] || units.value[0])

/* 目录按 unit.group 分组（如「章节复习」）：同组单元共用一个组标题，顺序保持不变。
 * 组与组之间再按 GROUP_ORDER 排序——期末复习排在章节复习上方。 */
const GROUP_ORDER = ['期末复习', '章节复习']
const tocGroups = computed(() => {
  const out = []
  for (const u of units.value) {
    const g = u.group || ''
    let last = out[out.length - 1]
    if (!last || last.name !== g) { last = { name: g, items: [] }; out.push(last) }
    last.items.push(u)
  }
  const rank = (name) => {
    const i = GROUP_ORDER.indexOf(name)
    return i === -1 ? GROUP_ORDER.length : i
  }
  out.sort((a, b) => rank(a.name) - rank(b.name))
  return out
})
const unitNo = computed(() => {
  const m = new Map()
  units.value.forEach((u, i) => m.set(u.key, i + 1))
  return m
})

/* ---------- 目录分组折叠 ----------
 * 组默认收起；首次访问（localStorage 无记录）时「期末复习」默认展开，
 * 用户手动点过组标题后，就完全按他的选择记住（按学科存 localStorage）。 */
const TOC_STORE = 'econ_toc_open_v1:'
function readTocStore(sid) {
  const raw = localStorage.getItem(TOC_STORE + sid)
  let set = new Set()
  if (raw !== null) { try { set = new Set(JSON.parse(raw)) } catch { /* 坏数据当空 */ } }
  return { set, touched: raw !== null }
}
const DEFAULT_GROUP = '期末复习'
const hasDefaultGroup = computed(() => tocGroups.value.some((g) => g.name === DEFAULT_GROUP))
const tocInit = readTocStore(subject.value.id)
if (!tocInit.touched && hasDefaultGroup.value) tocInit.set.add(DEFAULT_GROUP)
const openGroups = ref(tocInit.set)
const tocTouched = ref(tocInit.touched)
watch(() => subject.value.id, (sid) => {
  const r = readTocStore(sid)
  if (!r.touched && units.value.some((u) => u.group === DEFAULT_GROUP)) r.set.add(DEFAULT_GROUP)
  openGroups.value = r.set
  tocTouched.value = r.touched
})

function toggleGroup(name) {
  const s = new Set(openGroups.value)
  if (s.has(name)) s.delete(name)
  else s.add(name)
  openGroups.value = s
  tocTouched.value = true
  try { localStorage.setItem(TOC_STORE + subject.value.id, JSON.stringify([...s])) } catch { /* 隐私模式下忽略 */ }
}
/* 用户选择优先；首次访问时保证「期末复习」为展开状态 */
const shownGroups = computed(() => {
  const s = new Set(openGroups.value)
  if (!tocTouched.value && hasDefaultGroup.value) s.add(DEFAULT_GROUP)
  return s
})

function goto(key) {
  activeKey.value = key
  drawerOpen.value = false
  progress.setLast(subject.value.id, key)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
function prev() { if (uIdx.value > 0) goto(units.value[uIdx.value - 1].key) }
function next() { if (uIdx.value < units.value.length - 1) goto(units.value[uIdx.value + 1].key) }
const prevTitle = computed(() => uIdx.value > 0 ? units.value[uIdx.value - 1].title : '已经是第一章')
const nextTitle = computed(() => uIdx.value < units.value.length - 1 ? units.value[uIdx.value + 1].title : '已经是最后一章')
const unitPct = computed(() => units.value.length ? Math.round(((uIdx.value + 1) / units.value.length) * 100) : 0)

/* 阅读进度：切章即记 */
const readTick = ref(0)
watch(unit, (u) => {
  if (u) { progress.markRead(u.key); readTick.value++ }
}, { immediate: true })
const readSet = computed(() => {
  readTick.value
  return new Set(units.value.filter((u) => progress.isRead(u.key)).map((u) => u.key))
})
const readCount = computed(() => readSet.value.size)
const progressPct = computed(() => units.value.length ? Math.round((readCount.value / units.value.length) * 100) : 0)

/* ------------------------------------------------------------------
 * 章内容展平：考点 / 公式 / 名词 / 备考问答 跨课合并
 * ------------------------------------------------------------------ */
const normSteps = (steps) => (steps || []).map((s) => (typeof s === 'string' ? { t: s } : s))
const exsOf = (l) => l.examples || (l.example ? [l.example] : [])

/** 「干货」来源：只取讲解型内容。期末/习题单元不重复列出考点（它们在自己的区块里讲） */
const coreLessons = computed(() => {
  const u = unit.value
  if (!u || u.type === 'final' || u.type === 'drills') return []
  if (u.tools.length) return u.tools
  return u.explain.length ? u.explain : u.lessons
})
/** 本章全部课（名词/问答汇总用） */
const allLessonsOfUnit = computed(() => unit.value?.lessons || [])
/** 习题来源：数学取习题课，经管取讲解课的例题（已内联，这里只放补充） */
const drillLessons = computed(() => unit.value?.drills || [])
const finalLessons = computed(() => unit.value?.finals || [])

/* ------------------------------------------------------------------
 * 刷题助手数据源：lesson.practice = { choice, terms, analysis, calculation, essay }
 * 单章单元只取本章的题；期末复习（final 单元）汇总全学科，供「全部刷题」使用。
 * ------------------------------------------------------------------ */
const practiceSetsOfSubject = computed(() => {
  const out = []
  for (const u of units.value) {
    for (const l of u.lessons) {
      if (l.practice) out.push({ unitKey: u.key, unitTitle: u.title, lessonId: l.id, setTitle: l.title, practice: l.practice })
    }
  }
  return out
})
const unitPracticeSets = computed(() => {
  const u = unit.value
  if (!u) return []
  return u.lessons
    .filter((l) => l.practice)
    .map((l) => ({ unitKey: u.key, unitTitle: u.title, lessonId: l.id, setTitle: l.title, practice: l.practice }))
})
const practiceSetsForUnit = computed(() =>
  unit.value?.type === 'final' ? practiceSetsOfSubject.value : unitPracticeSets.value,
)
/* 期末复习里刷题助手是主内容：它下面的考点/名词/例题等补充区块统一降一档（sec-sub） */
const subSecCls = computed(() => (practiceSetsForUnit.value.length ? 'sec-sub' : ''))

/* 配套原始讲义下载：放到页面最末一区；单章单元只放本章 doc，
   期末复习（final）汇总全学科所有 doc（与原来语义一致，仅位置下移） */
const subjectDocs = computed(() => {
  if (unit.value?.type === 'final') {
    const seen = new Set()
    const out = []
    for (const u of units.value) {
      const d = u.doc
      if (d && !seen.has(d.href)) { seen.add(d.href); out.push({ ...d, unitTitle: u.title }) }
    }
    return out
  }
  const d = unit.value?.doc
  return d ? [{ ...d, unitTitle: unit.value.title }] : []
})

const stripStars = (k) => String(k).replace(/^★+\s*/, '')
const starsOf = (k) => (String(k).match(/^★+/)?.[0].length) || 0

/* 考点（跨课合并，保持章内顺序） */
const kpAll = computed(() => {
  const out = []
  for (const l of coreLessons.value) {
    ;(l.keyPoints || []).forEach((k, i) => {
      out.push({ k, text: stripStars(k), stars: starsOf(k), i: out.length, lessonId: l.id, local: i })
    })
  }
  return out
})

/* 公式（跨课合并）
 * 有大题卡的章节（央行小测）核心课为空，公式都挂在大题课下，
 * 这里把大题课的公式一并取出来，否则公式区会整块消失。 */
const fmAll = computed(() => {
  const out = []
  const src = bigCards.value.length
    ? [...coreLessons.value, ...finalLessons.value]
    : coreLessons.value
  const seen = new Set()
  for (const l of src) {
    for (const f of l.formulas || []) {
      const key = f.name + '|' + f.tex
      if (seen.has(key)) continue
      seen.add(key)
      out.push({ ...f, lessonId: l.id, no: out.length + 1 })
    }
  }
  return out
})

/* 名词（本章全部课，去重） */
const termAll = computed(() => {
  const seen = new Set()
  const out = []
  for (const l of allLessonsOfUnit.value) {
    for (const t of l.terms || []) {
      if (seen.has(t.term)) continue
      seen.add(t.term)
      out.push({ ...t, lessonId: l.id, no: out.length + 1 })
    }
  }
  return out
})

/* 备考问答（本章全部课）
 * 已被大题卡接管的那几条不再重复出现在这里（否则同一道大题要读两遍） */
const bigConsumed = computed(() => {
  const set = new Set()
  for (const l of finalLessons.value) {
    for (const b of BIG_QUESTIONS[l.id] || []) set.add(l.id + '#' + b.qaIndex)
  }
  return set
})
const qaAll = computed(() => {
  const out = []
  for (const l of allLessonsOfUnit.value) {
    ;(l.qa || []).forEach((q, qi) => {
      if (bigConsumed.value.has(l.id + '#' + qi)) return
      out.push({ ...q, lessonId: l.id })
    })
  }
  /* 章内没有自备问答的，补上由本章考点/名词提炼的 2–4 张卡 */
  for (const q of CHAPTER_QA[unit.value?.key] || []) out.push({ ...q })
  return out
})

/* 例题：按语义贴到最相关考点下（例题紧邻知识点，看完就能用）
 * 数学的讲解课有手工配对表（method-pairs），优先用它；其余走 bigram 语义匹配。 */
const links = computed(() => {
  const map = {}
  const used = new Set()
  for (const l of coreLessons.value) {
    const base = kpAll.value.findIndex((x) => x.lessonId === l.id)
    const exs = exsOf(l)
    const hasPairs = isMath.value && (l.keyPoints || []).some((_, ki) => pairFor(l.id, ki).length)
    if (hasPairs) {
      ;(l.keyPoints || []).forEach((_, ki) => {
        for (const n of pairFor(l.id, ki)) {
          const ex = exs[n]
          if (!ex) continue
          used.add(ex)
          const target = base >= 0 ? base + ki : ki
          ;(map[target] = map[target] || []).push(ex)
        }
      })
      continue
    }
    const r = linkExamples(l)
    for (const [ki, arr] of Object.entries(r.map)) {
      const target = base >= 0 ? base + Number(ki) : Number(ki)
      for (const n of arr) {
        const ex = exs[n]
        if (!ex) continue
        used.add(ex)
        ;(map[target] = map[target] || []).push(ex)
      }
    }
  }
  /* 没被任何考点认领的例题进「补充」 */
  const leftover = []
  for (const l of coreLessons.value) for (const ex of exsOf(l)) if (!used.has(ex)) leftover.push(ex)
  return { map, leftover }
})
const kpWithEx = computed(() => kpAll.value.map((x) => ({ ...x, ex: links.value.map[x.i] || [] })))
const kpInline = computed(() => (isMath.value ? kpWithEx.value : kpWithEx.value.filter((x) => x.stars >= 3 || x.ex.length)))
const kpRest = computed(() => {
  const shown = new Set(kpInline.value.map((x) => x.i))
  return kpWithEx.value.filter((x) => !shown.has(x.i))
})
const kpMinorOpen = ref(false)

/* 考点手风琴：默认只露「精华一行」，点开才显示相关公式 / 关联例题入口，
   避免考点区被例题撑长——先扫考点，需要时再展开看细节。 */
const kpOpen = ref({})
function toggleKp(i) { kpOpen.value = { ...kpOpen.value, [i]: !kpOpen.value[i] } }
function openKp(i) { if (!kpOpen.value[i]) kpOpen.value = { ...kpOpen.value, [i]: true } }

/* 考点内联例题：不再滚动跳转，点「展开例题 Kxx」就在原处展开一张与下方完全一致的题卡 */
const kpExOpen = ref({})
const kpeKey = (i, xi) => `${i}:${xi}`
function toggleKpEx(i, xi) { kpExOpen.value = { ...kpExOpen.value, [kpeKey(i, xi)]: !kpExOpen.value[kpeKey(i, xi)] } }

/* 独立例题区：把挂在考点下的例子集中到一块，题目顶部给出「所属考点」回跳 chip */
const exampleItems = computed(() => {
  const out = []
  for (const x of kpWithEx.value) {
    for (const ex of (x.ex || [])) out.push({ ex, kp: x })
  }
  return out
})
/* ex 对象引用 → 在 exampleItems 里的下标（K 编号），考点入口按钮直接查 */
const exampleIndexMap = computed(() => {
  const m = new Map()
  exampleItems.value.forEach((it, i) => m.set(it.ex, i))
  return m
})
/* 名词解释手风琴：默认一行收起，可单条展开，也可一键全部展开/收起 */
const termOpen = ref({})
function toggleTerm(i) { termOpen.value = { ...termOpen.value, [i]: !termOpen.value[i] } }
const termAllOpen = computed(() => termAll.value.length > 0 && termAll.value.every((_, i) => termOpen.value[i]))
function expandAllTerms() {
  const next = {}
  termAll.value.forEach((_, i) => { next[i] = !termAllOpen.value })
  termOpen.value = next
}

/* 公式速查：整块默认收起（公式已按考点聚合显示），需要集中代入时再展开 */
const fmOpen = ref(false)

/* 公式并入考点：每条公式按名称/注释与各考点做语义匹配，
   挂到最贴近的那一条下面，展开考点时一并显示——「公式卡跟考点一起放」。 */
const fmByKp = computed(() => {
  const map = {}
  for (const f of fmAll.value) {
    const t = pickKp(f.lessonId, f.name + ' ' + (f.note || ''))
    if (!t) continue
    ;(map[t.i] = map[t.i] || []).push(f)
  }
  return map
})
/* 所在课没有考点可归的公式，单独放一小块，不至于丢 */
const fmLeftover = computed(() => {
  const used = new Set(Object.values(fmByKp.value).flat().map((f) => f.no))
  return fmAll.value.filter((f) => !used.has(f.no))
})

/* 从例题跳回所属考点：先展开考点再滚动定位 */
function gotoKp(i) {
  openKp(i)
  nextTick(() => {
    const el = document.querySelector(`[data-anchor="kp${i + 1}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.remove('anchor-flash'); void el.offsetWidth; el.classList.add('anchor-flash')
      setTimeout(() => el.classList.remove('anchor-flash'), 2000)
    }
  })
}

/* 分层统计：让「哪些必背、哪些有例题」在区块顶部就有数，不用往下翻 */
const kpCounts = computed(() => {
  let must = 0, key = 0, withEx = 0
  for (const x of kpWithEx.value) {
    if (x.stars >= 3) must++
    else if (x.stars >= 2) key++
    if (x.ex.length) withEx++
  }
  return { must, key, withEx, total: kpWithEx.value.length }
})
/* 例题总数（考点例题 + 练习），用于速览条 */
const exTotal = computed(() => kpCounts.value.withEx + drillItems.value.length)

function kpTag(item) {
  if (item.ex && item.ex.length && item.stars < 3) return '有例题'
  if (item.stars >= 3) return '必背'
  return item.stars >= 2 ? '重点' : '了解'
}

/* 考点条在例题卡顶部只做短引用，去掉 {strong} 之类标记后截断 */
function kpShort(text) {
  return String(text || '').replace(/\{[^}]*\}/g, '').slice(0, 18)
}

/* 视觉层级只分三档，且与上面的标签一一对应：
   lv3 = 必背（★3）· lv2 = 重点 / 带例题 · lv1 = 了解。
   经管学科只内联「★3 或带例题」的考点，若直接按 stars 映射，
   带例题的低星考点会掉进 .kp-lv1/.kp-lv0 的 0.78 透明度里 —— 越是配了例题
   越该看得清，所以这里把「有例题」抬到 lv2。 */
function kpLevel(item) {
  if (item.stars >= 3) return 'lv3'
  if (item.stars >= 2 || (item.ex && item.ex.length)) return 'lv2'
  return 'lv1'
}

/* 习题：数学取习题课的例题；经管取讲课后未被内联的补充例题 */
const drillItems = computed(() => {
  if (drillLessons.value.length) {
    return drillLessons.value.flatMap((l) => exsOf(l).map((ex) => ({ ...ex, fromId: l.id, fromTitle: l.title })))
  }
  return links.value.leftover.map((ex) => ({ ...ex, fromId: '', fromTitle: '' }))
})
const leftoverEx = computed(() => (drillLessons.value.length ? [] : links.value.leftover))

/* 数学讲解章的「方法 ↔ 例题」一对一 */
const methodLessons = computed(() => {
  if (!isMath.value) return []
  return coreLessons.value.map((l) => ({
    lesson: l,
    blocks: (l.keyPoints || []).map((k, i) => ({
      text: stripStars(k),
      no: i + 1,
      ex: pairFor(l.id, i).map((n) => exsOf(l)[n]).filter(Boolean),
    })),
  }))
})

/* 讲解区块：按课分组，每课再按 ## 切块 */
const explainGroups = computed(() => coreLessons.value
  .filter((l) => l.explanation)
  .map((l) => ({
    id: l.id,
    title: l.title,
    blocks: splitExplain(l.explanation),
  })))

function splitExplain(md) {
  const parts = String(md).split(/^##\s+/m)
  const out = []
  const lead = parts.shift()
  if (lead && lead.trim()) out.push({ title: '', html: renderRich(lead.trim()), isLead: true })
  for (const p of parts) {
    const nl = p.indexOf('\n')
    const title = (nl < 0 ? p : p.slice(0, nl)).trim()
    const body = nl < 0 ? '' : p.slice(nl + 1).trim()
    out.push({ title, html: renderRich(body), isLead: false })
  }
  return out
}

/* 期末课：自带考点/公式/例题，紧凑渲染 */
const finalCards = computed(() => finalLessons.value.map((l) => ({
  id: l.id,
  title: l.title,
  summary: l.summary,
  kp: (l.keyPoints || []).map((k, i) => ({ text: stripStars(k), no: i + 1, stars: starsOf(k) })),
  fm: l.formulas || [],
  ex: exsOf(l),
  qa: l.qa || [],
})))

/* ------------------------------------------------------------------
 * 期末冲刺 · 逐题卡数据
 * 每道题一张卡：展开后给出「本题考点」（跳到对应章节的考点条目）、
 * 详细解题步骤、答案，以及同章挑出来的一道相似例题（嵌套卡片）。
 * 考点与相似题都靠 pq-match.js 的语义打分自动配对，不手工维护映射。
 * ------------------------------------------------------------------ */
const kpPoolByUnit = computed(() => {
  const m = new Map()
  for (const u of units.value) {
    const arr = []
    const seen = new Set()
    for (const l of [...u.tools, ...u.explain]) {
      if (seen.has(l.id)) continue
      seen.add(l.id)
      ;(l.keyPoints || []).forEach((k, i) => arr.push({
        unitKey: u.key, unitTitle: u.title, lessonId: l.id,
        local: i, text: stripStars(k), stars: starsOf(k),
      }))
    }
    m.set(u.key, arr)
  }
  return m
})
/* 正课/习题课例题池：相似例题只从这些课里挑（期末课自身除外） */
const exPoolByUnit = computed(() => {
  const m = new Map()
  for (const u of units.value) {
    const arr = []
    for (const l of unitLessons(u)) {
      if (u.finals.includes(l)) continue
      for (const ex of exsOf(l)) arr.push({ lessonId: l.id, lessonTitle: l.title, unitKey: u.key, unitTitle: u.title, ex })
    }
    m.set(u.key, arr)
  }
  return m
})
const allExPool = computed(() => {
  const out = []
  for (const arr of exPoolByUnit.value.values()) out.push(...arr)
  return out
})

const pqItems = computed(() => {
  const out = []
  let n = 0
  for (const fc of finalCards.value) {
    for (const ex of fc.ex) {
      n++
      /* ① 本题考点：先推断所属章，在该章考点池里选；池空则全学科兜底 */
      const no = inferChapterNo(subject.value.id, fc.title, ex.question)
      const uk = `${subject.value.id}-ch${no}`
      let pool = kpPoolByUnit.value.get(uk) || []
      if (!pool.length) pool = [...kpPoolByUnit.value.values()].flat().filter((k) => k.lessonId !== fc.id)
      const kps = rankKps(pool, ex, 2).map((k) => ({
        unitKey: k.unitKey, unitTitle: k.unitTitle, local: k.local, text: k.text,
      }))
      /* ② 相似例题：同章正课/习题优先；步骤标了来源课的加权 */
      const refs = new Set((ex.steps || []).map((s) => s && s.ref).filter(Boolean))
      let cands = exPoolByUnit.value.get(uk) || []
      if (!cands.length) cands = allExPool.value.filter((c) => c.lessonId !== fc.id)
      const sim = findSimilar(cands, ex, { excludeLessonId: fc.id, boostLessonIds: [...refs] })
      out.push({
        key: `${fc.id}:${n}`,
        lessonId: fc.id,
        lessonTitle: fc.title,
        no: n,
        ex,
        kps,
        similar: sim ? { ex: sim.ex, lessonId: sim.lessonId, lessonTitle: sim.lessonTitle, unitTitle: sim.unitTitle } : null,
      })
    }
  }
  return out
})
const pqOpen = ref({})
function togglePq(key) { pqOpen.value = { ...pqOpen.value, [key]: !pqOpen.value[key] } }
const pqAllOpen = computed(() => pqItems.value.length > 0 && pqItems.value.every((it) => pqOpen.value[it.key]))
function expandAllPq() {
  const next = {}
  const target = !pqAllOpen.value
  for (const it of pqItems.value) next[it.key] = target
  pqOpen.value = next
}
/* 跳回「对应章节」的考点并展开那一条 */
function gotoPqKp(unitKey, local) {
  router.push({ path: `/subject/${subject.value.id}`, query: { c: unitKey, a: 'kp' + (local + 1) } })
}
/* 期末题步骤上的来源课跳转（与考点内联例题同一套 refLink） */
function stepRef(s) {
  return s && s.ref ? refLink(s.ref, s.t + ' ' + (s.d || '')) : null
}
/* 冲刺卡下方「考点与公式清单」：默认收起，避免把题卡挤到次要位置 */
const finalMoreOpen = ref({})
function toggleFinalMore(id) { finalMoreOpen.value = { ...finalMoreOpen.value, [id]: !finalMoreOpen.value[id] } }
const finalMinorOpen = ref({})
function toggleFinalMinor(id) { finalMinorOpen.value = { ...finalMinorOpen.value, [id]: !finalMinorOpen.value[id] } }
const kpMajor = (fc) => fc.kp.filter((k) => k.stars > 0)
const kpMinor = (fc) => fc.kp.filter((k) => k.stars === 0)
/* 按所属冲刺课分组，模板直接遍历，避免在 render 里 filter */
const pqByLesson = computed(() => {
  const m = new Map()
  for (const it of pqItems.value) {
    if (!m.has(it.lessonId)) m.set(it.lessonId, [])
    m.get(it.lessonId).push(it)
  }
  return m
})

/* 大题卡：单独注册的大题（目前是中央银行学的五道大题）
 * 与普通备考问答的差别在于它有「考什么 / 专有名词 / 采分点 / 答题句式 / 范文」五层，
 * 范文仍从该课 qa 里按 qaIndex 取，避免同一份答案维护两遍。 */
const bigCards = computed(() => {
  const out = []
  for (const l of finalLessons.value) {
    const list = BIG_QUESTIONS[l.id]
    if (!list) continue
    for (const b of list) {
      out.push({ ...b, lessonId: l.id, answer: (l.qa || [])[b.qaIndex]?.a || '' })
    }
  }
  return out
})
const bigOpen = ref({})
const toggleBig = (i) => { bigOpen.value = { ...bigOpen.value, [i]: !bigOpen.value[i] } }

/* ------------------------------------------------------------------
 * 区块编号：只给真正有内容的区块编号
 * ------------------------------------------------------------------ */
const sectionNums = computed(() => {
  const m = {}
  let n = 0
  const add = (key, present) => { if (present) m[key] = String(++n).padStart(2, '0') }
  /* 编号必须跟文档顺序一致：大题卡已提到章节最前，所以先编号 */
  add('big', bigCards.value.length > 0)
  add('practice', practiceSetsForUnit.value.length > 0)
  add('tool', kpAll.value.length > 0 || fmLeftover.value.length > 0)
  add('term', termAll.value.length > 0)
  add('ex', exampleItems.value.length > 0)
  add('explain', explainGroups.value.length > 0)
  add('drill', drillItems.value.length > 0)
  add('qa', qaAll.value.length > 0)
  add('chart', chartList.value.length > 0)
  add('final', pqItems.value.length > 0)
  add('quiz', quizOfUnit.value.length > 0)
  add('docs', subjectDocs.value.length > 0)
  return m
})
const quizOfUnit = computed(() => {
  const out = []
  for (const l of allLessonsOfUnit.value) for (const q of l.quiz || []) out.push({ ...q, lessonId: l.id })
  return out
})

/* ------------------------------------------------------------------
 * ECharts：本章所有图，默认收起
 * ------------------------------------------------------------------ */
const chartList = computed(() => {
  const out = []
  for (const l of allLessonsOfUnit.value) if (l.chart) out.push({ ...l.chart, lessonId: l.id, title: l.chart.title || l.title })
  return out
})
const chartOpen = ref(false)
const chartEls = ref([])
const chartInsts = shallowRef([])

function renderCharts() {
  for (const inst of chartInsts.value) inst?.dispose()
  chartInsts.value = []
  if (!chartOpen.value) return
  const els = chartEls.value || []
  chartList.value.forEach((c, i) => {
    const el = els[i]
    if (!el) return
    const inst = echarts.init(el)
    inst.setOption(sanitizeChart(c.option || {}))
    chartInsts.value.push(inst)
  })
}
watch([unit, chartOpen], () => nextTick(renderCharts), { flush: 'post' })
let ro = null
onMounted(() => {
  nextTick(renderCharts)
  ro = new ResizeObserver(() => { for (const i of chartInsts.value) i?.resize() })
  window.addEventListener('resize', onResize)
})
function onResize() { for (const i of chartInsts.value) i?.resize() }
onBeforeUnmount(() => {
  ro?.disconnect()
  window.removeEventListener('resize', onResize)
  for (const i of chartInsts.value) i?.dispose()
})

/* ------------------------------------------------------------------
 * 备考问答折叠 / 讲解折叠
 * ------------------------------------------------------------------ */
const qaOpen = ref({})
function toggleQa(i) { qaOpen.value = { ...qaOpen.value, [i]: !qaOpen.value[i] } }
const qaAllOpen = computed(() => {
  const n = qaAll.value.length
  if (!n) return false
  for (let i = 0; i < n; i++) if (!qaOpen.value[i]) return false
  return true
})
function expandAllQa() {
  const target = !qaAllOpen.value
  const nx = {}
  for (let i = 0; i < qaAll.value.length; i++) nx[i] = target
  qaOpen.value = nx
}
const explainOpen = ref(false)
watch(unit, () => { qaOpen.value = {}; kpMinorOpen.value = false; chartOpen.value = false; explainOpen.value = false; kpOpen.value = {}; kpExOpen.value = {}; termOpen.value = {}; fmOpen.value = false; pqOpen.value = {}; finalMoreOpen.value = {}; finalMinorOpen.value = {} })

/* ------------------------------------------------------------------
 * 步骤 → 定位：习题每一步标了 ref（来源课），再按步骤文字在该课的
 * 考点里挑最贴近的一条，跳到「第几章·第几个考点」并高亮那一行。
 * 这样「解题1 用了哪个方法/公式」可直接点回去对照。
 * ------------------------------------------------------------------ */
const kpIndexByLesson = computed(() => {
  const m = {}
  for (const x of kpAll.value) (m[x.lessonId] = m[x.lessonId] || []).push(x)
  return m
})

const bigrams = (s) => {
  const t = String(s || '').replace(/\\[a-zA-Z]+/g, '').replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '')
  const set = new Set()
  for (let i = 0; i < t.length - 1; i++) set.add(t.slice(i, i + 2))
  return set
}

function pickKp(refId, hint) {
  const cands = kpIndexByLesson.value[refId] || []
  if (!cands.length) return null
  if (cands.length === 1) return cands[0]
  const hb = bigrams(hint)
  if (!hb.size) return cands[0]
  let best = cands[0]
  let bestScore = 0
  for (const c of cands) {
    const kb = bigrams(c.text)
    let hit = 0
    for (const b of hb) if (kb.has(b)) hit++
    const score = hit / Math.max(6, kb.size)
    if (score > bestScore) { bestScore = score; best = c }
  }
  return best
}

function refLink(refId, hint) {
  if (!refId || !LESSON_OWNER[refId]) return null
  const owner = LESSON_OWNER[refId]
  const us = chapterUnits(getSubject(owner.subjectId))
  const u = us.find((x) => x.lessons.some((l) => l.id === refId))
  if (!u) return { path: `/subject/${owner.subjectId}`, query: { l: refId } }
  /* 同一学科时才做考点级定位，跨学科只定位到章 */
  if (owner.subjectId !== subject.value.id) return { path: `/subject/${owner.subjectId}`, query: { c: u.key } }
  const target = pickKp(refId, hint)
  return {
    path: `/subject/${owner.subjectId}`,
    query: target ? { c: u.key, a: 'kp' + (target.i + 1) } : { c: u.key },
  }
}

/* 锚点定位：#/subject/:id?c=unitKey&a=kp2 / fm3 / ex1 / kx1 / term2 / qa5 */
async function scrollToAnchor() {
  const a = route.query.a
  if (!a) return
  /* kpN：深链直达考点时顺手把它展开（期末题卡的考点跳转靠这个） */
  if (a.startsWith('kp')) {
    const i = parseInt(a.slice(2), 10) - 1
    if (!Number.isNaN(i) && i >= 0) openKp(i)
  }
  if (a.startsWith('qa')) {
    const i = parseInt(a.slice(2), 10) - 1
    if (!Number.isNaN(i) && i >= 0) qaOpen.value = { ...qaOpen.value, [i]: true }
  }
  /* 公式已并入考点：fmN 先展开它所属的考点再滚过去 */
  if (a.startsWith('fm')) {
    const no = parseInt(a.slice(2), 10)
    const f = fmAll.value.find((x) => x.no === no)
    if (f) {
      const t = pickKp(f.lessonId, f.name + ' ' + (f.note || ''))
      if (t) kpOpen.value = { ...kpOpen.value, [t.i]: true }
    }
  }
  await nextTick()
  await new Promise((r) => setTimeout(r, 80))
  const el = document.querySelector(`[data-anchor="${a}"]`)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.classList.remove('anchor-flash')
    void el.offsetWidth
    el.classList.add('anchor-flash')
    setTimeout(() => el.classList.remove('anchor-flash'), 2000)
  }
}
watch(() => route.query.c, (c) => {
  if (c && c !== activeKey.value) {
    activeKey.value = c
    if (route.query.a) nextTick(scrollToAnchor)
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }
})
watch(() => route.query.a, (a, old) => { if (a && a !== old) nextTick(scrollToAnchor) })

/* 兼容旧的 ?l=lessonId 深链：定位到它所属的章 */
watch(() => route.query.l, (l) => {
  if (!l) return
  const u = units.value.find((x) => x.lessons.some((y) => y.id === l))
  if (u) { activeKey.value = u.key; if (route.query.a) nextTick(scrollToAnchor) }
}, { immediate: true })
onMounted(() => { if (route.query.a) nextTick(scrollToAnchor) })

const LEVEL_ICON = { core: '●', key: '◆', extended: '◇' }
</script>

<template>
  <div class="subject-page">
    <header class="sp-head">
      <div class="wrap sp-head-inner">
        <div class="sp-head-left">
          <div class="sp-crumb">
            <RouterLink to="/" class="crumb">全部学科</RouterLink>
            <span>/</span>
            <span>{{ subject.name }}</span>
          </div>
          <div class="sp-title-row">
            <span class="sp-monogram" :style="{ '--sc': subject.color }" aria-hidden="true">{{ subject.icon }}</span>
            <h1 class="sp-title">{{ subject.name }}</h1>
            <span class="sp-tag mono">{{ subject.major }} · {{ subject.grade }}</span>
          </div>
          <p class="sp-book">{{ subject.tagline }}</p>
        </div>
        <div class="sp-actions">
          <RouterLink :to="`/subject/${subject.id}/formulas`" class="sp-btn">∑ 公式手册</RouterLink>
          <RouterLink :to="`/subject/${subject.id}/glossary`" class="sp-btn">📖 名词表</RouterLink>
        </div>
      </div>
    </header>

    <div class="wrap sp-layout">
      <aside class="toc card" :class="{ open: drawerOpen }">
        <button type="button" class="toc-close" @click="drawerOpen = false" aria-label="关闭目录">×</button>
        <div class="toc-head">
          <div class="toc-head-top">
            <span class="toc-head-label">学科进度</span>
            <span class="toc-head-frac mono">{{ readCount }} / {{ units.length }}</span>
          </div>
          <div class="toc-bar"><i :style="{ width: progressPct + '%' }"></i></div>
          <div class="toc-head-sub mono">第 {{ uIdx + 1 }} 章 · 已读 {{ progressPct }}%</div>
        </div>
        <div v-for="g in tocGroups" :key="g.name || '__ungrouped__'" class="toc-group-wrap">
          <button v-if="g.name" type="button" class="toc-group"
            :aria-expanded="shownGroups.has(g.name)" @click="toggleGroup(g.name)">
            <span class="tg-arrow" aria-hidden="true">{{ shownGroups.has(g.name) ? '▾' : '▸' }}</span>
            <span class="tg-name">{{ g.name }}</span>
          </button>
          <div v-show="!g.name || shownGroups.has(g.name)" class="toc-group-items">
            <button v-for="u in g.items" :key="u.key" class="toc-lesson"
              :class="{ on: u.key === activeKey }" @click="goto(u.key)">
              <span class="tl-no mono">{{ String(unitNo.get(u.key)).padStart(2, '0') }}</span>
              <span class="tl-title">{{ u.title }}</span>
              <span v-if="readSet.has(u.key)" class="read-mark" title="已读">✓</span>
            </button>
          </div>
        </div>
      </aside>
      <div v-if="drawerOpen" class="toc-mask" @click="drawerOpen = false"></div>

      <article v-if="unit" class="lesson card">
        <div class="lesson-inner" :class="{ 'lesson-inner-flex': finalCards.length }" :key="unit.key">
          <div class="lesson-top">
            <div class="lesson-meta">
              <span class="chip chip-section">{{ isMath ? '数学' : '经管' }}</span>
              <span class="crumb mono">{{ subject.major }} · {{ subject.grade }}</span>
            </div>
            <div class="lesson-pos mono">第 {{ uIdx + 1 }} / {{ units.length }} 章</div>
            <button type="button" class="toc-open-btn" @click="drawerOpen = true">
              <span aria-hidden="true">☰</span> 打开目录
            </button>
          </div>
          <h2 class="lesson-title">{{ unit.title }}</h2>

          <!-- ⓿ 大题卡：一道大题一张卡，逐题讲透（专有名词 → 采分点 → 句式 → 范文）——整门课最该先看的，置顶 -->
          <section v-if="bigCards.length" class="sec sec-big">
            <SectionHead :num="sectionNums.big" icon="✍" title="五道大题 · 逐题讲解"
              sub="每道题一张卡：先背名词，再背采分点，最后照范文写" tone="accent" />
            <div class="bq-list">
              <div v-for="(b, i) in bigCards" :key="i" class="bq-card" :class="{ open: bigOpen[i] }">
                <div class="bq-head">
                  <span class="bq-no mono">{{ String(b.no).padStart(2, '0') }}</span>
                  <div class="bq-qwrap">
                    <div class="bq-q" v-html="renderRich(b.q)"></div>
                    <div v-if="b.exam" class="bq-exam">{{ b.exam }}</div>
                  </div>
                </div>

                <div v-if="b.terms && b.terms.length" class="bq-block">
                  <div class="bq-label"><span class="bq-dot"></span>先把这些名词背准</div>
                  <ul class="bq-terms">
                    <li v-for="(t, ti) in b.terms" :key="ti">
                      <b>{{ t.term }}</b>
                      <span v-html="renderRich(t.def)"></span>
                    </li>
                  </ul>
                </div>

                <div v-if="b.points && b.points.length" class="bq-block">
                  <div class="bq-label"><span class="bq-dot"></span>采分点（写到即给分）</div>
                  <ul class="bq-points">
                    <li v-for="(p, pi) in b.points" :key="pi" v-html="renderRich(p)"></li>
                  </ul>
                </div>

                <div v-if="b.phrasing && b.phrasing.length" class="bq-block">
                  <div class="bq-label"><span class="bq-dot"></span>答题句式（照着套）</div>
                  <ol class="bq-phrasing">
                    <li v-for="(p, pi) in b.phrasing" :key="pi" v-html="renderRich(p)"></li>
                  </ol>
                </div>

                <button class="bq-toggle" @click="toggleBig(i)">
                  {{ bigOpen[i] ? '收起完整范文' : '看完整范文' }}
                  <span class="mono">{{ bigOpen[i] ? '−' : '+' }}</span>
                </button>
                <div v-if="bigOpen[i]" class="bq-answer" v-html="renderRich(b.answer)"></div>
              </div>
            </div>
          </section>

          <!-- ⓪-2 刷题助手：选择/名词/分析/计算/论述，可背答案、顺序刷、乱序刷、全部刷 -->
          <section v-if="practiceSetsForUnit.length" class="sec sec-practice">
            <PracticeHub :sets="practiceSetsForUnit" :num="sectionNums.practice || '00'"
            :show-filter="subject.id !== 'accounting'" />
          </section>

          <!-- ① 工具与考点：最干货，放最前。公式按语义并入考点，点开才显示；例题入口跳到下方例题块 -->
          <section v-if="kpAll.length || fmLeftover.length" class="sec sec-tool" :class="[subSecCls, { 'sec-first': !bigCards.length && !practiceSetsForUnit.length }]">
            <SectionHead :num="sectionNums.tool" icon="◆" title="工具与考点"
              sub="先扫考点条目；点「展开」看挂在它下面的公式与例题入口" tone="accent" />
            <div v-if="kpAll.length" class="kp-legend">
              <span class="kl-item kl-must"><i></i>必背 {{ kpCounts.must }} 条</span>
              <span class="kl-item kl-key"><i></i>重点 {{ kpCounts.key }} 条</span>
              <span v-if="kpCounts.withEx" class="kl-item kl-ex"><i></i>配例题 {{ kpCounts.withEx }} 条</span>
              <span v-if="fmAll.length" class="kl-item kl-fm"><i></i>公式 {{ fmAll.length }} 条已并入考点</span>
              <span v-if="exTotal" class="kl-item kl-cnt mono">本章共 {{ exTotal }} 道例题/习题</span>
            </div>
            <ul class="kp-list">
              <li v-for="item in kpInline" :key="item.i"
                :class="['kp-' + kpLevel(item), { 'kp-has-ex': item.ex && item.ex.length, 'kp-open': kpOpen[item.i] }]"
                :data-anchor="'kp' + (item.i + 1)">
                <button type="button" class="kp-row" :aria-expanded="!!kpOpen[item.i]" @click="toggleKp(item.i)">
                  <span class="kp-no mono">{{ String(item.i + 1).padStart(2, '0') }}</span>
                  <span class="kp-tag" :class="item.stars >= 3 ? 'kp-tag-3' : (item.ex && item.ex.length ? 'kp-tag-ex' : 'kp-tag-' + item.stars)">{{ kpTag(item) }}</span>
                  <span class="kp-text" v-html="renderRich(item.text)"></span>
                  <span class="kp-meta">
                    <span v-if="(fmByKp[item.i] || []).length" class="kp-meta-item mono">Σ{{ (fmByKp[item.i] || []).length }}</span>
                    <span v-if="(item.ex || []).length" class="kp-meta-item mono">例{{ (item.ex || []).length }}</span>
                    <span class="kp-caret" :class="{ on: kpOpen[item.i] }">{{ kpOpen[item.i] ? '−' : '+' }}</span>
                  </span>
                </button>
                <div v-if="kpOpen[item.i]" class="kp-detail">
                  <div v-if="(fmByKp[item.i] || []).length" class="kp-fm">
                    <div class="kp-detail-label">相关公式</div>
                    <div v-for="f in fmByKp[item.i]" :key="f.no" class="formula-card formula-card-sm" :data-anchor="'fm' + f.no">
                      <div class="f-head">
                        <span class="f-no mono">F{{ String(f.no).padStart(2, '0') }}</span>
                        <span class="f-name">{{ f.name }}</span>
                      </div>
                      <div class="f-tex" v-html="renderTex(f.tex, true)"></div>
                      <div v-if="f.note" class="f-note"><span class="f-note-tag">注</span><span v-html="renderRich(f.note)"></span></div>
                    </div>
                  </div>
                  <div v-if="(item.ex || []).length" class="kp-exlinks">
                    <div class="kp-detail-label">关联例题 · 点开直接看（与下方「例题精讲」内容一致）</div>
                    <div class="kp-exlink-row">
                      <button v-for="(ex, xi) in item.ex" :key="xi" type="button" class="kp-exlink"
                        :class="{ on: kpExOpen[kpeKey(item.i, xi)] }"
                        @click="toggleKpEx(item.i, xi)">
                        {{ kpExOpen[kpeKey(item.i, xi)] ? '收起' : '展开' }}例题 K{{ String(exampleIndexMap.get(ex) + 1).padStart(2, '0') }}
                      </button>
                    </div>
                    <template v-for="(ex, xi) in item.ex" :key="'card-' + xi">
                      <ExampleCard v-if="kpExOpen[kpeKey(item.i, xi)]" :ex="ex"
                        :no="exampleIndexMap.get(ex) + 1" :kp="item" :get-ref="refLink"
                        @goto-kp="gotoKp(item.i)" />
                    </template>
                  </div>
                  <div v-if="!(fmByKp[item.i] || []).length && !(item.ex || []).length" class="kp-detail-empty">
                    这条考点没挂公式与例题，记住关键词即可。
                  </div>
                </div>
              </li>
            </ul>
            <template v-if="kpRest.length">
              <button class="kp-more" @click="kpMinorOpen = !kpMinorOpen">
                {{ kpMinorOpen ? '收起' : '展开' }}次要考点 {{ kpRest.length }} 条
                <span class="mono">{{ kpMinorOpen ? '−' : '+' }}</span>
              </button>
              <ul v-show="kpMinorOpen" class="kp-list kp-minor">
                <li v-for="item in kpRest" :key="item.i"
                  :class="['kp-lv' + item.stars, { 'kp-open': kpOpen[item.i] }]"
                  :data-anchor="'kp' + (item.i + 1)">
                  <button type="button" class="kp-row" :aria-expanded="!!kpOpen[item.i]" @click="toggleKp(item.i)">
                    <span class="kp-no mono">{{ String(item.i + 1).padStart(2, '0') }}</span>
                    <span class="kp-tag" :class="'kp-tag-' + item.stars">{{ item.stars >= 2 ? '重点' : '了解' }}</span>
                    <span class="kp-text" v-html="renderRich(item.text)"></span>
                    <span class="kp-meta">
                      <span v-if="(fmByKp[item.i] || []).length" class="kp-meta-item mono">Σ{{ (fmByKp[item.i] || []).length }}</span>
                      <span v-if="(item.ex || []).length" class="kp-meta-item mono">例{{ (item.ex || []).length }}</span>
                      <span class="kp-caret" :class="{ on: kpOpen[item.i] }">{{ kpOpen[item.i] ? '−' : '+' }}</span>
                    </span>
                  </button>
                  <div v-if="kpOpen[item.i]" class="kp-detail">
                    <div v-if="(fmByKp[item.i] || []).length" class="kp-fm">
                      <div class="kp-detail-label">相关公式</div>
                      <div v-for="f in fmByKp[item.i]" :key="f.no" class="formula-card formula-card-sm" :data-anchor="'fm' + f.no">
                        <div class="f-head">
                          <span class="f-no mono">F{{ String(f.no).padStart(2, '0') }}</span>
                          <span class="f-name">{{ f.name }}</span>
                        </div>
                        <div class="f-tex" v-html="renderTex(f.tex, true)"></div>
                        <div v-if="f.note" class="f-note"><span class="f-note-tag">注</span><span v-html="renderRich(f.note)"></span></div>
                      </div>
                    </div>
                    <div v-if="(item.ex || []).length" class="kp-exlinks">
                      <div class="kp-detail-label">关联例题 · 点开直接看（与下方「例题精讲」内容一致）</div>
                      <div class="kp-exlink-row">
                        <button v-for="(ex, xi) in item.ex" :key="xi" type="button" class="kp-exlink"
                          :class="{ on: kpExOpen[kpeKey(item.i, xi)] }"
                          @click="toggleKpEx(item.i, xi)">
                          {{ kpExOpen[kpeKey(item.i, xi)] ? '收起' : '展开' }}例题 K{{ String(exampleIndexMap.get(ex) + 1).padStart(2, '0') }}
                        </button>
                      </div>
                      <template v-for="(ex, xi) in item.ex" :key="'card-' + xi">
                        <ExampleCard v-if="kpExOpen[kpeKey(item.i, xi)]" :ex="ex"
                          :no="exampleIndexMap.get(ex) + 1" :kp="item" :get-ref="refLink"
                          @goto-kp="gotoKp(item.i)" />
                      </template>
                    </div>
                    <div v-if="!(fmByKp[item.i] || []).length && !(item.ex || []).length" class="kp-detail-empty">
                      这条考点没挂公式与例题，记住关键词即可。
                    </div>
                  </div>
                </li>
              </ul>
            </template>
            <!-- 所在课没有考点可归的公式，集中兜底展示，避免丢公式 -->
            <div v-if="fmLeftover.length" class="kp-fm kp-fm-leftover">
              <div class="kp-detail-label">其他公式（未并入具体考点）</div>
              <div class="formula-list">
                <div v-for="f in fmLeftover" :key="f.no" class="formula-card" :data-anchor="'fm' + f.no">
                  <div class="f-head">
                    <span class="f-no mono">F{{ String(f.no).padStart(2, '0') }}</span>
                    <span class="f-name">{{ f.name }}</span>
                  </div>
                  <div class="f-tex" v-html="renderTex(f.tex, true)"></div>
                  <div v-if="f.note" class="f-note"><span class="f-note-tag">注</span><span v-html="renderRich(f.note)"></span></div>
                </div>
              </div>
            </div>
          </section>

          <!-- ② 本章名词：紧跟考点之后；默认一条一行收起，点开看定义 -->
          <section v-if="termAll.length" class="sec" :class="subSecCls">
            <SectionHead :num="sectionNums.term" icon="📖" title="本章名词"
              sub="名词解释题素材 · 点开背定义" tone="gold" />
            <div class="qa-toolbar">
              <button class="qa-toggle-all" @click="expandAllTerms">{{ termAllOpen ? '全部收起' : '全部展开' }}</button>
              <span class="qa-hint mono">{{ termAll.length }} 个名词</span>
            </div>
            <div class="term-list">
              <div v-for="(t, ti) in termAll" :key="t.no" class="term" :class="{ open: termOpen[ti] }" :data-anchor="'term' + t.no">
                <button type="button" class="term-row" :aria-expanded="!!termOpen[ti]" @click="toggleTerm(ti)">
                  <span class="term-no mono">{{ String(t.no).padStart(2, '0') }}</span>
                  <b class="term-name">{{ t.term }}</b>
                  <span class="term-caret mono" :class="{ on: termOpen[ti] }">{{ termOpen[ti] ? '−' : '+' }}</span>
                </button>
                <div v-if="termOpen[ti]" class="term-def"><span v-html="renderRich(t.def)"></span></div>
              </div>
            </div>
          </section>

          <!-- ③ 例题精讲：集中成块，每题顶部标注所属考点，点击可回跳 -->
          <section v-if="exampleItems.length" class="sec" :class="subSecCls">
            <SectionHead :num="sectionNums.ex" icon="▸" title="例题精讲"
              sub="与考点内联展开的是同一张卡；这里集中复习，顶部可跳回所属考点" tone="green" />
            <ExampleCard v-for="(it, i) in exampleItems" :key="i" :ex="it.ex" :no="i + 1" :kp="it.kp"
              :anchor="'kx' + (i + 1)" :get-ref="refLink" @goto-kp="gotoKp(it.kp.i)" />
          </section>

          <!-- ④ 讲解：次要位置，默认收起 -->
          <section v-if="explainGroups.length" class="sec" :class="subSecCls">
            <SectionHead :num="sectionNums.explain" icon="📘" title="讲解"
              sub="不是重点，卡住时展开对照即可" tone="primary" />
            <button class="kp-more" @click="explainOpen = !explainOpen">
              {{ explainOpen ? '收起讲解' : '展开讲解' }}（{{ explainGroups.length }} 节）
              <span class="mono">{{ explainOpen ? '−' : '+' }}</span>
            </button>
            <div v-show="explainOpen" class="ex-blocks">
              <div v-for="g in explainGroups" :key="g.id" class="ex-block">
                <div class="eb-title">{{ g.title }}</div>
                <template v-for="(b, bi) in g.blocks" :key="bi">
                  <div v-if="b.title" class="eb-sub">{{ b.title }}</div>
                  <div class="lesson-body" v-html="b.html"></div>
                </template>
              </div>
            </div>
          </section>

          <!-- ③ 习题 -->
          <section v-if="drillItems.length" class="sec" :class="subSecCls">
            <SectionHead :num="sectionNums.drill" icon="▸" title="习题"
              sub="照上面的方法做，每一步都标了依据" tone="green" />
            <div class="ex-body" v-for="(ex, i) in drillItems" :key="i" :data-anchor="'ex' + (i + 1)">
              <div class="ex-head">
                <span class="ex-head-no mono">T{{ String(i + 1).padStart(2, '0') }}</span>
                <span class="ex-head-kind">练习</span>
                <span v-if="ex.fromTitle" class="ex-head-total mono">{{ ex.fromTitle }}</span>
              </div>
              <div class="ex-q" v-html="renderRich(ex.question)"></div>
              <ol class="ex-steps">
                <li v-for="(s, si) in normSteps(ex.steps)" :key="si">
                  <div class="ex-t" v-html="renderRich(s.t)"></div>
                  <div v-if="s.d || s.ref" class="ex-why">
                    <span class="why-tag mono">依据</span>
                    <span class="why-text" v-html="renderRich(s.d || '')"></span>
                    <RouterLink v-if="s.ref && refLink(s.ref, s.t + ' ' + (s.d || ''))"
                      :to="refLink(s.ref, s.t + ' ' + (s.d || ''))" class="ex-ref">
                      看方法 →
                    </RouterLink>
                  </div>
                </li>
              </ol>
              <div v-if="ex.answer" class="ex-ans"><span class="ex-label">答</span><span v-html="renderRich(ex.answer)"></span></div>
            </div>
          </section>

          <!-- ⑤ 备考问答 -->
          <section v-if="qaAll.length" class="sec" :class="subSecCls">
            <SectionHead :num="sectionNums.qa" icon="🎯" title="备考问答"
              sub="本章做完后自测 · 先背再点开对照" tone="gold" />
            <div class="qa-toolbar">
              <button class="qa-toggle-all" @click="expandAllQa">{{ qaAllOpen ? '全部收起' : '全部展开' }}</button>
              <span class="qa-hint mono">{{ qaAll.length }} 张备考卡</span>
            </div>
            <div class="qa-list">
              <div v-for="(item, i) in qaAll" :key="i" class="qa-item" :class="{ open: qaOpen[i] }" :data-anchor="'qa' + (i + 1)">
                <button class="qa-q" @click="toggleQa(i)">
                  <span v-if="item.tag" class="qa-tag" :data-tag="item.tag">{{ item.tag }}</span>
                  <span class="qa-q-text" v-html="renderRich(item.q)"></span>
                  <span class="qa-caret mono" aria-hidden="true">{{ qaOpen[i] ? '−' : '+' }}</span>
                </button>
                <div v-show="qaOpen[i]" class="qa-a" v-html="renderRich(item.a)"></div>
              </div>
            </div>
          </section>

          <!-- 交互图：辅助理解，默认收起 -->
          <section v-if="chartList.length" class="sec" :class="subSecCls">
            <SectionHead :num="sectionNums.chart || '—'" icon="▤" title="辅助理解 · 交互图" sub="只在需要时展开" tone="primary" />
            <button class="chart-toggle" @click="chartOpen = !chartOpen">
              {{ chartOpen ? '收起图' : '需要时展开看' }} <span class="mono">{{ chartOpen ? '−' : '+' }}</span>
            </button>
            <div v-if="chartOpen" class="chart-wrap">
              <div v-for="(c, i) in chartList" :key="i" class="chart-block">
                <div class="chart-caption"><span class="cap-badge">图</span>{{ c.title }}</div>
                <div class="chart" :ref="(el) => { if (el) chartEls[i] = el }"></div>
              </div>
            </div>
          </section>

          <!-- 期末冲刺只在确有题目时出现（期末复习本身以刷题助手为主，不占位空块） -->
          <section v-if="finalCards.length && pqItems.length" class="sec sec-final" :class="subSecCls">
            <SectionHead :num="sectionNums.final" icon="🎯" title="期末冲刺 · 逐题精讲"
              sub="每道题一张卡：点题干展开「本题考点」（跳回对应章节）· 解题步骤 · 相似例题" tone="accent" />
            <div class="pq-toolbar">
              <span class="pq-hint">共 {{ pqItems.length }} 题 · 考点 chip 点击后跳到正课对应章节并自动展开那条考点</span>
              <button type="button" class="pq-all" @click="expandAllPq">{{ pqAllOpen ? '全部收起' : '全部展开' }}</button>
            </div>
            <div v-for="fc in finalCards" :key="fc.id" class="ex-body final-card">
              <div class="ex-head">
                <span class="ex-head-no mono">{{ fc.title }}</span>
                <span v-if="fc.summary" class="ex-head-total">{{ fc.summary }}</span>
              </div>
              <div class="pq-list">
                <div v-for="it in pqByLesson.get(fc.id) || []" :key="it.key"
                  class="pq-card" :class="{ open: pqOpen[it.key] }">
                  <button type="button" class="pq-head" :aria-expanded="!!pqOpen[it.key]" @click="togglePq(it.key)">
                    <span class="pq-no mono">Q{{ String(it.no).padStart(2, '0') }}</span>
                    <span class="pq-q" v-html="renderRich(it.ex.question)"></span>
                    <span class="pq-caret">{{ pqOpen[it.key] ? '−' : '+' }}</span>
                  </button>
                  <div v-if="pqOpen[it.key]" class="pq-body">
                    <div v-if="it.kps.length" class="pq-kps">
                      <span class="pq-label">本题考点</span>
                      <button v-for="(k, ki) in it.kps" :key="ki" type="button" class="pq-kp"
                        :title="k.text" @click="gotoPqKp(k.unitKey, k.local)">
                        <span class="pq-kp-no mono">{{ k.unitTitle }} · 考点 {{ String(k.local + 1).padStart(2, '0') }}</span>
                        <span class="pq-kp-text" v-html="renderRich(k.text)"></span>
                      </button>
                    </div>
                    <ol class="ex-steps">
                      <li v-for="(s, si) in normSteps(it.ex.steps)" :key="si">
                        <div class="ex-t" v-html="renderRich(s.t)"></div>
                        <div v-if="s.d || s.ref" class="ex-why">
                          <span class="why-tag mono">依据</span>
                          <span class="why-text" v-html="renderRich(s.d || '')"></span>
                          <RouterLink v-if="stepRef(s)" :to="stepRef(s)" class="ex-ref">看方法 →</RouterLink>
                        </div>
                      </li>
                    </ol>
                    <div v-if="it.ex.answer" class="ex-ans"><span class="ex-label">答</span><span v-html="renderRich(it.ex.answer)"></span></div>
                    <div v-if="it.similar" class="pq-sim">
                      <div class="pq-sim-label">
                        相似例题 · 来自「{{ it.similar.unitTitle }}」的「{{ it.similar.lessonTitle }}」
                        <RouterLink class="pq-sim-jump" :to="{ path: '/subject/' + subject.id, query: { c: it.similar.unitKey } }">跳到该章节 →</RouterLink>
                      </div>
                      <ExampleCard :ex="it.similar.ex" label="相似" :get-ref="refLink" />
                    </div>
                    <div v-else class="pq-sim-empty">同章正课里没有更贴近的相似例题，先吃透上面的步骤与依据。</div>
                  </div>
                </div>
              </div>
              <div v-if="fc.kp.length || fc.fm.length" class="final-more">
                <button type="button" class="final-more-btn" @click="toggleFinalMore(fc.id)">
                  {{ finalMoreOpen[fc.id] ? '收起' : '展开' }}考点与公式清单
                  <span class="final-more-cnt mono">考点 {{ fc.kp.length }} · 公式 {{ fc.fm.length }}</span>
                  <span class="mono">{{ finalMoreOpen[fc.id] ? '−' : '+' }}</span>
                </button>
                <div v-show="finalMoreOpen[fc.id]" class="final-more-body">
                  <template v-if="fc.kp.length">
                    <ul class="kp-list kp-minor">
                      <li v-for="k in kpMajor(fc)" :key="k.no" :class="'kp-lv' + k.stars">
                        <span class="kp-no mono">{{ String(k.no).padStart(2, '0') }}</span>
                        <span class="kp-text" v-html="renderRich(k.text)"></span>
                      </li>
                    </ul>
                    <button v-if="kpMinor(fc).length" type="button" class="final-minor-btn" @click="toggleFinalMinor(fc.id)">
                      {{ finalMinorOpen[fc.id] ? '收起' : '展开' }}次要考点 {{ kpMinor(fc).length }} 条
                      <span class="mono">{{ finalMinorOpen[fc.id] ? '−' : '+' }}</span>
                    </button>
                    <ul v-show="finalMinorOpen[fc.id]" class="kp-list kp-minor kp-minor-list">
                      <li v-for="k in kpMinor(fc)" :key="k.no" class="kp-lv0">
                        <span class="kp-no mono">{{ String(k.no).padStart(2, '0') }}</span>
                        <span class="kp-text" v-html="renderRich(k.text)"></span>
                      </li>
                    </ul>
                  </template>
                  <div v-if="fc.fm.length" class="final-fm">
                    <div v-for="(f, i) in fc.fm" :key="i" class="formula-card">
                      <div class="f-head"><span class="f-no mono">F{{ String(i + 1).padStart(2, '0') }}</span><span class="f-name">{{ f.name }}</span></div>
                      <div class="f-tex" v-html="renderTex(f.tex, true)"></div>
                      <div v-if="f.note" class="f-note"><span class="f-note-tag">注</span><span v-html="renderRich(f.note)"></span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- 测验 -->
          <section v-if="quizOfUnit.length" class="sec sec-quiz" :class="subSecCls">
            <QuizBlock :lesson-id="unit.key" :quiz="quizOfUnit" :num="sectionNums.quiz" />
          </section>

          <!-- ⓭ 配套讲义：下载入口统一放页面最末，不占做题区 -->
          <section v-if="subjectDocs.length" class="sec sec-docs">
            <SectionHead :num="sectionNums.docs" icon="📎" title="配套讲义"
              sub="原始试卷与课件，学完下载保存" tone="primary" />
            <div class="doc-list">
              <a v-for="(d, i) in subjectDocs" :key="i" :href="d.href" :download="d.name || d.label" class="doc-row">
                <span class="doc-name">{{ d.label }}</span>
                <span class="doc-unit">{{ d.unitTitle }}</span>
                <span class="doc-act">下载 ↓</span>
              </a>
            </div>
          </section>

          <nav class="pager" aria-label="章节翻页">
            <button class="pg-btn pg-prev" :disabled="uIdx <= 0" @click="prev">
              <span class="pg-arrow" aria-hidden="true">←</span>
              <span class="pg-copy"><small>上一章</small><b>{{ prevTitle }}</b></span>
            </button>
            <div class="pg-center">
              <span class="pg-frac mono">{{ uIdx + 1 }} / {{ units.length }}</span>
              <div class="pg-bar"><i :style="{ width: unitPct + '%' }"></i></div>
              <span class="pg-pct mono">{{ unitPct }}%</span>
            </div>
            <button class="pg-btn pg-next" :disabled="uIdx >= units.length - 1" @click="next">
              <span class="pg-copy"><small>下一章</small><b>{{ nextTitle }}</b></span>
              <span class="pg-arrow" aria-hidden="true">→</span>
            </button>
          </nav>
        </div>
      </article>

      <div v-else class="lesson card empty">内容生成中…</div>
    </div>

    <button class="toc-fab" @click="drawerOpen = !drawerOpen">{{ drawerOpen ? '× 关闭目录' : '☰ 打开目录' }}</button>
  </div>
</template>

<style scoped>
.subject-page { padding-bottom: 56px; }

/* ---------- 页头 ---------- */
.sp-head {
  border-bottom: 1px solid var(--line);
  background:
    radial-gradient(900px 220px at 12% -40%, rgba(62, 92, 118, .10), transparent 70%),
    linear-gradient(180deg, rgba(62,92,118,.045), transparent 70%),
    var(--card);
}
/* 左右内边距由 .wrap 提供，这里只加纵向间距 */
.sp-head-inner { padding-top: 26px; padding-bottom: 24px; display: flex; justify-content: space-between; align-items: center; gap: 18px; }
.sp-head-left { min-width: 0; }
.sp-crumb { font-size: 12px; color: var(--ink-3); display: flex; gap: 8px; align-items: center; }
.crumb { color: var(--primary-2); text-decoration: none; }
.crumb:hover { text-decoration: underline; }
.sp-title-row { display: flex; align-items: center; gap: 12px; margin-top: 9px; flex-wrap: wrap; }
.sp-monogram {
  flex: none; width: 42px; height: 42px; border-radius: 12px;
  display: grid; place-items: center;
  font-family: var(--serif); font-size: 22px; color: #fff;
  background: var(--sc, var(--primary));
  box-shadow: 0 4px 12px rgba(46,44,38,.18);
}
.sp-title { font-family: var(--serif); font-size: 29px; letter-spacing: .01em; color: var(--ink); }
.sp-tag {
  font-size: 10px; letter-spacing: .12em; color: var(--primary-2);
  border: 1px solid var(--line-2); border-radius: 20px; padding: 2px 10px;
  background: var(--primary-tint);
}
.sp-book { margin-top: 8px; font-size: 12px; color: var(--ink-3); padding-left: 14px; border-left: 2px solid var(--primary-2); }
.sp-actions { display: flex; gap: 10px; flex-wrap: wrap; flex: none; }
.sp-btn {
  border: 1px solid var(--line-2); border-radius: 10px; background: var(--card);
  color: var(--primary); font-size: 13px; padding: 9px 16px; text-decoration: none;
  transition: all .16s ease; box-shadow: 0 1px 3px rgba(46,44,38,.06);
}
.sp-btn:hover { border-color: var(--primary); background: var(--primary-tint); transform: translateY(-1px); }
.sp-btn-sprint {
  color: #fff; background: linear-gradient(135deg, var(--accent), #a2542f);
  border-color: var(--accent); font-weight: 700;
  box-shadow: 0 3px 12px rgba(196,105,63,.3);
}
.sp-btn-sprint:hover { background: linear-gradient(135deg, #a2542f, var(--accent)); color: #fff; transform: translateY(-1px); }

/* 锚点跳转高亮闪烁 */
.anchor-flash { animation: anchorFlash 1.8s ease; border-radius: 10px; }
@keyframes anchorFlash {
  0% { background-color: rgba(196,105,63,.22); box-shadow: 0 0 0 3px rgba(196,105,63,.35); }
  60% { background-color: rgba(196,105,63,.1); }
  100% { background-color: transparent; box-shadow: none; }
}
.formula-card.anchor-flash, .ex-body.anchor-flash, .qa-item.anchor-flash { border-radius: 12px; }

.sp-layout {
  display: grid; grid-template-columns: 272px minmax(0, 1fr); gap: 24px;
  padding-top: 24px; align-items: start;
}

/* ---------- 目录 ---------- */
.toc {
  padding: 14px 12px 16px; position: sticky; top: 78px;
  max-height: calc(100vh - 102px); overflow: auto;
  border-radius: 14px;
}
.toc-head {
  padding: 12px 12px 13px; margin-bottom: 14px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--primary-tint), rgba(233,239,244,.35));
  border: 1px solid rgba(62,92,118,.14);
}
.toc-head-top { display: flex; align-items: baseline; justify-content: space-between; }
.toc-head-label { font-size: 12px; font-weight: 700; color: var(--primary); }
.toc-head-frac { font-size: 12px; color: var(--primary); font-weight: 700; }
.toc-bar { height: 6px; border-radius: 5px; background: rgba(62,92,118,.14); overflow: hidden; margin-top: 9px; }
.toc-bar i { display: block; height: 100%; border-radius: 5px; background: linear-gradient(90deg, var(--primary), var(--primary-2)); transition: width .4s ease; }
.toc-head-sub { margin-top: 7px; font-size: 10.5px; color: var(--ink-3); }

/* 目录分组标题（如「章节复习」）：可点击折叠，默认收起；细分隔线，不参与选中态 */
.toc-group-wrap { margin-bottom: 2px; }
.toc-group {
  display: flex; align-items: center; gap: 7px;
  width: 100%; padding: 9px 8px 3px;
  font-size: 10.5px; font-weight: 700; font-family: inherit;
  letter-spacing: .1em; color: var(--primary-2);
  background: transparent; border: none; text-align: left;
  cursor: pointer; border-radius: 6px;
  transition: background .15s ease, color .15s ease;
}
.toc-group:hover { background: var(--primary-tint); color: var(--primary); }
.tg-arrow { font-size: 9px; color: var(--ink-3); flex: none; width: 10px; }
.tg-name { flex: none; }
.toc-group::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, var(--line-2), transparent); }
.toc-group-items { overflow: hidden; }

.toc-ch { margin-bottom: 16px; }
.toc-ch-title {
  display: flex; align-items: center; gap: 7px;
  font-size: 11.5px; color: var(--primary); font-weight: 700;
  padding: 5px 8px; letter-spacing: .02em;
  background: linear-gradient(90deg, var(--primary-tint), transparent);
  border-radius: 6px;
}
.toc-ch-no {
  font-size: 9.5px; color: #fff; background: var(--primary-2);
  border-radius: 4px; padding: 1px 5px; flex: none;
}
.toc-lesson {
  display: flex; align-items: center; gap: 7px; width: 100%;
  padding: 7px 8px; border-radius: 8px; font-size: 12.8px;
  color: var(--ink-2); text-decoration: none;
  border: none; background: transparent; font-family: inherit;
  text-align: left; cursor: pointer; margin-bottom: 2px;
  border-left: 3px solid transparent;
  transition: background .15s ease, color .15s ease, transform .15s ease;
}
.toc-lesson:hover { background: var(--primary-tint); color: var(--primary); }
.toc-lesson.on {
  background: var(--primary); color: #fff; font-weight: 600;
  border-left-color: var(--accent);
  box-shadow: 0 3px 10px rgba(62,92,118,.24);
  transform: translateX(2px);
}
.toc-lesson.on .dot { box-shadow: 0 0 0 2px rgba(255,255,255,.4); }
.toc-lesson.on .tl-no { color: rgba(255,255,255,.72); }
.toc-lesson.on .read-mark { color: #cfe6c4; }
.tl-no { font-size: 9.5px; color: var(--ink-3); flex: none; width: 16px; }
.dot { width: 7px; height: 7px; border-radius: 50%; background: var(--line-2); flex: none; }
.dot.core { background: var(--accent); box-shadow: 0 0 0 2px var(--accent-tint); }
.dot.key { background: var(--gold); }
.dot.extended { background: var(--primary-2); }
.tl-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.read-mark { margin-left: auto; color: var(--green); font-size: 11px; flex: none; }
.toc-empty { color: var(--ink-3); font-size: 13px; padding: 20px; text-align: center; }

/* ---------- 正文区 ---------- */
.lesson {
  padding: 34px 42px 38px;
  border-radius: 16px;
  box-shadow: 0 3px 20px rgba(46,44,38,.07);
  min-width: 0;
}
.lesson-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.lesson-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11.5px; font-weight: 700; padding: 3px 11px; border-radius: 20px;
  border: 1px solid transparent;
}
.chip-core { color: #fff; background: var(--accent); border-color: var(--accent); }
.chip-key { color: #6d561f; background: #f5edd8; border-color: var(--gold); }
.chip-extended { color: var(--primary); background: var(--primary-tint); border-color: var(--primary-2); }
.chip-icon { font-style: normal; font-size: 10px; }
.lesson-pos {
  font-size: 11px; color: var(--ink-3);
  border: 1px solid var(--line); border-radius: 20px; padding: 3px 11px;
  background: var(--bg);
}
.lesson-title { font-family: var(--serif); font-size: 28px; margin-top: 14px; color: var(--ink); line-height: 1.4; }
.lesson-summary { display: none; }

/* ---------- 课程 Hero：一眼看懂这节课 ---------- */
.lesson-hero {
  margin-top: 18px;
  padding: 20px 24px 18px;
  border-radius: 14px;
  background:
    radial-gradient(600px 120px at 8% -30%, rgba(62,92,118,.10), transparent 70%),
    linear-gradient(135deg, rgba(62,92,118,.07), rgba(233,239,244,.35) 70%);
  border: 1px solid rgba(62,92,118,.16);
  border-left: 4px solid var(--primary);
  box-shadow: 0 2px 12px rgba(46,44,38,.05);
}
.lh-kicker { font-size: 10px; letter-spacing: .18em; color: var(--primary-2); font-weight: 700; }
.lh-summary {
  margin-top: 8px;
  font-family: var(--serif); font-size: 18.5px; font-weight: 700;
  color: var(--ink); line-height: 1.75; letter-spacing: .01em;
}
.lh-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
.lh-chip {
  font-size: 11.5px; font-weight: 700; color: var(--primary);
  background: var(--card); border: 1px solid var(--line-2);
  border-radius: 20px; padding: 3px 12px;
}
.lh-chip-green { color: var(--green); }
.lh-chip-gold { color: #8a6d2a; border-color: var(--gold); background: rgba(176,141,62,.08); }
.lh-how {
  margin-left: auto; font-size: 10.5px; color: var(--ink-3);
  border-left: 2px solid var(--accent); padding-left: 10px; line-height: 1.6;
}

/* ---------- 切课丝滑动画（入场 keyframe，只动位移——后台窗口下也始终可见） ---------- */
.lesson-inner { animation: lessonIn .3s ease both; }
@keyframes lessonIn {
  from { transform: translateY(14px); }
  to { transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .lesson-inner { animation: none; }
}

/* ---------- 章节导览卡 ---------- */
.chapter-guide {
  margin: 24px 0 0;
  padding: 18px 22px;
  border: 1px solid var(--line);
  border-left: 4px solid var(--primary);
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(62,92,118,.06), transparent 55%), var(--card);
  box-shadow: 0 2px 10px rgba(46,44,38,.05);
}
.cguide-head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.cguide-ch {
  font-size: 10px; letter-spacing: .12em; color: #fff;
  background: linear-gradient(135deg, var(--primary), var(--primary-2));
  border-radius: 5px; padding: 3px 9px;
}
.cguide-title { font-family: var(--serif); font-size: 16px; font-weight: 700; color: var(--primary); }
.cguide-stats { margin-left: auto; font-size: 10.5px; color: var(--ink-3); }
.cguide-lessons { display: flex; flex-direction: column; gap: 3px; margin-top: 12px; }
.cguide-lesson {
  display: flex; align-items: center; gap: 8px;
  background: none; border: 0; text-align: left; cursor: pointer;
  font-size: 13.5px; color: var(--ink-2); padding: 5px 8px; border-radius: 8px;
  font-family: inherit; transition: background .15s ease, transform .15s ease;
}
.cguide-lesson:hover { background: rgba(62, 92, 118, .09); transform: translateX(2px); }
.cguide-lesson.on { color: var(--primary); font-weight: 700; background: rgba(62,92,118,.1); }
.cguide-link { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 12px; font-size: 10.5px; color: var(--ink-3); }

/* ---------- 区块分隔 ---------- */
.sec { margin-top: 34px; padding-top: 26px; border-top: 1px dashed var(--line-2); }
/* 期末单元：题卡是主内容，整块提到最前；名词解释/考点等排到它后面 */
.lesson-inner-flex { display: flex; flex-direction: column; }
.lesson-inner-flex .lesson-top, .lesson-inner-flex .lesson-title { order: -2; }
.lesson-inner-flex .sec-big, .lesson-inner-flex .sec-final { order: -1; }
.lesson-inner-flex .sec-final { margin-top: 22px; padding-top: 0; border-top: 0; }
.lesson-inner-flex .sec-big + .sec-final { margin-top: 34px; padding-top: 26px; border-top: 1px dashed var(--line-2); }
.sec-quiz { padding-bottom: 2px; }

/* ---------- 配套讲义（页面最末） ---------- */
.sec-docs { margin-top: 6px; }
.doc-list { display: flex; flex-direction: column; gap: 8px; }
.doc-row {
  display: flex; align-items: center; gap: 10px; min-width: 0;
  border: 1px dashed rgba(62,92,118,.4); border-radius: 11px;
  background: linear-gradient(135deg, var(--primary-tint), rgba(233,239,244,.3));
  padding: 11px 14px; text-decoration: none; transition: all .15s ease;
}
.doc-row:hover { border-style: solid; border-color: var(--primary); box-shadow: var(--shadow); transform: translateY(-1px); }
.doc-name { font-size: 13px; color: var(--ink); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.doc-unit { flex: none; font-size: 11px; color: var(--ink-3); max-width: 42vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.doc-act { flex: none; margin-left: auto; font-size: 12px; font-weight: 800; color: var(--primary); }
/* 置顶的大题区：第一条不要顶部分隔线，视觉上跟标题连成一块 */
.sec-big { margin-top: 22px; padding-top: 0; border-top: 0; }
/* 没有大题区时，「工具与考点」就是正文第一块，同样不要顶部分隔线 */
.sec-first { margin-top: 22px; padding-top: 0; border-top: 0; }

/* ---------- 期末复习：刷题助手是主内容，后面的补充区块整体降一档 ---------- */
.sec-sub { margin-top: 28px; }
.sec-sub :deep(.sh) { border-left-color: var(--line-2); }
.sec-sub :deep(.sh-num) { background: var(--bg-2); color: var(--ink-3); box-shadow: none; }
.sec-sub :deep(.sh-icon) { background: transparent; color: var(--ink-3); }
.sec-sub :deep(.sh-line) { background: linear-gradient(90deg, var(--line-2), transparent); opacity: .6; }
/* 考点条目去掉赤陶渐变与浮起，只留干净列表 */
.sec-sub .kp-list > li,
.sec-sub .kp-lv3,
.sec-sub .kp-lv2 { background: var(--card); border-color: var(--line); box-shadow: none; }
.sec-sub .kp-list > li:hover { transform: none; box-shadow: none; border-color: var(--line-2); }
.sec-sub .kp-lv3 .kp-no,
.sec-sub .kp-lv2 .kp-no { background: var(--line-2); color: var(--ink-2); }
.sec-sub .kp-tag-3 { color: var(--accent); background: rgba(196,105,63,.12); border: 1px solid rgba(196,105,63,.4); }
.sec-sub .kp-text :deep(strong) { color: var(--primary); font-weight: 700; }
.sec-sub .kp-caret.on { color: var(--primary); }
.sec-sub .kl-must { color: var(--accent); background: var(--accent-tint); border-color: rgba(196,105,63,.4); }
/* 名词 / 问答里的金色强调同步收淡 */
.sec-sub .term-no, .sec-sub .term-name { color: var(--ink-2); }
.sec-sub .term-caret.on { color: var(--ink-3); }
.sec-sub .qa-item.open { border-color: var(--line-2); box-shadow: none; }
.sec-sub .qa-item.open .qa-q { background: var(--bg); }
.sec-sub .qa-item.open .qa-tag { color: var(--ink-3); background: var(--bg-2); border-color: var(--line-2); }
.sec-sub .qa-caret { color: var(--ink-3); }

/* ---------- 考点速览条：一眼看出「必背几条、几条带例题」 ---------- */
.kp-legend {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  margin: -4px 0 12px;
}
.kl-item {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 11.5px; line-height: 1.4; padding: 3px 10px; border-radius: 20px;
  color: var(--ink-2); background: var(--bg-2); border: 1px solid var(--line-2);
}
.kl-item i { width: 7px; height: 7px; border-radius: 50%; background: var(--ink-3); flex: none; }
.kl-must { color: #fff; background: var(--accent); border-color: var(--accent); }
.kl-must i { background: rgba(255,255,255,.85); }
.kl-key { color: #8a6d2a; background: rgba(176,141,62,.14); border-color: var(--gold); }
.kl-key i { background: var(--gold); }
.kl-ex { color: var(--accent); background: var(--accent-tint); border-color: rgba(196,105,63,.45); }
.kl-ex i { background: var(--accent); }
.kl-cnt { margin-left: auto; color: var(--ink-3); background: none; border: 0; padding-right: 0; }
.kl-fm { color: var(--primary); background: var(--primary-tint); border-color: rgba(62,92,118,.35); }
.kl-fm i { background: var(--primary-2); }
.kl-fmnote { color: var(--ink-3); background: none; border: 0; padding-left: 2px; }

/* 公式卡是「工具」，整块降一档：不加阴影、不悬停浮起、字号略小，
   与考点的赤陶重点卡明显分层，扫视时不会抢走注意力。 */
.sec-fm .formula-card { box-shadow: none; padding: 12px 16px 11px; background: linear-gradient(180deg, #fff, var(--card)); }
.sec-fm .formula-card:hover { transform: none; box-shadow: 0 4px 14px rgba(46,44,38,.07); border-left-color: var(--accent); }
.sec-fm .f-name { font-size: 12.8px; }
.sec-fm .f-tex { font-size: 14.5px; padding: 8px 12px; }
.sec-fm .f-note { font-size: 11.8px; }

/* ---------- ★ 划重点（一条一行，各自独立成块） ---------- */
.kp-list { list-style: none; display: flex; flex-direction: column; gap: 11px; }
.kp-list > li {
  display: flex; flex-direction: column;
  font-size: 13.8px; color: var(--ink-2); line-height: 1.9;
  padding: 14px 16px;
  background: linear-gradient(135deg, rgba(247,233,225,.55), var(--card) 65%);
  border: 1px solid rgba(196,105,63,.18);
  border-radius: 12px;
  transition: transform .15s ease, box-shadow .15s ease, border-color .15s ease;
}
.kp-list > li:hover {
  transform: translateY(-2px);
  border-color: rgba(196,105,63,.42);
  box-shadow: 0 6px 16px rgba(196,105,63,.12);
}
/* 考点手风琴：整行可点，展开才显示公式与例题入口 */
.kp-list > li.kp-open { border-color: rgba(196,105,63,.5); box-shadow: 0 6px 18px rgba(196,105,63,.14); }
.kp-row {
  display: flex; gap: 10px; align-items: flex-start; width: 100%;
  background: none; border: none; padding: 0; font: inherit; color: inherit;
  text-align: left; cursor: pointer;
}
.kp-no {
  flex: none; font-size: 10px; font-weight: 700; color: #fff;
  background: var(--line-2); border-radius: 5px;
  min-width: 22px; height: 20px; padding: 0 4px;
  display: grid; place-items: center; margin-top: 4px;
}
.kp-tag {
  flex: none; font-size: 10px; font-weight: 700;
  border-radius: 4px; padding: 1px 7px; margin-top: 4px;
}
.kp-tag-3 { color: #fff; background: var(--accent); }
.kp-tag-2 { color: #8a6d2a; background: rgba(176,141,62,.14); border: 1px solid var(--gold); }
.kp-tag-ex { color: var(--accent); background: rgba(196,105,63,.13); border: 1px solid rgba(196,105,63,.5); }
.kp-tag-1, .kp-tag-0 { color: var(--ink-3); background: var(--bg-2); border: 1px solid var(--line-2); }
.kp-lv3 { border-color: rgba(196,105,63,.45); background: linear-gradient(135deg, rgba(247,233,225,.8), var(--card) 60%); }
.kp-lv3 .kp-no { background: var(--accent); }
.kp-lv3 .kp-text { font-weight: 650; color: var(--ink); }
.kp-lv2 { border-color: rgba(176,141,62,.4); }
.kp-lv2 .kp-no { background: var(--gold); }
.kp-lv2 .kp-text { font-weight: 560; color: var(--ink-2); }
.kp-lv1, .kp-lv0 { opacity: .78; }
.kp-lv1 .kp-text, .kp-lv0 .kp-text { font-weight: 400; color: var(--ink-3); }
.kp-text { flex: 1; min-width: 0; }
.kp-text :deep(strong) { color: var(--accent); font-weight: 700; }
.kp-text :deep(.katex) { font-size: 1.02em; }
.kp-meta { flex: none; display: flex; align-items: center; gap: 6px; margin-top: 3px; }
.kp-meta-item {
  font-size: 9.5px; padding: 1px 6px; border-radius: 99px;
  color: var(--primary); background: var(--primary-tint); border: 1px solid rgba(62,92,118,.25);
}
.kp-caret { font-size: 15px; line-height: 1.2; color: var(--ink-3); transition: transform .18s ease, color .18s ease; }
.kp-caret.on { transform: rotate(180deg); color: var(--accent); }

/* 考点展开细节：公式 + 例题入口 */
.kp-detail { margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--line-2); display: flex; flex-direction: column; gap: 12px; }
.kp-detail-label { font-size: 11px; font-weight: 700; letter-spacing: .06em; color: var(--ink-3); margin-bottom: 6px; }
.kp-detail-empty { font-size: 12.5px; color: var(--ink-3); }
.kp-fm { display: flex; flex-direction: column; gap: 8px; }
.formula-card-sm { padding: 9px 12px; box-shadow: none; }
.formula-card-sm .f-tex { font-size: 13.5px; }
.kp-exlinks { display: flex; flex-direction: column; gap: 8px; }
.kp-exlink-row { display: flex; flex-wrap: wrap; gap: 8px; }
.kp-exlink {
  border: 1px solid rgba(110,139,94,.45); background: var(--green-tint); color: var(--green);
  font-size: 12px; padding: 3px 10px; border-radius: 99px; transition: all .15s ease;
}
.kp-exlink:hover { background: var(--green); color: #fff; border-color: var(--green); }
.kp-exlink.on { background: var(--green); color: #fff; border-color: var(--green); }
.kp-exlinks .ex-body { margin-top: 2px; }

/* 窄屏「打开目录」按钮（<=960 才显示） */
.toc-open-btn {
  display: none; align-items: center; gap: 7px;
  border: 1px solid var(--primary-2); background: var(--primary-tint); color: var(--primary);
  font-size: 13.5px; font-weight: 650; padding: 8px 16px; border-radius: 99px;
  cursor: pointer; transition: all .15s ease; white-space: nowrap;
}
.toc-open-btn:hover { background: var(--primary); color: #fff; border-color: var(--primary); }
.toc-close {
  display: none; position: absolute; top: 12px; right: 12px; z-index: 2;
  width: 34px; height: 34px; border-radius: 50%;
  border: 1px solid var(--line-2); background: var(--card); color: var(--ink-2);
  font-size: 18px; line-height: 1; cursor: pointer;
}
.toc-close:hover { border-color: var(--accent); color: var(--accent); }
.kp-fm-leftover { margin-top: 12px; }

/* 次要考点折叠 */
.kp-more {
  margin-top: 10px; width: 100%; border: 1px dashed var(--line-2); background: none;
  border-radius: 8px; padding: 7px 14px; font-size: 12px; color: var(--ink-3);
  display: flex; align-items: center; justify-content: center; gap: 8px;
}
.kp-more:hover { border-color: var(--primary-2); color: var(--primary); background: var(--primary-tint); }
.kp-minor { margin-top: 8px; }

/* 知识点内嵌例题：赤陶细线区隔，一眼看出「这条考点怎么用」 */
.kp-ex {
  flex: 0 0 100%; margin-top: 10px; padding: 10px 12px 11px;
  border-left: 2px solid var(--accent); border-radius: 0 8px 8px 0;
  background: linear-gradient(100deg, var(--accent-tint) 0%, transparent 85%);
}
.kpe-q { display: flex; gap: 7px; align-items: flex-start; font-size: 13px; color: var(--ink); line-height: 1.8; }
.kpe-q .kpe-tag, .kpe-a .kpe-tag {
  flex: none; font-size: 10px; padding: 1px 5px; border-radius: 4px; margin-top: 4px;
  color: #fff; background: var(--accent); letter-spacing: .04em;
}
.kpe-a .kpe-tag { background: var(--green); }
.kpe-steps { margin: 7px 0 0 17px; padding: 0; list-style: none; counter-reset: kpes; }
.kpe-steps > li {
  position: relative; padding-left: 20px; font-size: 12.8px; color: var(--ink-2); line-height: 1.85;
  counter-increment: kpes;
}
.kpe-steps > li::before {
  content: counter(kpes); position: absolute; left: 0; top: 4px;
  width: 14px; height: 14px; display: grid; place-items: center; border-radius: 50%;
  font-family: var(--mono); font-size: 9px; color: #fff; background: var(--accent-2, #d8835c);
}
.kpe-why { margin-top: 1px; font-size: 12px; color: var(--ink-3); }
.kpe-a { display: flex; gap: 7px; align-items: flex-start; margin-top: 7px; padding-top: 6px; border-top: 1px dashed var(--line-2); font-size: 12.8px; color: var(--ink); line-height: 1.8; }

.chart-toggle {
  margin-bottom: 10px; border: 1px dashed var(--line-2); background: none; border-radius: 8px;
  padding: 7px 14px; font-size: 12px; color: var(--ink-3); display: inline-flex; align-items: center; gap: 8px;
}
.chart-toggle:hover { border-color: var(--primary-2); color: var(--primary); background: var(--primary-tint); }

/* ===== 高数「方法 · 逐条配例题」 ===== */.mb {
  border: 1px solid var(--line); border-radius: 12px; background: var(--card);
  padding: 12px 16px 14px; margin-bottom: 14px;
}
.mb-head { display: flex; gap: 10px; align-items: flex-start; }
.mb-no {
  font-size: 11px; color: var(--primary); background: var(--primary-tint);
  border-radius: 5px; padding: 2px 7px; flex-shrink: 0; margin-top: 2px;
}
.mb-text { flex: 1; min-width: 0; font-size: 14.2px; line-height: 1.92; color: var(--ink); font-weight: 600; }
.mb-text :deep(.katex) { font-size: 1.02em; }
.mb-ex {
  margin-top: 10px; padding: 10px 13px; border-radius: 9px;
  background: var(--bg); border: 1px solid var(--line);
}
.mb-ex-q { display: flex; gap: 8px; align-items: flex-start; font-size: 13.6px; line-height: 1.85; }
.mb-ex-tag {
  flex-shrink: 0; font-size: 10px; padding: 1px 6px; border-radius: 4px; margin-top: 4px;
  background: var(--primary-tint); color: var(--primary); border: 1px solid var(--line-2);
}
.mb-ex-tag.is-ans { background: var(--green-tint); color: var(--green); }
.mb-steps { margin: 8px 0 0; padding-left: 18px; font-size: 13.2px; line-height: 1.85; }
.mb-steps li { margin-bottom: 5px; }
.mb-steps .ex-why { margin-top: 2px; font-size: 12.2px; }
.mb-ex-a {
  display: flex; gap: 8px; align-items: flex-start; margin-top: 8px;
  font-size: 13.4px; line-height: 1.8; color: var(--ink);
}
.mb-left { margin-top: 6px; padding-top: 12px; border-top: 1px dashed var(--line-2); }
.mb-left-title { font-size: 11.5px; color: var(--ink-3); letter-spacing: .04em; margin-bottom: 8px; }

/* 讲解分块：一屏一个小节，主次一眼分开 */.ex-blocks { display: grid; gap: 10px; }
.ex-block {
  border: 1px solid var(--line); border-radius: 10px;
  padding: 6px 18px 12px; background: var(--card);
}
.ex-block.is-lead { border-left: 3px solid var(--accent); background: linear-gradient(90deg, rgba(196,105,63,.05), transparent 60%); }
.eb-title {
  font-family: var(--serif); font-size: 14px; font-weight: 700; color: var(--primary);
  padding: 10px 0 2px; letter-spacing: .02em;
}
.ex-block.is-lead .eb-title { color: var(--accent); }
.eb-title::before { content: '§ '; opacity: .45; }
.ex-block .lesson-body { font-size: 13.8px; line-height: 1.95; }
.ex-block .lesson-body :deep(h2) { display: none; }
.ex-block .lesson-body :deep(p) { margin: 7px 0; }
.ex-block .lesson-body :deep(> :first-child) { margin-top: 8px; }

/* ---------- Σ 公式卡 ---------- */
.formula-list { display: grid; gap: 12px; }
.formula-card {
  background: var(--card);
  border: 1px solid var(--line);
  border-left: 3px solid var(--primary-2);
  border-radius: 4px 12px 12px 4px; padding: 16px 22px 15px;
  box-shadow: 0 2px 8px rgba(46,44,38,.05);
  transition: transform .16s ease, box-shadow .16s ease, border-color .16s ease;
}
.formula-card:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(46,44,38,.1); border-left-color: var(--accent); }
.f-head { display: flex; align-items: center; gap: 9px; }
.f-no { font-size: 10px; font-weight: 700; color: var(--primary); background: var(--primary-tint); border-radius: 5px; padding: 2px 7px; }
.f-name { font-size: 13.5px; font-weight: 700; color: var(--primary); font-family: var(--serif); }
.f-tex {
  margin-top: 10px; padding: 10px 14px;
  background: var(--bg); border: 1px dashed var(--line-2); border-radius: 8px;
  font-size: 16px; overflow-x: auto; color: var(--ink);
}
.f-tex :deep(.katex-display) { margin: .2em 0; }
.f-tex :deep(.katex) { font-size: 1.06em; }
.f-note { margin-top: 9px; font-size: 12.3px; color: var(--ink-2); line-height: 1.8; display: flex; gap: 7px; align-items: flex-start; }
.f-note-tag { flex: none; font-size: 10px; font-weight: 700; color: var(--gold); border: 1px solid var(--gold); border-radius: 4px; padding: 0 5px; margin-top: 3px; }

/* ---------- ▸ 例题（三段式分色） ---------- */
.ex-body { border: 1px solid var(--line); border-left: 3px solid var(--green); border-radius: 4px 12px 12px 4px; overflow: hidden; background: var(--card); }
/* 题干/步骤/答案都直接挂在卡片下，需要留出与 .ex-head 一致的内边距，
   否则文字会贴到卡片左边缘上。 */
.ex-body > .ex-q { padding: 16px 22px 0; }
.ex-body > .ex-steps { padding: 8px 22px 0; margin: 0; }
.ex-body > .ex-ans { padding: 14px 22px 18px; margin-top: 10px; border-top: 1px dashed var(--line-2); }
.ex-body > .ex-ans .ex-label { margin-right: 6px; }
.ex-seg { padding: 14px 20px; }
.ex-seg + .ex-seg { border-top: 1px dashed var(--line-2); }
.ex-label { display: flex; align-items: center; gap: 7px; font-size: 10px; letter-spacing: .1em; font-weight: 700; color: var(--ink-3); margin-bottom: 8px; }
.ex-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--line-2); }
.ex-q-seg { background: linear-gradient(90deg, var(--primary-tint), transparent 80%); }
.ex-q-seg .ex-label { color: var(--primary); }
.ex-q-seg .ex-dot { background: var(--primary); }
.ex-s-seg .ex-dot { background: var(--gold); }
.ex-a-seg { background: linear-gradient(90deg, var(--green-tint), transparent 80%); }
.ex-a-seg .ex-label { color: var(--green); }
.ex-a-seg .ex-dot { background: var(--green); }
.ex-q { font-size: 14.2px; color: var(--ink); line-height: 1.9; }
.ex-steps { margin: 4px 0 2px 0; font-size: 13.6px; color: var(--ink-2); line-height: 1.95; counter-reset: step; list-style: none; }
.ex-steps li { position: relative; padding-left: 28px; margin-bottom: 6px; }
.ex-steps li::before {
  counter-increment: step; content: counter(step);
  position: absolute; left: 0; top: 4px;
  width: 19px; height: 19px; border-radius: 50%;
  background: var(--gold); color: #fff;
  font-size: 10.5px; display: flex; align-items: center; justify-content: center;
  font-family: var(--mono);
}
.ex-ans { font-size: 13.8px; color: var(--green); font-weight: 600; line-height: 1.9; }
.ex-ans :deep(strong) { color: var(--green); }
.ex-q :deep(strong), .ex-steps :deep(strong) { color: var(--primary); }

/* ---------- ▸ 多例题 + 依据 + 依据跳转（v3） ---------- */
.ex-body.ex-multi { margin-top: 18px; }
.ex-head {
  display: flex; align-items: baseline; gap: 6px;
  padding: 11px 22px;
  background: linear-gradient(90deg, rgba(110,139,94,.13), transparent 75%);
  border-bottom: 1px dashed var(--line-2);
}
.ex-head-no { font-size: 13px; font-weight: 700; color: var(--green); }
.ex-head-kind {
  flex: none; font-size: 9.5px; font-weight: 700; letter-spacing: .08em;
  color: #fff; background: var(--green); border-radius: 4px; padding: 1px 6px;
  transform: translateY(-1px);
}
.ex-head { align-items: center; }
.ex-head-total { font-size: 10.5px; color: var(--ink-3); }
/* 例题卡顶部「所属考点」回跳 chip */
.ex-kp-ref {
  border: 1px dashed rgba(62,92,118,.4); background: var(--primary-tint); color: var(--primary);
  font-size: 11px; line-height: 1.5; padding: 2px 10px; border-radius: 99px;
  max-width: 60%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  transition: all .15s ease;
}
.ex-kp-ref:hover { background: var(--primary); color: #fff; border-color: var(--primary); }
.ex-t { display: block; }
.ex-why {
  display: flex; gap: 7px; align-items: flex-start;
  margin-top: 6px; padding: 6px 11px;
  background: rgba(176,141,62,.09);
  border-left: 2px solid var(--gold);
  border-radius: 0 8px 8px 0;
  font-size: 12.3px; color: var(--ink-2); line-height: 1.85;
}
.why-tag {
  flex: none; font-size: 10px; font-weight: 700; color: var(--gold);
  border: 1px solid var(--gold); border-radius: 4px; padding: 0 5px; margin-top: 3px;
}
.why-text { flex: 1; min-width: 0; }
.why-text :deep(strong) { color: var(--primary); }
.ex-ref {
  display: inline-flex; align-items: center; gap: 4px;
  margin: 7px 0 0 28px; font-size: 11.5px; color: var(--primary-2);
  text-decoration: none; border-bottom: 1px dashed var(--primary-2); padding-bottom: 1px;
}
.ex-ref:hover { color: var(--accent); border-bottom-color: var(--accent); }

/* ---------- 备考问答卡（名词解释/简答/论述） ---------- */
.qa-toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
.qa-toggle-all {
  border: 1px solid var(--line-2); background: var(--card); border-radius: 8px;
  padding: 5px 14px; font-size: 12.5px; color: var(--primary);
  cursor: pointer; font-family: inherit; transition: all .15s ease;
}
.qa-toggle-all:hover { border-color: var(--primary); background: var(--primary-tint); }
.qa-hint { font-size: 11px; color: var(--ink-3); }
.qa-list { display: grid; gap: 8px; }
.qa-item {
  border: 1px solid var(--line); border-radius: 10px;
  background: var(--card); overflow: hidden;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.qa-item.open { border-color: var(--gold); box-shadow: 0 2px 12px rgba(176,141,62,.14); }
.qa-q {
  display: flex; align-items: flex-start; gap: 9px; width: 100%;
  border: 0; background: none; text-align: left;
  padding: 11px 14px; cursor: pointer; font-family: inherit;
  transition: background .15s ease;
}
.qa-q:hover { background: var(--primary-tint); }
.qa-item.open .qa-q { background: rgba(176,141,62,.08); }
.qa-tag {
  flex: none; font-size: 10.5px; font-weight: 700; color: var(--primary);
  background: var(--primary-tint); border: 1px solid var(--primary-2);
  border-radius: 20px; padding: 1px 9px; margin-top: 2px; white-space: nowrap;
}
.qa-item.open .qa-tag { color: var(--gold); background: rgba(176,141,62,.1); border-color: var(--gold); }
.qa-q-text { flex: 1; min-width: 0; font-size: 13.5px; color: var(--ink); line-height: 1.8; font-weight: 600; }
.qa-q-text :deep(p) { margin: 0; }
.qa-caret { flex: none; font-size: 15px; color: var(--gold); margin-top: 1px; line-height: 1.4; }
.qa-a {
  padding: 8px 18px 16px;
  font-size: 13.2px; color: var(--ink-2); line-height: 2.05;
  border-top: 1px dashed var(--line-2);
  background: linear-gradient(180deg, rgba(176,141,62,.05), transparent 55%);
}
.qa-a :deep(p) { margin: 9px 0; }
.qa-a :deep(strong) { color: var(--accent); font-weight: 650; }
.qa-a :deep(h3), .qa-a :deep(h4) { font-size: 14px; color: var(--ink); margin: 14px 0 6px; }
.qa-a :deep(li) { margin: 5px 0; }
.qa-a :deep(table) { border-collapse: collapse; margin: 10px 0; width: 100%; font-size: 12.5px; }
.qa-a :deep(th), .qa-a :deep(td) { border: 1px solid var(--line); padding: 6px 10px; text-align: left; }
.qa-a :deep(th) { background: var(--primary-tint); color: var(--primary); }
.qa-a :deep(.katex) { font-size: 1.02em; }

/* ---------- 冲刺章节（review）视图 ---------- */
.toc-ch.is-review .toc-ch-title {
  background: linear-gradient(90deg, var(--accent-tint), transparent 85%);
  color: var(--accent);
}
.toc-ch.is-review .toc-ch-no { background: var(--accent); }
.toc-ch-badge {
  flex: none; margin-left: auto;
  font-size: 9.5px; font-weight: 700; letter-spacing: .12em;
  color: #fff; border-radius: 4px; padding: 1px 7px;
}
.toc-ch-badge.b-review { background: var(--accent); }
.toc-ch-badge.b-lecture { background: var(--primary-2); }
.toc-ch-badge.b-drills { background: var(--gold); }
.chip-section { color: #fff; background: linear-gradient(135deg, var(--accent), #a2542f); border-color: var(--accent); }
.chip-review { color: #fff; background: linear-gradient(135deg, var(--accent), #a2542f); border-color: var(--accent); }

/* ---------- ▤ 图表 ---------- */
.chart-caption {
  display: flex; gap: 10px; align-items: flex-start;
  background: var(--primary-tint); border: 1px solid rgba(62,92,118,.16);
  border-radius: 10px; padding: 10px 14px; margin-bottom: 12px;
}
.cap-badge { flex: none; font-size: 10.5px; font-weight: 700; color: #fff; background: var(--primary); border-radius: 5px; padding: 2px 8px; margin-top: 2px; }
.chart-caption p { font-size: 12.8px; color: var(--ink-2); line-height: 1.75; }
.chart {
  height: 380px; width: 100%;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--card);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.6), 0 2px 10px rgba(46,44,38,.05);
}
.chart-tip { font-size: 11.5px; color: var(--ink-3); margin-top: 9px; display: flex; align-items: center; gap: 7px; }
.chart-tip::before { content: '🖐'; }

/* ---------- ▤ 讲解块 ---------- */
.lesson-body { font-size: 14.5px; line-height: 2.05; color: var(--ink-2); }
.lesson-body :deep(h2) {
  font-family: var(--serif); font-size: 17.5px; color: var(--ink); margin: 26px 0 10px;
  padding-left: 12px; border-left: 3px solid var(--primary-2); line-height: 1.4;
}
.lesson-body :deep(h3) { font-size: 15.5px; color: var(--ink); margin: 18px 0 8px; }
.lesson-body :deep(p) { margin: 10px 0; }
.lesson-body :deep(strong) { color: var(--primary); font-weight: 650; }
.lesson-body :deep(table) {
  border-collapse: collapse; margin: 14px 0; width: 100%; font-size: 13px;
  border-radius: 10px; overflow: hidden; box-shadow: 0 1px 6px rgba(46,44,38,.06);
}
.lesson-body :deep(th), .lesson-body :deep(td) { border: 1px solid var(--line); padding: 8px 12px; text-align: left; }
.lesson-body :deep(th) { background: var(--primary-tint); color: var(--primary); font-weight: 600; }
.lesson-body :deep(tr:nth-child(even) td) { background: rgba(62,92,118,.03); }
.lesson-body :deep(blockquote) {
  border-left: 3px solid var(--gold); background: #f8f4e8;
  padding: 10px 15px; border-radius: 0 10px 10px 0; margin: 12px 0; color: var(--ink-2);
}
.lesson-body :deep(code) { background: var(--bg-2); padding: 1px 6px; border-radius: 5px; font-family: var(--mono); font-size: 12.5px; color: var(--accent); }
.lesson-body :deep(.katex) { font-size: 1.05em; }

/* 正文/考点/问答里的站内跳转链接 → /subject/...?l=lessonId */
.lesson-body :deep(a), .kp-text :deep(a), .qa-a :deep(a), .why-text :deep(a), .ex-t :deep(a) {
  color: var(--primary-2); font-weight: 600; text-decoration: none;
  border-bottom: 1px dashed var(--primary-2); padding-bottom: 1px;
}
.lesson-body :deep(a:hover), .kp-text :deep(a:hover), .qa-a :deep(a:hover), .why-text :deep(a:hover), .ex-t :deep(a:hover) {
  color: var(--accent); border-bottom-color: var(--accent);
}

/* ---------- ▤ 名词（一条一行，不并排） ---------- */
.term-list { display: flex; flex-direction: column; gap: 0; }
.term { border-bottom: 1px dashed var(--line-2); padding: 0 4px; border-radius: 8px; transition: background .15s ease; }
.term:last-child { border-bottom: none; }
.term.open { background: rgba(176,141,62,.06); }
.term-row {
  display: flex; align-items: center; gap: 10px; width: 100%;
  background: none; border: none; padding: 11px 4px; font: inherit; color: inherit;
  text-align: left; cursor: pointer;
}
.term-no { flex: none; font-size: 10px; color: var(--gold); font-weight: 700; margin-top: 2px; }
.term-name { flex: 1; min-width: 0; color: var(--primary); font-size: 13.2px; }
.term-caret { flex: none; font-size: 14px; color: var(--ink-3); transition: transform .18s ease, color .18s ease; }
.term-caret.on { transform: rotate(180deg); color: var(--gold); }
.term-def { padding: 0 4px 13px 42px; color: var(--ink-2); line-height: 1.85; font-size: 12.8px; }

/* ---------- 翻页 ---------- */
.pager {
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 14px;
  margin-top: 32px; border-top: 2px solid var(--line); padding-top: 20px;
}
.pg-btn {
  display: flex; align-items: center; gap: 10px;
  border: 1px solid var(--line-2); background: var(--card); border-radius: 12px;
  padding: 10px 14px; font-size: 13px; color: var(--primary);
  transition: all .16s ease; box-shadow: 0 1px 4px rgba(46,44,38,.06);
  text-align: left; min-width: 0;
}
.pg-next { justify-content: flex-end; text-align: right; }
.pg-btn:hover:not(:disabled) { border-color: var(--primary); background: var(--primary-tint); transform: translateY(-2px); box-shadow: 0 6px 16px rgba(46,44,38,.1); }
.pg-btn:disabled { opacity: .42; cursor: default; }
.pg-arrow { font-size: 17px; flex: none; color: var(--primary-2); }
.pg-copy { min-width: 0; display: flex; flex-direction: column; }
.pg-copy small { font-size: 10px; color: var(--ink-3); letter-spacing: .08em; }
.pg-copy b { font-size: 12.8px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 210px; }
.pg-center { display: flex; flex-direction: column; align-items: center; gap: 5px; min-width: 92px; }
.pg-frac { font-size: 12.5px; font-weight: 700; color: var(--primary); }
.pg-bar { width: 88px; height: 5px; background: var(--bg-2); border-radius: 4px; overflow: hidden; }
.pg-bar i { display: block; height: 100%; background: linear-gradient(90deg, var(--primary), var(--accent)); border-radius: 4px; transition: width .35s ease; }
.pg-pct { font-size: 10px; color: var(--ink-3); }

.empty { padding: 60px; text-align: center; color: var(--ink-3); }

/* 键盘可达性 */
.subject-page a:focus-visible, .subject-page button:focus-visible {
  outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 6px;
}

/* ---------- 窄屏目录开关与遮罩 ---------- */
.toc-fab {
  display: none; position: fixed; right: 18px; bottom: 18px; z-index: 60;
  border: 0; border-radius: 24px; padding: 11px 20px;
  background: linear-gradient(135deg, var(--primary), var(--primary-2)); color: #fff; font-size: 13.5px;
  box-shadow: 0 8px 20px rgba(62, 92, 118, .4);
}
.toc-mask { display: none; }

@media (max-width: 960px) {
  .sp-layout { grid-template-columns: 1fr; gap: 12px; padding-top: 16px; }
  .toc {
    position: fixed; left: 0; top: 0; bottom: 0; z-index: 70; width: 300px;
    max-height: none; border-radius: 0; transform: translateX(-105%);
    transition: transform .25s ease;
  }
  .toc.open { transform: none; }
  .toc-head { padding-right: 44px; }
  .toc-close { display: grid; place-items: center; }
  .toc-open-btn { display: inline-flex; }
  .toc-mask { display: block; position: fixed; inset: 0; z-index: 65; background: rgba(30,30,25,.35); }
  .toc-fab { display: block; }
  .term-list { grid-template-columns: 1fr; }
  .sp-actions { display: none; }
}

/* 手机适配 */
@media (max-width: 640px) {
  .sp-head-inner { padding-top: 20px; padding-bottom: 20px; }
  .sp-title { font-size: 22px; }
  .sp-monogram { width: 36px; height: 36px; font-size: 19px; }
  .sp-tag { display: none; }
  .sp-book { font-size: 11px; }
  .lesson { padding: 22px 18px 26px; border-radius: 14px; }
  .lesson-title { font-size: 22px; }
  .lesson-summary { font-size: 13px; padding: 8px 12px; }
  .lesson-body { font-size: 14px; }
  .sec { margin-top: 24px; padding-top: 20px; }
  .chart { height: 300px; border-radius: 12px; }
  .chart-caption { flex-direction: column; gap: 6px; }
  .kp-list li { padding: 10px 12px; }
  .kp-list li { font-size: 13px; }
  /* 窄屏：考点序号/标签一行，公式数与箭头折到第二行，避免把文字挤成一条缝 */
  .kp-row { flex-wrap: wrap; row-gap: 2px; }
  .kp-meta { width: 100%; padding-left: 30px; margin-top: 2px; }
  .formula-card { padding: 12px 14px; }
  .ex-head { padding: 9px 14px; flex-wrap: wrap; row-gap: 4px; }
  .ex-kp-ref { max-width: 100%; }
  .ex-body > .ex-q { padding: 12px 14px 0; }
  .ex-body > .ex-steps { padding: 6px 14px 0; }
  .ex-body > .ex-ans { padding: 10px 14px 14px; }
  .ex-seg { padding: 12px 14px; }
  .qa-q { padding: 10px 12px; }
  .qa-a { padding: 6px 14px 14px; }
  .bq-card { padding: 14px 16px; }
  .bq-head { gap: 9px; }
  .term-row { padding: 10px 2px; }
  .term-def { padding-left: 34px; }
  .pq-head { padding: 10px 12px; }
  .pq-body { padding: 2px 12px 12px; }
  .pq-kp-text { max-width: 46vw; }
  .pq-toolbar { flex-direction: column; align-items: flex-start; gap: 6px; }
  .toc-fab { right: 14px; bottom: calc(14px + env(safe-area-inset-bottom)); max-width: 78vw; }
  /* 目录抽屉：手机上加宽到接近整屏、全高显示，标题与条目都放大到好按的尺寸 */
  .toc {
    width: min(88vw, 344px); height: 100dvh;
    padding: calc(14px + env(safe-area-inset-top)) 14px calc(18px + env(safe-area-inset-bottom));
  }
  .toc-head { margin-bottom: 16px; }
  .toc-close {
    top: calc(12px + env(safe-area-inset-top)); right: 12px;
    width: 42px; height: 42px; font-size: 22px;
  }
  .toc-group-wrap { margin-bottom: 4px; }
  .toc-group { padding: 13px 10px 9px; font-size: 12.5px; gap: 9px; }
  .tg-arrow { width: 14px; font-size: 11px; }
  .toc-lesson { padding: 12px 10px; font-size: 14.5px; min-height: 46px; gap: 10px; }
  .tl-no { font-size: 11px; width: 22px; }
  .read-mark { font-size: 14px; }
  .chapter-guide { padding: 13px 14px; }
  .cguide-title { font-size: 14px; }
  .cguide-stats { width: 100%; margin-left: 0; }
  .pager { grid-template-columns: 1fr 1fr; gap: 10px; }
  .pg-center { grid-column: 1 / -1; order: -1; flex-direction: row; justify-content: center; gap: 10px; }
  .pg-bar { width: 120px; }
  .pg-copy b { max-width: 120px; }
  .pg-btn { padding: 9px 11px; }
}

/* ---------- 章级单元新增 ---------- */
.ex-blocks { display: flex; flex-direction: column; gap: 14px; }
.eb-sub {
  font-family: var(--serif); font-size: 13.5px; font-weight: 700;
  color: var(--primary); margin: 14px 0 6px; padding-left: 9px;
  border-left: 2px solid var(--accent);
}
.kpe-t { font-size: 13px; line-height: 1.85; color: var(--ink); }
.kpe-t :deep(.katex) { font-size: 1.02em; }
.qa-toolbar {
  display: flex; align-items: center; gap: 12px; margin-bottom: 10px;
}
.qa-toggle-all {
  border: 1px dashed var(--line-2); background: var(--card); border-radius: 8px;
  padding: 5px 12px; font-size: 12px; color: var(--primary); cursor: pointer;
  transition: all .16s ease;
}
.qa-toggle-all:hover { border-color: var(--primary); background: var(--primary-tint); }
.qa-hint { font-size: 11px; color: var(--ink-3); }
.chart-wrap { display: flex; flex-direction: column; gap: 16px; margin-top: 12px; }
.chart-block { border: 1px solid var(--line-2); border-radius: 12px; padding: 12px; background: var(--card); }
.chart-block .chart { width: 100%; height: 340px; }
.final-card { border-left: 3px solid var(--accent); }
/* 题卡是主内容，紧贴标题；考点/公式清单退到下方并默认收起 */
.final-card > .pq-list { margin: 12px 4px 0; }
/* ---------- 期末逐题卡（卡片中的卡片：内含相似例题 ExampleCard） ---------- */
.pq-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 2px 2px 10px; }
.pq-hint { font-size: 12px; color: var(--ink-3); line-height: 1.7; }
.pq-all {
  flex: none; font-family: inherit; font-size: 12px; cursor: pointer;
  border: 1px solid var(--accent); color: var(--accent); background: var(--card);
  border-radius: 99px; padding: 5px 12px; transition: all .15s ease;
}
.pq-all:hover { background: var(--accent); color: #fff; }
.pq-list { display: flex; flex-direction: column; gap: 10px; }
.pq-card {
  border: 1px solid var(--line); border-left: 3px solid var(--accent);
  border-radius: 6px; background: var(--bg); overflow: hidden;
  transition: border-color .15s ease, background .15s ease;
}
.pq-card.open { border-left-color: var(--green); background: var(--card); }
.pq-head {
  display: flex; align-items: flex-start; gap: 10px; width: 100%;
  padding: 11px 14px; border: 0; background: none; cursor: pointer; text-align: left;
  font-family: inherit; font-size: 13.6px; color: var(--ink); line-height: 1.85;
}
.pq-head:hover { background: rgba(196, 105, 63, .06); }
.pq-no {
  flex: none; margin-top: 4px; padding: 2px 7px; border-radius: 4px;
  font-size: 12px; font-weight: 700; letter-spacing: .03em; color: #fff; background: var(--accent);
}
.pq-q { flex: 1; min-width: 0; }
.pq-q :deep(strong) { color: var(--primary); }
.pq-caret { flex: none; margin-top: 3px; font-size: 14px; color: var(--ink-3); }
.pq-body { padding: 2px 14px 14px; border-top: 1px dashed var(--line-2); }
.pq-kps { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 10px 0 4px; }
.pq-label {
  flex: none; padding: 2px 6px; border: 1px solid var(--accent); border-radius: 4px;
  font-size: 10px; font-weight: 700; letter-spacing: .08em; color: var(--accent);
}
.pq-kp {
  display: inline-flex; align-items: baseline; gap: 6px; max-width: 100%;
  padding: 3px 11px; border: 1px dashed rgba(62, 92, 118, .4); border-radius: 99px;
  background: var(--primary-tint); color: var(--primary);
  font-family: inherit; font-size: 11.5px; line-height: 1.6; text-align: left;
  cursor: pointer; transition: all .15s ease;
}
.pq-kp:hover { background: var(--primary); color: #fff; border-color: var(--primary); }
.pq-kp-no { flex: none; font-size: 10.5px; font-weight: 700; opacity: .85; }
.pq-kp-text { max-width: 52vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pq-body .ex-steps { padding: 6px 0 0; margin: 0; }
.pq-body .ex-ans { padding: 10px 0 0; margin-top: 8px; border-top: 1px dashed var(--line-2); }
.pq-sim { margin-top: 14px; }
.pq-sim-label { margin-bottom: 6px; font-size: 11px; font-weight: 700; letter-spacing: .05em; color: var(--green); }
.pq-sim-empty { margin-top: 12px; font-size: 12px; color: var(--ink-3); }
.pq-sim-jump {
  margin-left: 8px; font-size: 11px; color: var(--primary-2);
  text-decoration: none; border-bottom: 1px dashed var(--primary-2);
}
.pq-sim-jump:hover { color: var(--accent); border-bottom-color: var(--accent); }
/* 考点/公式清单退到题卡下方，默认收起；次要考点再收一层，避免排列过挤 */
.final-more { margin: 14px 4px 0; border-top: 1px dashed var(--line-2); padding-top: 10px; }
.final-more-btn {
  display: inline-flex; align-items: center; gap: 8px;
  border: 1px dashed var(--line-2); background: var(--card); border-radius: 99px;
  padding: 5px 12px; font-family: inherit; font-size: 12px; color: var(--ink-2);
  cursor: pointer; transition: all .15s ease;
}
.final-more-btn:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-tint); }
.final-more-cnt { font-size: 11px; color: var(--ink-3); }
.final-more-body { margin-top: 10px; display: flex; flex-direction: column; gap: 12px; }
.final-minor-btn {
  align-self: flex-start; border: 0; background: none; padding: 2px 4px;
  font-family: inherit; font-size: 11.5px; color: var(--ink-3); cursor: pointer;
  border-bottom: 1px dashed var(--line-2);
}
.final-minor-btn:hover { color: var(--accent); }
.kp-minor-list li { opacity: .8; }
.final-card .kp-list { margin-top: 0; }
/* 期末复习是「必背清单」，不该再用次要考点的 0.78 透明度把它压灰 */
.final-card .kp-list li { opacity: 1; }
.final-card .kp-list li.kp-lv1, .final-card .kp-list li.kp-lv0 { border-color: var(--line); }
.final-card .kp-list li.kp-lv1 .kp-no, .final-card .kp-list li.kp-lv0 .kp-no { background: var(--line-2); }
.final-card .final-fm .formula-card { padding: 11px 14px 10px; }
.final-fm { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
.ex-blocks .lesson-body :deep(h2), .ex-blocks .lesson-body :deep(h3) { display: none; }

/* ---------- 大题卡（一道大题一张卡） ---------- */
.bq-list { display: flex; flex-direction: column; gap: 16px; }
.bq-card {
  border: 1px solid var(--line-2);
  border-left: 3px solid var(--accent);
  border-radius: 12px;
  padding: 18px 22px 16px;
  background: var(--card);
  box-shadow: 0 2px 10px rgba(46,44,38,.045);
}
.bq-head { display: flex; gap: 12px; align-items: flex-start; }
.bq-no {
  flex: none; width: 30px; height: 30px; border-radius: 9px;
  display: grid; place-items: center;
  background: var(--accent); color: #fff;
  font-size: 12px; font-weight: 700;
  box-shadow: 0 3px 9px rgba(196, 105, 63, .28);
}
.bq-qwrap { min-width: 0; }
.bq-q { font-family: var(--serif); font-size: 15.5px; font-weight: 700; color: var(--ink); line-height: 1.55; }
.bq-exam {
  display: inline-block; margin-top: 5px;
  font-size: 11px; color: var(--accent);
  background: var(--accent-tint, rgba(196,105,63,.10));
  border: 1px solid rgba(196, 105, 63, .35);
  border-radius: 5px; padding: 1px 7px;
}
.bq-block { margin-top: 14px; }
.bq-label {
  display: flex; align-items: center; gap: 6px;
  font-size: 12px; font-weight: 600; color: var(--ink-2);
  letter-spacing: .02em; margin-bottom: 7px;
}
.bq-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--accent); flex: none; }
.bq-terms { display: flex; flex-direction: column; gap: 6px; }
.bq-terms > li {
  font-size: 13px; line-height: 1.75; color: var(--ink-2);
  padding-left: 10px; border-left: 2px solid var(--line-2);
}
.bq-terms > li b { color: var(--ink); font-weight: 600; margin-right: 6px; }
.bq-points { display: flex; flex-direction: column; gap: 7px; counter-reset: bqp; }
.bq-points > li {
  position: relative; padding-left: 22px;
  font-size: 13.5px; line-height: 1.85; color: var(--ink-2);
  counter-increment: bqp;
}
.bq-points > li::before {
  content: counter(bqp);
  position: absolute; left: 0; top: 3px;
  width: 15px; height: 15px; border-radius: 50%;
  display: grid; place-items: center;
  background: var(--primary-tint); color: var(--primary);
  font-size: 9.5px; font-weight: 700; font-family: var(--mono);
}
.bq-phrasing { display: flex; flex-direction: column; gap: 6px; counter-reset: bqf; }
.bq-phrasing > li {
  position: relative; padding-left: 22px;
  font-size: 13px; line-height: 1.8; color: var(--ink-2);
  counter-increment: bqf;
}
.bq-phrasing > li::before {
  content: '句' counter(bqf);
  position: absolute; left: 0; top: 4px;
  font-size: 9.5px; font-weight: 700; color: var(--accent); font-family: var(--mono);
}
.bq-toggle {
  margin-top: 14px; width: 100%;
  border: 1px dashed var(--line-2); border-radius: 8px;
  background: transparent; padding: 7px 12px;
  font-size: 12.5px; color: var(--primary); cursor: pointer;
  font-family: inherit; transition: all .16s ease;
}
.bq-toggle:hover { border-color: var(--primary); background: var(--primary-tint); }
.bq-answer {
  margin-top: 12px; padding: 14px 16px;
  border-radius: 10px;
  background: linear-gradient(180deg, rgba(62,92,118,.035), transparent 40%);
  border: 1px solid var(--line-2);
  font-size: 13.5px; line-height: 1.95; color: var(--ink-2);
}
.bq-answer :deep(strong) { color: var(--ink); }
.bq-answer :deep(p) { margin: 0 0 9px; }
.bq-answer :deep(p:last-child) { margin-bottom: 0; }
</style>

<style scoped>
/* =========================================================
   笔记感 · 轻量结构层
   配色、纸纹、卡片、渐变等「原来的风格」全部沿用全局系统；
   这里只做 Markdown 笔记式的收敛：序号/步骤号改等宽数字，
   等级标签改纯文字，减少胶囊与色块，让正文更像一份讲义。
   ========================================================= */

/* 考点序号：灰色等宽数字，去掉小药丸底 */
.kp-no {
  background: none; color: var(--ink-3); border-radius: 0;
  min-width: 24px; height: auto; padding: 0; margin-top: 3px;
  font-family: var(--mono); font-size: 11px;
}
/* 考点等级标签：只留彩色文字 */
.kp-tag { background: none; border: 0; border-radius: 0; padding: 0; margin-top: 3px; }
.kp-tag-3 { color: var(--accent); }
.kp-tag-2 { color: #8a6d2a; }
.kp-tag-ex { color: var(--accent); }
.kp-tag-1, .kp-tag-0 { color: var(--ink-3); }
.kp-meta-item { background: none; border: 0; padding: 0; color: var(--primary); font-weight: 600; }

/* 公式编号与注脚标签：纯文字 */
.f-no { background: none; border-radius: 0; padding: 0; color: var(--ink-3); font-family: var(--mono); }
.f-note-tag { background: none; border: 0; padding: 0 4px 0 0; color: var(--gold); margin-top: 0; }

/* 例题步骤：Markdown 有序列表数字 */
.ex-steps li::before {
  background: none; color: var(--ink-3); width: auto; height: auto;
  font-size: 11px; top: 4px; font-weight: 500;
}
.kpe-steps > li::before {
  background: none; color: var(--ink-3); width: auto; height: auto;
  font-size: 10px; top: 4px; font-weight: 500;
}

/* 名词编号等宽 */
.term-no { font-family: var(--mono); }

/* 讲解小节标题：底部发丝线，更像 Markdown 的 ## 小节 */
.lesson-body :deep(h2) {
  padding-left: 0; border-left: 0;
  border-bottom: 1px solid var(--line); padding-bottom: 6px;
}

/* 期末大卡内部沿用同一套序号/标签规则（旧规则优先级更高，需同优先级再压一次） */
.final-card .kp-list > li .kp-no { background: none; min-width: 24px; height: auto; padding: 0; }
.final-card .kp-list > li .kp-tag { background: none; border: 0; padding: 0; }
.final-card .kp-list > li .kp-meta-item { background: none; border: 0; padding: 0; }

/* 手机适配：只动字号与缩进，不动配色 */
@media (max-width: 640px) {
  .kp-no { min-width: 20px; font-size: 10px; }
  .term-def { padding-left: 28px; }
}
</style>
