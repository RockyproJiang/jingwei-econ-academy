# 经纬学堂 · 数据生产规范（v3 期末冲刺版）

所有内容 agent 必须严格遵守本规范。输出为 JS 数据文件，被 Vue 3 应用直接 import。

## 一、输出文件格式

```js
/* <说明注释> */
export default {
  chapters: [
    {
      id: 'calb1-r',                    // 章节唯一 id
      type: 'review',                   // 可选：'review' 表示"复习题冲刺"特殊章节（无则省略）
      title: '大作业复习题冲刺',
      lessons: [
        {
          id: 'calb1-r-l1',             // 全站唯一
          title: '第一章 · 函数与极限冲刺',
          level: 'core',                // 'core' | 'key' | 'extended'（必填）
          summary: '一句话概括本节要解决的问题（必填）',
          keyPoints: [                  // 必填，3~6 条，★ 数量表示重要度
            '★★★ 洛必达法则使用的三个前提：{strong}0/0 或 ∞/∞ 型、可导、分母极限非零{/strong}',
          ],
          explanation: `## 标题

Markdown 正文，支持 $LaTeX$ 行内与 $$块级$$ 公式、表格、列表。
正文必须精简：期末速通视角，每句话都要有信息量。数学学科 200~400 字 + 例题为主。`,
          formulas: [                   // 可选，公式卡
            { name: '洛必达法则', tex: '\\lim_{x\\to a}\\frac{f(x)}{g(x)}=\\lim_{x\\to a}\\frac{f\'(x)}{g\'(x)}', note: '仅适用于 0/0 或 ∞/∞ 型' },
          ],
          terms: [                      // 必填（validator 硬性要求），3~6 个
            { term: '变上限积分', def: '∫₀ˣ f(t)dt 这类积分上限含变量的积分，其导数=被积函数在上限的值。' },
          ],
          examples: [                   // 可选，多道例题（推荐写法）
            {
              question: '题目原文（保留题号）',
              steps: [
                '字符串步骤：一步一个动作，$公式$ 内嵌',
                { t: '下一步做什么', d: '依据：用了什么定理/公式/性质，为什么可以这么做', ref: 'calb1-c01-l1' },
              ],
              answer: '最终答案（加粗关键结果）',
            },
          ],
          qa: [                         // 可选，备考问答卡（名词解释/简答/论述）
            { tag: '名词解释', q: '再贴现', a: '**定义**：……（2~4 句，背了就能写）' },
            { tag: '论述', q: '货币政策最终目标之间的关系？', a: 'Markdown 要点式答案，先总后分' },
          ],
          quiz: [                       // 可选，3~5 题，必须恰好 4 个选项
            { q: '题干', options: ['A', 'B', 'C', 'D'], answer: 0, explain: '解析' },
          ],
        },
      ],
    },
  ],
}
```

## 二、硬性校验要求（node 校验会检查）

- `title`、`summary`、`explanation`、`keyPoints`(≥1)、`terms`(≥1)、`level` ∈ {core,key,extended} 全部必填
- `quiz`: options 恰好 4 个；answer 为 0~3；必须有 explain
- `formulas[]`: 每条必须有 name 和 tex
- 全站 id 唯一： lesson id 一律用规范前缀（见任务卡）

## 三、LaTeX 与 JS 转义（最容易出错！）

1. tex 字符串里的反斜杠必须**双写**：`\frac` → `\\frac`，`\lim` → `\\lim`，`\int` → `\\int`，`\infty` → `\\infty`
2. explanation 用模板字符串（反引号）包裹时：内容里不能出现反引号和 `${`
3. KaTeX 支持：上下标、分式、根号、矩阵 `\begin{pmatrix}...\end{pmatrix}`、方程组 `\begin{cases}`
4. 上标撇号：`f'(x)` 在 tex 中写成 `f'(x)` 没问题，但在 JS 单引号字符串里注意引号冲突 → 用模板字符串或双引号

## 四、跳转语法（站内锚点，vue-router hash 模式）

在 explanation / steps / qa 里可以放跳转链接：

```
[→ 2.2 洛必达法则](#/subject/calb1?l=calb1-c02-l2)
[→ 央行资产负债表特点](#/subject/centralbank?l=cb-r-l1)
```

- 规则：`href` 固定格式 `#/subject/<学科id>?l=<lessonId>`
- 用途：解题步骤遇到"依据 = 某知识点"时放一个跳转；讲解里提到前置知识时放跳转
- 不要滥用：每个 lesson 2~6 个跳转为宜

## 五、例题步骤规范（数学类核心要求）

每一步 = 一个动作 + 依据。**对象写法**（推荐）：

```js
{ t: '分子分母同时除以 $x^2$，化为标准 $\frac{\\infty}{\\infty}$ 型', d: '依据：幂函数增速比较 / 抓大头原则', ref: 'calb1-c01-l2' }
```

- `t`：这一步做了什么（含计算过程）
- `d`：依据是什么（定理名/公式名/为什么合法）
- `ref`：可跳转的知识点 id（没有就省略该字段）
- 字符串写法也兼容（简单一步 + 行内依据）：`'由 $\\sin x \\sim x$（等价无穷小替换），原式化为 …'`

## 六、文风（期末速通）

- 面向"考前两周冲过期末"的学生：结论先行、公式醒目、陷阱点破
- 不写学术铺垫，不写教材口号；每个知识点回答三件事：**考什么、怎么算、易错在哪**
- 判断/选择陷阱用表格列出；叙述题答案用要点化（先总后分，背得下、写得全）
- 长度红线：explanation 数学 ≤ 400 字正文（例题另计）；经管 ≤ 600 字

## 七、自检

写完文件后运行（Bash，注意用正斜杠路径）：

```bash
node --input-type=module -e "const m = await import('file:///D:/computing_files/projects/practice_files/econ_study_v2/econ_study_v2.1/.sources/<你的文件>.js'); const ls=m.default.chapters.flatMap(c=>c.lessons); console.log('lessons:', ls.length, ls.map(l=>l.id).join(', '))"
```

必须无报错输出 lessons 列表才允许交付。
