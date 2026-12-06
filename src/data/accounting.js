/**
 * 基础会计 —— 数据入口
 * 《基础会计（原初级会计学）第12版 · 立体化数字教材版》
 */
import finalExam from './accounting-final.js'
import { ACCOUNTING_GROUPS } from './accounting-groups.js'

/* 五个专题归入「章节复习」；期末复习题整卷归入「期末复习」 */
const LECTURE_GROUPS = ACCOUNTING_GROUPS.map((c) => ({ ...c, group: '章节复习' }))

export default {
  id: 'accounting',
  major: '金融科技',
  grade: '大二上',
  order: 5,
  kind: 'econ',
  hasDrills: true,
  hasFinal: true,
  name: '基础会计',
  short: '会计',
  book: '《基础会计（原初级会计学）》第12版 · 立体化数字教材版',
  icon: '📒',
  color: '#6E8B5E',
  tagline: '借贷记账法与报表编制，会计学的第一块基石',
  intro: '基础会计是经济管理类的学科基础课：从会计要素与会计等式出发，掌握借贷记账法、会计分录、凭证与账簿、企业主要经济业务的核算（筹资/采购/生产/销售/利润），最终读懂资产负债表与利润表。目录分两组：「章节复习」放五个专题正课；「期末复习」放《会计学期末复习题2026》整卷刷题。',
  chapters: [...LECTURE_GROUPS, ...(finalExam.chapters || [])],
}
