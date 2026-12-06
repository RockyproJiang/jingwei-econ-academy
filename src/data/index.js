/**
 * 数据注册表
 * ==========
 * 学科数据由 src/data/<id>.js 提供（内容较多时拆分为
 * <id>-part1.js / <id>-part2.js / <id>-review.js / <id>-chapters.js
 * 由 <id>.js 汇总），统一走本注册表。
 *
 * 新增学科只需两步：
 *   1) 在 src/data/ 下新建 <id>.js（导出 subject 对象，见下方结构说明）
 *   2) 在下方 SUBJECTS 数组里加一行 import + 一个元素
 * 导航栏、首页分组、统计、跨学科跳转都会自动跟上，不需要改任何组件。
 *
 * subject 必填元信息：
 *   id        唯一标识，同时是路由参数
 *   name      全称（高等数学B1）
 *   short     导航栏用短名（高数B1）
 *   major     所属专业（金融科技）
 *   grade     年级学期（大一上 / 大一下 / 大二上）
 *   order     排序权重，数字小的在前
 *   hasDrills 是否有习题（用于标识与目录徽章）
 *   hasFinal  是否有期末复习
 *   icon/color/tagline/intro/book  展示用
 *   chapters  [{ title, type?, lessons: [...] }]
 *             type: 'lecture'(默认) | 'drills'(习题) | 'final'(期末复习)
 *
 * lesson 数据结构（划重点/公式/名词/例题/图表/测验/备考问答全部数据驱动）：
 * {
 *   id, title,
 *   level: 'core' | 'key' | 'extended',       // 核心 / 重点 / 拓展
 *   summary: '本课要点概述',
 *   keyPoints: ['★★★ 考点：……'],              // 划重点
 *   explanation: 'Markdown 详解，支持 $LaTeX$ 行内公式与 $$块$$',
 *   formulas: [ { name, tex, note } ],         // 本节公式卡
 *   terms: [ { term, def } ],                  // 专有名词
 *   example: { question, steps, answer },      // 计算例题（可空，单题）
 *   examples: [ { question, steps, answer } ], // 多题版（优先于 example）
 *     // steps 每项：'字符串步骤' 或 { t: '做什么', d: '依据', ref: 'lessonId' }
 *     // ref 指向任意学科的 lesson id，渲染为可点击跳转
 *   qa: [ { tag, q, a } ],                     // 备考问答卡（名词解释/简答/论述，可空）
 *   chart: { title, option },                  // ECharts 交互图（可空）
 *   quiz: [ { q, options:[4], answer, explain } ],
 * }
 */
import calb1 from './calb1.js'
import calb2 from './calb2.js'
import linear from './linear.js'
import macro from './macro.js'
import accounting from './accounting.js'
import centralbank from './centralbank.js'
import finance from './finance.js'

/** 全部学科。新增科目只需在这里追加，组件一律从这里取，不写死数量。 */
const REGISTRY = [calb1, calb2, linear, macro, accounting, centralbank, finance]

/** 按 order 排序后的学科列表（导航/首页/统计统一用它） */
export const SUBJECTS = [...REGISTRY].sort((a, b) => (a.order || 99) - (b.order || 99))

/** 兼容旧引用：数学类 / 经管类分组（按 major 或显式 subjectKind 判断） */
export const MATH_SUBJECTS = SUBJECTS.filter((s) => s.kind === 'math')
export const ECON_SUBJECTS = SUBJECTS.filter((s) => s.kind !== 'math')

export const getSubject = (id) => SUBJECTS.find((s) => s.id === id)

export function allLessons(subject) {
  return subject.chapters.flatMap((c) => c.lessons.map((l) => ({ ...l, chapter: c.title })))
}

/** 全站 lesson 索引：lessonId -> 所属学科 id（跨学科跳转用） */
export const LESSON_OWNER = (() => {
  const map = {}
  for (const s of SUBJECTS) {
    for (const c of s.chapters) {
      for (const l of c.lessons) map[l.id] = { subjectId: s.id, chapterType: c.type || null }
    }
  }
  return map
})()

export function subjectStats(subject) {
  const lessons = allLessons(subject)
  return {
    chapters: subject.chapters.length,
    lessons: lessons.length,
    formulas: lessons.reduce((s, l) => s + (l.formulas?.length || 0), 0),
    terms: lessons.reduce((s, l) => s + (l.terms?.length || 0), 0),
    quiz: lessons.reduce((s, l) => s + (l.quiz?.length || 0), 0),
    keyPoints: lessons.reduce((s, l) => s + (l.keyPoints?.length || 0), 0),
    qa: lessons.reduce((s, l) => s + (l.qa?.length || 0), 0),
    examples: lessons.reduce((s, l) => s + (l.examples?.length || (l.example ? 1 : 0)), 0),
  }
}
