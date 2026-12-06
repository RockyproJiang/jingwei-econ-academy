/**
 * 高等数学B1 —— 数据入口
 * 期末冲刺版：大作业复习题冲刺（最高优先）+ 第1~4章大作业题型精讲
 */
import review from './calb1-review.js'
import chapters from './calb1-chapters.js'

export default {
  id: 'calb1',
  major: '金融科技',
  grade: '大一上',
  order: 1,
  kind: 'math',
  hasDrills: true,
  hasFinal: true,
  name: '高等数学B1',
  short: '高数B1',
  book: '《高等数学B1》· 函数与极限 / 导数与微分 / 中值定理与导数应用 / 不定积分（大作业）',
  icon: '∑',
  color: '#43806B',
  tagline: '讲解 → 习题 → 大作业冲刺，三段式备考',
  intro: '高等数学B1（上）期末冲刺三段式：讲解（每章方法清单+代表例题，会用看懂）→ 习题（章节评测，由易到难，选择题集中讲练）→ 大作业/复习冲刺（浓缩考点逐题精讲）。',
  chapters: [...(chapters.chapters || []), ...(review.chapters || [])],
}
