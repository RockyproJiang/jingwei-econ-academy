/**
 * 数据校验：node scripts/validate-data.mjs
 * 检查七门学科数据的结构完整性（id 唯一、必填字段、quiz 格式、公式/名词数量、
 * 备考问答 qa、多例题 examples、步骤 ref 跳转、review 章节）
 */
import { SUBJECTS, allLessons } from '../src/data/index.js'

let errors = 0
const seen = new Set()

const allIds = new Set()
for (const s of SUBJECTS) {
  for (const l of allLessons(s)) allIds.add(l.id)
}

for (const s of SUBJECTS) {
  const lessons = allLessons(s)
  /* lessonId -> 章节类型（决定名词是否必需：数学正课/习题不放名词解释，
     名词统一由最后的期末复习单元承担） */
  const typeOf = {}
  for (const c of s.chapters) for (const l of c.lessons) typeOf[l.id] = c.type || 'lecture'
  if (!s.chapters.length) {
    console.log(`⚠  ${s.name}: 暂无章节（内容未生成）`)
    continue
  }
  for (const c of s.chapters) {
    if (c.type && !['review', 'final', 'lecture', 'drills'].includes(c.type)) { console.log(`✗ ${s.id} 章节 ${c.id} type 非法: ${c.type}`); errors++ }
  }
  for (const l of lessons) {
    if (seen.has(l.id)) { console.log(`✗ id 重复: ${l.id}`); errors++ }
    seen.add(l.id)
    if (!l.title) { console.log(`✗ ${l.id} 缺标题`); errors++ }
    if (!['core', 'key', 'extended'].includes(l.level)) { console.log(`✗ ${l.id} level 非法: ${l.level}`); errors++ }
    /* 刷题课（带 lesson.practice）自成一体；期末/冲刺容器章只承载入口，
       讲解与名词分别在刷题助手或各正课里，均不做强制 */
    const isPractice = !!l.practice
    const isReviewContainer = ['review', 'final'].includes(typeOf[l.id])
    if (!l.explanation && !isPractice && !isReviewContainer) { console.log(`✗ ${l.id} 缺讲解`); errors++ }
    if (!l.summary) { console.log(`✗ ${l.id} 缺 summary`); errors++ }
    if (!l.keyPoints?.length) { console.log(`✗ ${l.id} 缺划重点`); errors++ }
    if (!l.terms?.length && !isPractice && !isReviewContainer && !(s.kind === 'math' && ['lecture', 'drills'].includes(typeOf[l.id]))) { console.log(`✗ ${l.id} 缺名词`); errors++ }
    for (const [i, q] of (l.quiz || []).entries()) {
      if (!q.q || !Array.isArray(q.options) || q.options.length !== 4) { console.log(`✗ ${l.id} quiz#${i} 格式错`); errors++ }
      if (!(q.answer >= 0 && q.answer <= 3)) { console.log(`✗ ${l.id} quiz#${i} answer 越界`); errors++ }
      if (!q.explain) { console.log(`✗ ${l.id} quiz#${i} 缺解析`); errors++ }
    }
    for (const [i, f] of (l.formulas || []).entries()) {
      if (!f.name || !f.tex) { console.log(`✗ ${l.id} formula#${i} 缺 name/tex`); errors++ }
    }
    // v3 新增：多例题 / 步骤依据 / 备考问答
    const examples = Array.isArray(l.examples) && l.examples.length ? l.examples : (l.example ? [l.example] : [])
    for (const [i, ex] of examples.entries()) {
      if (!ex.question) { console.log(`✗ ${l.id} example#${i} 缺题干`); errors++ }
      for (const [j, st] of (ex.steps || []).entries()) {
        if (typeof st === 'string') continue
        if (!st || !st.t) { console.log(`✗ ${l.id} example#${i} step#${j} 缺 t`); errors++ }
        if (st.ref && !allIds.has(st.ref)) { console.log(`✗ ${l.id} example#${i} step#${j} ref 悬空: ${st.ref}`); errors++ }
      }
    }
    for (const [i, qa] of (l.qa || []).entries()) {
      if (!qa.q || !qa.a) { console.log(`✗ ${l.id} qa#${i} 缺 q/a`); errors++ }
    }
  }
  const st = {
    chapters: s.chapters.length, lessons: lessons.length,
    keyPoints: lessons.reduce((a, l) => a + (l.keyPoints?.length || 0), 0),
    formulas: lessons.reduce((a, l) => a + (l.formulas?.length || 0), 0),
    terms: lessons.reduce((a, l) => a + (l.terms?.length || 0), 0),
    quiz: lessons.reduce((a, l) => a + (l.quiz?.length || 0), 0),
    examples: lessons.reduce((a, l) => a + (l.examples?.length || (l.example ? 1 : 0)), 0),
    qa: lessons.reduce((a, l) => a + (l.qa?.length || 0), 0),
    charts: lessons.filter((l) => l.chart).length,
    review: s.chapters.filter((c) => c.type === 'review' || c.type === 'final').length,
  }
  console.log(`✓ ${s.name.padEnd(8)} 章 ${String(st.chapters).padStart(3)} | 知识点 ${String(st.lessons).padStart(4)} | 考点 ${String(st.keyPoints).padStart(4)} | 公式 ${String(st.formulas).padStart(4)} | 名词 ${String(st.terms).padStart(4)} | 测验 ${String(st.quiz).padStart(4)} | 例题 ${String(st.examples).padStart(3)} | 备考卡 ${String(st.qa).padStart(3)} | 冲刺章 ${st.review} | 图表 ${st.charts}`)
}

console.log(errors ? `\n✗ 共 ${errors} 个错误` : '\n全部校验通过 ✓')
process.exit(errors ? 1 : 0)
