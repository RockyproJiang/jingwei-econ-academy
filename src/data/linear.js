/**
 * 线性代数 —— 数据入口
 * 1~3章板书整理成的"线代笔记本"：概念通俗理解、例题分步、知识点互跳
 */
import part1 from './linear-part1.js'
import part2 from './linear-part2.js'
import review from './linear-review.js'

export default {
  id: 'linear',
  major: '金融科技',
  grade: '大二上',
  order: 3,
  kind: 'math',
  hasDrills: true,
  hasFinal: true,
  name: '线性代数',
  short: '线代',
  book: '《线性代数》第1~3章 · 行列式 / 矩阵 / 向量与线性方程组（课堂板书笔记）',
  icon: 'λ',
  color: '#8B6C4A',
  tagline: '板书整理成的笔记本 · 例题一步步带你看懂',
  intro: '线性代数 1~3 章笔记本：以课堂板书为主干整理，概念先通俗理解再给严格定义，每道例题一步一步带、每一步标注依据，知识点之间一键跳转，配看懂练习自测。',
  chapters: [...(part1.chapters || []), ...(part2.chapters || []), ...(review.chapters || [])],
}
