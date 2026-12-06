/**
 * 宏观经济学 —— 数据入口
 * 《西方经济学（第二版）下册》（高等教育出版社 / 人民出版社）
 *
 * 结构说明：
 *   ① 章节复习（分组）：第一章 ~ 第七章（正课）+ 第九章（习题整理版）。
 *      原 16 章内容并入前 7 章；第九章是新增的习题章，之后还会有更多章节。
 *   ② 期末复习：替换原来的「考前速记」，汇总全学科刷题集，用「全部刷题」一次过完。
 *
 * lesson 数据结构见 src/data/index.js 顶部说明；第九章额外带 lesson.practice
 * （choice / terms / analysis / calculation / essay），由 <PracticeHub> 渲染成刷题助手。
 */
import part1 from './macro-part1.js'
import part2 from './macro-part2.js'
import intro from './macro-intro.js'
import ch9 from './macro-ch9.js'

/* 把所有已有课按 id 摊平，便于跨原章重新编组 */
const POOL = new Map()
for (const src of [intro, part1, part2]) {
  for (const ch of src.chapters || []) {
    for (const l of ch.lessons || []) POOL.set(l.id, l)
  }
}

/** 按 id 取课；缺失的自动跳过（防止改结构时炸掉整页） */
const pick = (ids) => ids.map((id) => POOL.get(id)).filter(Boolean)

export default {
  id: 'macro',
  major: '金融科技',
  grade: '大二上',
  order: 4,
  kind: 'econ',
  hasDrills: false,
  hasFinal: true,
  name: '宏观经济学',
  short: '宏观',
  book: '《西方经济学（第二版）》下册 · 高等教育出版社 / 人民出版社',
  icon: '📈',
  color: '#3E5C76',
  tagline: '从 GDP 到 IS-LM，看懂一国经济如何运行',
  intro: '宏观经济学研究整体经济的运行：国民收入核算与决定、乘数原理、IS-LM 与 AD-AS 模型、失业与通货膨胀、宏观财政与货币政策。目录分两组：「章节复习」放第一～七章正课；「期末复习」按章节汇集刷题，第九章目前是该组的第一个部分，之后新章节会陆续并入，另设「全部刷题」一次混刷全科。',
  chapters: [
    {
      id: 'm-c01',
      title: '第一章 导论',
      group: '章节复习',
      lessons: pick(['m-c00-l1']),
    },
    {
      id: 'm-c02',
      title: '第二章 国民收入核算',
      group: '章节复习',
      lessons: pick(['m-c01-l1']),
    },
    {
      id: 'm-c03',
      title: '第三章 均衡产出与国民收入的决定',
      group: '章节复习',
      lessons: pick(['m-c02-l1', 'm-c02-l2', 'm-c10-l1', 'm-c07-l1']),
    },
    {
      id: 'm-c04',
      title: '第四章 产品市场与货币市场：IS-LM',
      group: '章节复习',
      lessons: pick(['m-c03-l1', 'm-c03-l2', 'm-c03-l3', 'm-c11-l1']),
    },
    {
      id: 'm-c05',
      title: '第五章 总需求—总供给模型',
      group: '章节复习',
      lessons: pick(['m-c05-l1', 'm-c05-l2', 'm-c05-l3', 'm-c12-l1']),
    },
    {
      id: 'm-c06',
      title: '第六章 失业与通货膨胀',
      group: '章节复习',
      lessons: pick(['m-c06-l1', 'm-c06-l2']),
    },
    {
      id: 'm-c07',
      title: '第七章 宏观经济政策',
      group: '章节复习',
      lessons: pick([
        'm-c09-l1',
        'm-c04-l1',
        'm-c04-l2',
        'm-c14-l1',
        'm-c07-l2',
        'm-c13-l1',
        'm-c08-l1',
        'm-c15-l1',
        'm-c16-l1',
      ]),
    },
    /* 第九章节题：归入「期末复习」组（该组的第一个部分） */
    ...(ch9.chapters || []),
    {
      id: 'macro-final',
      type: 'final',
      title: '全部刷题',
      group: '期末复习',
      lessons: [
        {
          id: 'macro-final-l1',
          title: '期末复习 · 全科刷题',
          level: 'core',
          summary:
            '把各章刷题集汇到一处：选择题可背答案、顺序刷、乱序刷，名词解释/分析题/计算题/论述题都能先写再看参考答案与讲解。',
          keyPoints: [
            '★★★ {strong}先做题、再看答案{/strong}：每题提交后给出对错、解析与重点标记，答错的题自动进错题本',
            '★★ {strong}名词与写答题分开练{/strong}：名词解释支持填写后对照；分析/计算/论述题附带本题所用名词的单独解释',
            '★ {strong}刷题范围随时切换{/strong}：单章刷题 → 全部刷题，之后别的章节加入后会自动并入',
          ],
        },
      ],
    },
  ],
}
