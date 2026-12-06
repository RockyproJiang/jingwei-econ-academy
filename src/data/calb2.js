/**
 * 高等数学B2 —— 数据入口
 * 期末冲刺版：2026期末考点全攻略（最高优先）+ 第5~8章大作业精讲
 */
import review from './calb2-review.js'
import chapters from './calb2-chapters.js'

export default {
  id: 'calb2',
  major: '金融科技',
  grade: '大一下',
  order: 2,
  kind: 'math',
  hasDrills: true,
  hasFinal: true,
  name: '高等数学B2',
  short: '高数B2',
  book: '《高等数学B2》· 微分方程 / 定积分 / 多元函数微积分 / 无穷级数（大作业）',
  icon: '∫',
  color: '#5E548E',
  tagline: '讲解 → 习题 → 大作业冲刺，三段式备考',
  intro: '高等数学B2（下）期末冲刺三段式：讲解（每章方法清单+代表例题）→ 习题（章节评测，选择题集中讲练）→ 大作业/复习冲刺（2026 官方考点蓝图 26 个知识点全解）。',
  chapters: [...(chapters.chapters || []), ...(review.chapters || [])],
}
