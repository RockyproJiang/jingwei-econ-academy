/**
 * 基础会计 —— 按课件讲次合并的专题分组
 * ============================================================
 * 原始数据：accounting-part1 / accounting-part2 / accounting-extra（教材 16 章 + 2 个补充）。
 * 学校课件（1.x–13.x）与配套习题（第 6/7/9/10/11/12 章）按会计循环的逻辑模块组织，
 * 这里把 19 个教材章节归并为 5 个专题：
 *
 *   专题一 会计基础：总论·要素·等式     ← a-c01 / a-c02
 *   专题二 记账方法：科目·账户·借贷      ← a-c03 / a-c03b / a-c04
 *   专题三 企业经济业务核算              ← a-c05…a-c09
 *   专题四 会计循环：凭证·账簿·清查·调整 ← a-c10 / a-c11 / a-c12 / a-c12b
 *   专题五 财务报表·核算程序·信息化规范   ← a-c13 / a-c14 / a-c15 / a-c16
 *
 * lesson id 一律不变，跨学科跳转（LESSON_OWNER / pickKp / refLink）不受影响。
 */
import part1 from './accounting-part1.js'
import part2 from './accounting-part2.js'
import { accountClassChapter, adjChapter } from './accounting-extra.js'

/** 还原与 accounting.js 相同的章序（含两个插入式补充章） */
const ORDERED = (() => {
  const p1 = part1.chapters || []
  const p2 = part2.chapters || []
  const out = []
  for (const c of p1) {
    out.push(c)
    if (c.id === 'a-c03') out.push(accountClassChapter)
  }
  for (const c of p2) {
    if (c.id === 'a-c13') out.push(adjChapter)
    out.push(c)
  }
  return out
})()

const byId = Object.fromEntries(ORDERED.map((c) => [c.id, c]))

function group(id, title, chapterIds, blurb) {
  const lessons = chapterIds.flatMap((cid) => (byId[cid]?.lessons || []).map((l) => ({ ...l })))
  return { id, title, type: 'lecture', blurb, lessons }
}

export const ACCOUNTING_GROUPS = [
  group(
    'acct-g1',
    '专题一 会计基础：总论·要素·等式',
    ['a-c01', 'a-c02'],
    '会计的定义、职能、基本假设与信息质量要求；六大会计要素与会计恒等式——全课程的概念底座。',
  ),
  group(
    'acct-g2',
    '专题二 记账方法：科目·账户·借贷记账法',
    ['a-c03', 'a-c03b', 'a-c04'],
    '会计科目与账户、账户按用途结构的七分法、借贷记账法与会计分录、试算平衡。',
  ),
  group(
    'acct-g3',
    '专题三 企业主要经济业务核算',
    ['a-c05', 'a-c06', 'a-c07', 'a-c08', 'a-c09'],
    '从筹资与投资起，沿供应、生产、销售到利润形成与分配的全流程账务处理，是计算大题的主战场。',
  ),
  group(
    'acct-g4',
    '专题四 会计循环：凭证·账簿·清查·账项调整',
    ['a-c10', 'a-c11', 'a-c12', 'a-c12b'],
    '会计凭证与账簿、平行登记与错账更正、财产清查与余额调节表、期末四类账项调整分录。',
  ),
  group(
    'acct-g5',
    '专题五 财务报表·核算程序·职业规范',
    ['a-c13', 'a-c14', 'a-c15', 'a-c16'],
    '资产负债表、利润表与现金流量表的结构与勾稽关系、三种会计核算组织程序、会计信息化与职业规范。',
  ),
]
