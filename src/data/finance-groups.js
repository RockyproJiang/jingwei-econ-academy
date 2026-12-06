/**
 * 财政学 —— 按课件讲次合并的专题分组
 * ============================================================
 * 原始数据：finance-part1 / finance-part2 / finance-extra（教材 18 章）。
 * 学校课件实际讲次为 14 讲（第1章 公共财政与公共财政思想 … 第14章 国际财政），
 * 这里把 18 个教材章节按课件讲次归并为 5 个专题：
 *
 *   专题一 公共财政基础与财政职能   ← 课件第1–2章（f-c01/c02/c03）
 *   专题二 财政支出                 ← 课件第3–6章（f-c04/c05/c06/c07）
 *   专题三 财政收入与税收           ← 课件第7–9章（f-c08/c09/c10/c11）
 *   专题四 公债·预算·财政体制       ← 课件第10–12章（f-c12/c13/c14）
 *   专题五 财政政策与国际财政       ← 课件第13–14章（f-c15/c16/c17）
 *
 * lesson id 一律不变，跨学科跳转（LESSON_OWNER / pickKp / refLink）不受影响。
 */
import part1 from './finance-part1.js'
import part2 from './finance-part2.js'
import { intlFinanceChapter } from './finance-extra.js'

const ALL = [...(part1.chapters || []), ...(part2.chapters || []), intlFinanceChapter]
const byId = Object.fromEntries(ALL.map((c) => [c.id, c]))

function group(id, title, chapterIds, blurb) {
  const lessons = chapterIds.flatMap((cid) => (byId[cid]?.lessons || []).map((l) => ({ ...l })))
  return { id, title, type: 'lecture', blurb, lessons }
}

export const FINANCE_GROUPS = [
  group(
    'fin-g1',
    '专题一 公共财政基础与财政职能',
    ['f-c01', 'f-c02', 'f-c03'],
    '财政的本质与学理演进、市场失灵与财政三大职能、公共产品理论及有效供给——全课程的理论地基。',
  ),
  group(
    'fin-g2',
    '专题二 财政支出：规模·结构·效益',
    ['f-c04', 'f-c05', 'f-c06', 'f-c07'],
    '财政支出的分类与规模增长规律、购买性支出（消费/投资）、转移性支出（社保/补贴）以及支出效益评价方法。',
  ),
  group(
    'fin-g3',
    '专题三 财政收入与税收原理',
    ['f-c08', 'f-c09', 'f-c10', 'f-c11'],
    '财政收入的形式与宏观税负、税收本质/原则/术语、税负转嫁与归宿、拉弗曲线与我国税制体系。',
  ),
  group(
    'fin-g4',
    '专题四 公债·政府预算·财政体制',
    ['f-c12', 'f-c13', 'f-c14'],
    '国债的功能/负担与李嘉图等价、政府预算与现代预算制度、政府间财政关系与转移支付。',
  ),
  group(
    'fin-g5',
    '专题五 财政政策·改革实践与国际财政',
    ['f-c15', 'f-c16', 'f-c17'],
    '财政平衡与赤字弥补、财政政策工具与乘数效应、中国财政改革实践、国际财政与国际组织。',
  ),
]
