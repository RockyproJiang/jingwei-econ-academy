/**
 * 中央银行学 —— 数据入口
 * 中央银行学 课程课件（第1-2/3/4/5/6/7讲）
 */
import review from './centralbank-review.js'
import chapters from './centralbank-chapters.js'

export default {
  id: 'centralbank',
  major: '金融科技',
  grade: '大二上',
  order: 6,
  kind: 'econ',
  hasDrills: false,
  hasFinal: true,
  name: '中央银行学',
  short: '央行',
  book: '中央银行学 课程课件（第1-2/3/4/5/6/7讲）',
  icon: '🏛️',
  color: '#8a5a2f',
  tagline: '中央银行、货币政策与金融稳定',
  intro: '中央银行学按课程课件七讲展开：中央银行的形成发展与性质职能、资产负债表与业务、决策与制度安排、货币政策目标、货币政策工具、货币政策规则。目录分两组：「章节复习」放第一至第六章正课；「期末复习」单独放第一次小测的全方面备考。',
  chapters: [...(chapters.chapters || []), ...(review.chapters || [])],
}
