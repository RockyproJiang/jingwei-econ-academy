/**
 * 财政学 —— 数据入口
 * 《财政学（公共财政概论）》高等教育出版社（马工程教材）
 */
import review from './finance-review.js'
import { FINANCE_GROUPS } from './finance-groups.js'

export default {
  id: 'finance',
  major: '金融科技',
  grade: '大二上',
  order: 7,
  kind: 'econ',
  hasDrills: true,
  hasFinal: false,
  name: '财政学',
  short: '财政',
  book: '《财政学（公共财政概论）》· 高等教育出版社（马工程重点教材）',
  icon: '⚖️',
  color: '#7B4B6B',
  tagline: '政府为什么花钱、怎么收钱、如何影响经济',
  intro: '财政学研究政府的经济行为：市场失灵与公共财政职能、公共产品理论、财政支出规模与结构、购买性支出与转移性支出、财政收入与税收原理（税负转嫁/拉弗曲线）、国债、政府预算、财政体制与财政政策。',
  chapters: [
    ...FINANCE_GROUPS,
    ...(review.chapters || []),
  ],
}
