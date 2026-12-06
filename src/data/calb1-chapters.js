/**
 * 经纬学堂 · 高等数学B1（经管类）正课 · 三板块重构版（本文件含前两板块）
 * 板块一 calb1-l「讲解」：四章各一课，方法清单表格 + 代表例题，目标是"会用、看懂"，不深挖推导。
 * 板块二 calb1-d「习题」：四章习题课（非选择评测题，由易到难）+ 选择题集中讲练（quiz 全部集中于 calb1-dr5）。
 * 素材来源：2019版《高等数学1》第一~四章大作业（含参考答案）与复习精选；
 * 大作业冲刺内容见 calb1-review.js，本文件选题时已避开冲刺章已用题目。
 */
const le1 = {
  id: 'calb1-le1',
  title: '第一章 · 函数与极限',
  level: 'core',
  summary: '定义域、复合反求、极限定型选刀、等价替换与连续性判定——第一章全部方法一张表加四道代表例题。',
  keyPoints: [
    '★★★ 定义域三约束取交集：分母 $\\ne0$、$\\ln$ 内 $>0$、根号内 $\\ge0$；$\\ln$ 在分母时真数还要 $\\ne1$——最易漏',
    '★★★ 极限第一步永远代值定型再选刀；$1^\\infty$ 一律 $e^{\\lim v(u-1)}$，不要对幂指整体洛必达',
    '★★★ 等价替换只在乘除因子里做：$\\tan x-\\sin x\\sim\\dfrac{x^3}2\\ne0$，加减先因式分解或泰勒展开',
    '★★ 间断点必须分左右极限定类型；分段函数连续求参令"左极限 = 右极限 = 函数值"',
  ],
  explanation: `## 方法清单（目标：会用、看懂）

| 方法 | 口诀/要点 | 适用 |
| --- | --- | --- |
| 定义域 | 分母≠0、ln 内>0、根号内≥0，列不等式取交集；ln 在分母还要 ≠1 | 求定义域填空 |
| 复合求 $f$ | 配凑 / 同除：把表达式改写成"括号内整体"的函数 | 由 $f[g(x)]$ 反求 $f$ |
| 极限定型 | 先代值定型再选刀：约分、等价、洛必达、重要极限、有理化、通分、抓大头 | 一切极限计算 |
| $1^\\infty$ 套路 | $\\lim u^v=e^{\\lim v(u-1)}$，底数写成 $1+\\alpha$ 只算指数 | 幂指极限 |
| 等价替换 | 八条等价表背熟；只换乘除因子，加减项慎换 | $x\\to0$ 的 $\\frac00$ |
| 连续与间断 | 左极限=右极限=函数值；用左右极限定可去/跳跃/第二类 | 分段、分式函数 |
| 零点定理 | 构造 $F=$左$-$右，验证连续且端点异号 ⇒ 有根 | 证明方程有根 |

抽象函数定义域约束的是"括号内整体"；和式极限先合并（$\\sum k=\\frac{n(n+1)}2$）再取极限，禁止逐项取。`,
  formulas: [
    { name: '两个重要极限', tex: '\\lim_{x\\to0}\\frac{\\sin x}{x}=1;\\quad \\lim_{x\\to\\infty}\\left(1+\\frac1x\\right)^x=e', note: '第二个变形：底数凑 1+α，指数凑 1/α' },
    { name: '幂指 1^∞ 公式', tex: '\\lim u^v=e^{\\lim v(u-1)}\\quad(u\\to1,\\ v\\to\\infty)', note: '全部幂指极限都这么收，不要直接洛必达' },
    { name: '等价无穷小表', tex: '\\sin x\\sim x,\\ \\tan x\\sim x,\\ \\arcsin x\\sim x,\\ \\arctan x\\sim x,\\ e^x-1\\sim x,\\ \\ln(1+x)\\sim x,\\ 1-\\cos x\\sim\\frac{x^2}2,\\ (1+x)^\\alpha-1\\sim\\alpha x', note: 'x→0；只换乘除因子，加减慎换' },
    { name: '抓大头', tex: 'x\\to\\infty:\\ \\frac{a_kx^k+\\cdots}{b_mx^m+\\cdots}\\to\\begin{cases}\\dfrac{a_k}{b_m}, & k=m\\\\0, & k<m\\end{cases}', note: 'k>m 时极限为 ∞（含符号）' },
    { name: '连续定义', tex: '\\lim_{x\\to x_0}f(x)=f(x_0)\\iff f(x_0^-)=f(x_0^+)=f(x_0)', note: '三个条件缺一不可，分段点左右验证' },
    { name: '零点定理', tex: 'F\\in C[a,b],\\ F(a)F(b)<0 \\Rightarrow \\exists\\,\\xi\\in(a,b),\\ F(\\xi)=0', note: '证方程有根：构造 F=左−右，端点异号' },
  ],
    examples: [
    {
      question: '第一章大作业 一、填空第2题：设 $f(x-\\tfrac1x)=\\dfrac{x^3-x}{x^4+1}$，求 $f(x)$。',
      steps: [
        { t: '分子分母同除 $x^2$：$\\dfrac{x^3-x}{x^4+1}=\\dfrac{x-\\tfrac1x}{x^2+\\tfrac1{x^2}}$', d: '目标是把表达式往括号内整体 $x-\\tfrac1x$ 上靠（同除法）', ref: 'calb1-le1' },
        { t: '分母再写成 $(x-\\tfrac1x)^2+2$：因为 $x^2+\\tfrac1{x^2}=(x-\\tfrac1x)^2+2$', d: '利用 $(a-b)^2=a^2-2ab+b^2$，$ab=1$ 时 $a^2+b^2=(a-b)^2+2$', ref: 'calb1-le1' },
        { t: '令 $u=x-\\tfrac1x$，换元得 $f(u)=\\dfrac{u}{u^2+2}$，即 $f(x)=\\dfrac{x}{x^2+2}$', d: '复合函数反求标准动作：括号内整体 = 新自变量', ref: 'calb1-le1' },
      ],
      answer: '**$f(x)=\\dfrac{x}{x^2+2}$**',
    },
    {
      question: '第一章大作业 三、计算第8题：求 $\\lim\\limits_{x\\to4}\\dfrac{\\sqrt{2x+1}-3}{\\sqrt{x-2}-\\sqrt2}$。',
      steps: [
        { t: '分子乘 $(\\sqrt{2x+1}+3)$ 得 $\\dfrac{2(x-4)}{\\sqrt{2x+1}+3}$；分母乘 $(\\sqrt{x-2}+\\sqrt2)$ 得 $\\dfrac{x-4}{\\sqrt{x-2}+\\sqrt2}$', d: '双向有理化，把 0/0 的公因式 $(x-4)$ 露出来', ref: 'calb1-le1' },
        { t: '整体 $=\\dfrac{2(\\sqrt{x-2}+\\sqrt2)}{\\sqrt{2x+1}+3}$，代入 $x=4$ 得 $\\dfrac{2\\cdot2\\sqrt2}{6}$', d: '约去 $(x-4)$ 后无未定式，直接代值', ref: 'calb1-le1' },
      ],
      answer: '**$\\dfrac{2\\sqrt2}{3}$**',
    },
    {
      question: '第一章大作业 三、计算第6题：求 $\\lim\\limits_{x\\to0}\\dfrac{\\tan x-\\sin x}{\\sin^3x}$。',
      steps: [
        { t: '因式分解：$\\tan x-\\sin x=\\tan x(1-\\cos x)$', d: '加减型必须先化成乘除结构才能替换，这是本节的"红线动作"', ref: 'calb1-le1' },
        { t: '替换：$\\tan x\\sim x$，$1-\\cos x\\sim\\dfrac{x^2}2$，$\\sin^3x\\sim x^3$', d: '乘除因子内整体替换', ref: 'calb1-le1' },
        { t: '原式 $=\\lim\\dfrac{x\\cdot\\frac{x^2}2}{x^3}=\\dfrac12$', d: '系数相除收尾', ref: 'calb1-le1' },
      ],
      answer: '**$\\dfrac12$**',
    },
    {
      question: '第一章大作业 四、应用第2题(3)：$f(x)=\\begin{cases}x\\cos\\tfrac1x, & x<0\\\\ k+x^2, & x\\ge0\\end{cases}$，求 $k$ 使 $f$ 在定义域内连续。',
      steps: [
        { t: '左极限：$\\lim\\limits_{x\\to0^-}x\\cos\\tfrac1x=0$', d: '有界（|cos|≤1）× 无穷小 = 0', ref: 'calb1-le1' },
        { t: '右极限与函数值：$k+0=k$', d: '右段代入 $x=0$', ref: 'calb1-le1' },
        { t: '令 $0=k$，即 $k=0$', d: '连续 ⇔ 左极限 = 右极限 = 函数值', ref: 'calb1-le1' },
      ],
      answer: '**$k=0$**（同组另两小问答案：$k=1$、$k=2$）',
    },
  ],
}
const le2 = {
  id: 'calb1-le2',
  title: '第二章 · 导数与微分',
  level: 'core',
  summary: '导数定义判可导、链式/隐函数/参数/对数求导与微分近似——第二章求导技术一张表加四道代表例题。',
  keyPoints: [
    '★★★ 可导 ⇔ 左右导数存在且相等；可导 ⇒ 连续，连续 ⇏ 可导（$|x|$、$x\\sin\\tfrac1x$ 是经典反例）',
    "★★★ 链式法则由外到内逐层乘；幂指函数 $u^v$ 先取 $\\ln$ 再两边求导（$(2^x)'=2^x\\ln2$）",
    "★★ 隐函数求指定点导数先代方程定 $y_0$；参数方程二阶导分母仍是 $x'(t)$",
    "★★ $dy=f'(x)dx$，$\\Delta y=dy+o(\\Delta x)$；近似计算取好算的邻近点",
  ],
  explanation: `## 方法清单（目标：会用、看懂）

| 方法 | 口诀/要点 | 适用 |
| --- | --- | --- |
| 导数定义 | 加减 $f(x_0)$ 凑标准差商；推广式 $=(a+b)f'(x_0)$ 要求可导 | 定义求极限、分界点 |
| 可导性判定 | 左右导数存在且相等 ⇔ 可导；先验连续再算左右导数 | 分段点、$|x|$ 型 |
| 链式法则 | 由外到内逐层求导连乘，别丢中间层 | 一切复合结构 |
| 隐函数 | 两边对 $x$ 求导（$y$ 是中间变量）；指定点先代方程定 $y_0$ | $F(x,y)=0$ |
| 参数方程 | $\\frac{dy}{dx}=\\frac{y'(t)}{x'(t)}$；二阶 = 先对 $t$ 求导再除 $x'(t)$ | 参数式求导 |
| 对数求导 | 幂指 $u^v$、连乘开方先取 $\\ln$；$(2^x)'=2^x\\ln2$ | 幂指函数 |
| 微分与近似 | $dy=f'(x)dx$；$f(x_0+\\Delta x)\\approx f(x_0)+f'(x_0)\\Delta x$ | 概念题、近似计算 |

判断"连续但不可导"固定流程：先夹逼/有界×无穷小验证连续，再用定义算左右导数。`,
  formulas: [
    { name: '导数定义', tex: "f'(x_0)=\\lim_{\\Delta x\\to0}\\frac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}", note: '分子必须是 x₀ 处的函数增量，差一点都不行' },
    { name: '推广差商', tex: "\\lim_{\\Delta x\\to0}\\frac{f(x_0+a\\Delta x)-f(x_0-b\\Delta x)}{\\Delta x}=(a+b)f'(x_0)", note: '做法：加减 f(x₀) 拆成两个标准差商' },
    { name: '可导与连续', tex: '\\text{可导}\\Rightarrow\\text{连续};\\quad \\text{连续}\\nRightarrow\\text{可导}', note: '逆否命题：不连续必不可导' },
    { name: '参数方程求导', tex: "\\frac{dy}{dx}=\\frac{y'(t)}{x'(t)};\\quad \\frac{d^2y}{dx^2}=\\frac{\\left(\\frac{dy}{dx}\\right)_t'}{x'(t)}", note: "二阶导分母仍是 x'(t)，不是 y''/x''" },
    { name: '对数求导法', tex: "y=u^v \\Rightarrow y'=u^v\\left(v'\\ln u+\\frac{v\\,u'}u\\right)", note: '幂指函数专用；根式连乘同法' },
    { name: '微分与近似', tex: "dy=f'(x)\\,dx;\\quad f(x_0+\\Delta x)\\approx f(x_0)+f'(x_0)\\Delta x", note: '一元函数可微 ⇔ 可导；x₀ 取好算的邻近点' },
  ],
    examples: [
    {
      question: '第二章大作业 三、计算第3题：设 $f(u)$ 可导，求 $\\left[f(e^x)\\,e^{f(x)}\\right]\'$。',
      steps: [
        { t: "乘积法则拆开：$[f(e^x)e^{f(x)}]'=f'(e^x)e^x\\cdot e^{f(x)}+f(e^x)\\cdot[e^{f(x)}]'$", d: '两个因式各自含复合结构，乘积求导后各管各的链', ref: 'calb1-le2' },
        { t: "第一项内层：$[f(e^x)]'=f'(e^x)\\cdot e^x$", d: '链式法则：外导 $f\'$ × 内层 $e^x$ 的导 $e^x$', ref: 'calb1-le2' },
        { t: "第二项内层：$[e^{f(x)}]'=e^{f(x)}f'(x)$", d: '指数上复合 $f(x)$，链式多乘 $f\'(x)$', ref: 'calb1-le2' },
      ],
      answer: "**$f'(e^x)\\,e^x\\,e^{f(x)}+f(e^x)\\,e^{f(x)}f'(x)$**",
    },
    {
      question: '典型同型题：判断 $f(x)=x|x|$ 在 $x=0$ 处是否可导。',
      steps: [
        { t: '增量比：$\\dfrac{f(h)-f(0)}{h}=\\dfrac{h|h|}{h}=|h|$', d: '按定义算，别急着用乘积法则（$|x|$ 在 0 不可导）', ref: 'calb1-le2' },
        { t: '$\\lim\\limits_{h\\to0}|h|=0$，左、右增量比都趋于 0', d: '绝对值在 0 处左右都为 0', ref: 'calb1-le2' },
        { t: "故 $f'(0)=0$ 存在", d: '左右导数存在且相等', ref: 'calb1-le2' },
      ],
      answer: "**可导，$f'(0)=0$**（对比：$|\\sin x|$ 在 0 不可导）",
    },
    {
      question: '典型概念题：设 $y=x^2$，$x_0=1$，$\\Delta x=0.1$，写出 $\\Delta y$、$dy$ 及其关系。',
      steps: [
        { t: '$\\Delta y=(1.1)^2-1^2=0.21$', d: '真实增量按定义算', ref: 'calb1-le2' },
        { t: '$dy=2\\times1\\times0.1=0.2$', d: "dy = f'(x₀)Δx", ref: 'calb1-le2' },
        { t: '$\\Delta y-dy=0.01$，是 $\\Delta x$ 的高阶无穷小量级', d: 'Δy = dy + o(Δx)', ref: 'calb1-le2' },
      ],
      answer: '**$\\Delta y=0.21$，$dy=0.2$，$\\Delta y=dy+o(\\Delta x)$**',
    },
    {
      question: '典型同型题（大作业填空8 同型）：用微分近似计算 $\\sqrt[3]{27.03}$。',
      steps: [
        { t: '取 $f(x)=\\sqrt[3]x$，$x_0=27$，$\\Delta x=0.03$', d: '27 的立方根好算（=3），增量要小', ref: 'calb1-le2' },
        { t: "$f'(x)=\\tfrac13x^{-\\frac23}$，$f'(27)=\\dfrac1{3\\cdot9}=\\dfrac1{27}$", d: '先算好 x₀ 处的导数值', ref: 'calb1-le2' },
        { t: '$\\sqrt[3]{27.03}\\approx3+\\dfrac1{27}\\times0.03\\approx3.001111$', d: "近似公式 f(x₀)+f'(x₀)Δx", ref: 'calb1-le2' },
      ],
      answer: '**$\\approx3.001111$**',
    },
  ],
}
const le3 = {
  id: 'calb1-le3',
  title: '第三章 · 中值定理与导数应用',
  level: 'key',
  summary: '罗尔与拉格朗日、洛必达组合拳、单调极值四步与凹凸拐点——第三章导数应用一张表加四道代表例题。',
  keyPoints: [
    "★★★ 罗尔三条件逐条验证；推论 $f'\\equiv0\\Rightarrow f\\equiv C$ 加代好算的点定常数 = 恒等式证明模板",
    '★★★ 洛必达每次使用前验三前提；先等价瘦身，加减型分子用泰勒展开兜底',
    "★★★ 单调极值四步：定义域 → 驻点 → 列表定 $f'$ 符号 → 变号判极值；不可导点也列入候选",
    "★★ 拐点看 $f''$ 两侧变号（纵坐标代原函数）；渐近线三查：分母零点、无穷远处、除以 x",
  ],
  explanation: `## 方法清单（目标：会用、看懂）

| 方法 | 口诀/要点 | 适用 |
| --- | --- | --- |
| 罗尔定理 | 闭连续+开可导+端点等值，逐条验证 | 条件判定、证 $f'(\\xi)=0$ |
| 拉格朗日 | $f(b)-f(a)=f'(\\xi)(b-a)$；推论 $f'\\equiv0\\Rightarrow f\\equiv C$ | 增量估值、证恒等式 |
| 洛必达组合拳 | 每次验三前提；等价瘦身 → 洛必达 → 展开兜底 | $\\frac00$、$\\frac\\infty\\infty$ |
| 单调极值四步 | 定义域 → 解 $f'=0$ → 列表定号 → 变号判极值 | 大题固定模板 |
| 凹凸与拐点 | $f''$ 定凹凸；两侧变号点才是拐点 | 作图题 |
| 渐近线三查 | 分母零点找铅垂；$x\\to\\infty$ 找水平；除以 $x$ 找斜 | 渐近线 |

$\\infty-\\infty$ 先通分；$1^\\infty$ 仍走 $e^{\\lim v(u-1)}$。驻点是候选，变号才是判决。`,
  formulas: [
    { name: '罗尔定理', tex: "f\\in C[a,b],\\ f \\text{ 在 } (a,b) \\text{ 可导},\\ f(a)=f(b) \\Rightarrow \\exists\\,\\xi\\in(a,b),\\ f'(\\xi)=0", note: '三条前提缺一不可，选择题逐条查' },
    { name: '拉格朗日中值定理', tex: "f(b)-f(a)=f'(\\xi)(b-a),\\ \\xi\\in(a,b)", note: '推论：f′≡0 ⇒ f≡C（证恒等式两步走）' },
    { name: '洛必达法则', tex: "\\lim\\frac{f}{g}=\\lim\\frac{f'}{g'}\\quad(\\frac00 \\text{ 或 } \\frac\\infty\\infty)", note: '未定式、可导、分母导数极限非零' },
    { name: '三阶差值展开', tex: 'x-\\sin x\\sim\\frac{x^3}6;\\quad x-\\ln(1+x)\\sim\\frac{x^2}2;\\quad \\tan x-x\\sim\\frac{x^3}3', note: '加减型未定式的快速通道' },
    { name: '极值两个充分条件', tex: "f'(x_0)=0,\\ f' \\text{ 左正右负}\\Rightarrow\\text{极大},\\ \\text{左负右正}\\Rightarrow\\text{极小};\\quad f''(x_0)>0\\Rightarrow\\text{极小}", note: "f''(x₀)=0 时第二条件失效，退回第一条件" },
    { name: '渐近线三查', tex: '\\lim_{x\\to\\infty}f=A\\Rightarrow y=A;\\quad \\lim_{x\\to x_0}f=\\infty\\Rightarrow x=x_0;\\quad k=\\lim\\frac fx,\\ b=\\lim(f-kx)\\Rightarrow y=kx+b', note: '水平与斜渐近线同一方向最多一条' },
  ],
    examples: [
    {
      question: '第三章大作业 填空第4题：$\\forall x\\in[-1,1]$，求 $\\arcsin x+\\arccos x$（用中值定理推论）。',
      steps: [
        { t: '令 $F(x)=\\arcsin x+\\arccos x$，在 $(-1,1)$ 内 $F\'(x)=\\dfrac1{\\sqrt{1-x^2}}-\\dfrac1{\\sqrt{1-x^2}}=0$', d: '两导数恰好相反；端点处导数无定义，只在开区间内验证', ref: 'calb1-le3' },
        { t: '由推论 $F(x)\\equiv C$（$x\\in(-1,1)$）', d: '导数恒零 ⇒ 函数恒为常数', ref: 'calb1-le3' },
        { t: '代 $x=0$：$C=\\arcsin0+\\arccos0=\\dfrac\\pi2$；由连续性结论延拓到 $x=\\pm1$', d: '选最简单的点定常数', ref: 'calb1-le3' },
      ],
      answer: '**$\\arcsin x+\\arccos x=\\dfrac\\pi2$**',
    },
    {
      question: '洛必达与展开兜底代表题：求 $\\lim\\limits_{x\\to0}\\dfrac{e^x-1-x}{x^2}$。',
      steps: [
        { t: '定型 $\\dfrac00$；分母已是 $x^2$，分子用展开：$e^x=1+x+\\dfrac{x^2}2+o(x^2)$', d: '加减型分子不适合直接等价替换，用泰勒展开到与分母同阶', ref: 'calb1-le3' },
        { t: '分子 $e^x-1-x\\sim\\dfrac{x^2}2$，原式 $=\\dfrac{x^2/2}{x^2}=\\dfrac12$', d: '同阶相除取系数；也可洛必达两次验证', ref: 'calb1-le3' },
      ],
      answer: '**$\\dfrac12$**',
    },
    {
      question: '第三章大作业 三、计算第8题：求 $f(x)=2x^3-9x^2+12x-3$ 的单调区间和极值。',
      steps: [
        { t: "$f'(x)=6x^2-18x+12=6(x-1)(x-2)$，驻点 $x=1,\\ x=2$", d: '定义域 R，无不可导点', ref: 'calb1-le3' },
        { t: '列表定号：$x<1$ 或 $x>2$ 时 $f\'>0$；$1<x<2$ 时 $f\'<0$', d: '二次因式符号按根分段', ref: 'calb1-le3' },
        { t: '单调增区间 $(-\\infty,1)$、$(2,+\\infty)$；单调减区间 $(1,2)$', d: "f' 正负直接给单调性", ref: 'calb1-le3' },
        { t: '$x=1$ 左正右负 → 极大值 $f(1)=2$；$x=2$ 左负右正 → 极小值 $f(2)=1$', d: '第一充分条件', ref: 'calb1-le3' },
      ],
      answer: '**增 $(-\\infty,1),(2,+\\infty)$，减 $(1,2)$；极大值 $f(1)=2$，极小值 $f(2)=1$**',
    },
    {
      question: '第三章大作业 三、计算第9题：求 $f(x)=3x^4-4x^3+1$ 的凹凸区间和拐点。',
      steps: [
        { t: "$f''=36x^2-24x=12x(3x-2)$，零点 $x=0,\\ \\dfrac23$", d: '先求二阶导并因式分解', ref: 'calb1-le3' },
        { t: "$f''>0$ 于 $(-\\infty,0)$、$\\left(\\dfrac23,+\\infty\\right)$；$f''<0$ 于 $\\left(0,\\dfrac23\\right)$", d: '符号按根分段', ref: 'calb1-le3' },
        { t: '凹区间 $(-\\infty,0)$、$\\left(\\dfrac23,+\\infty\\right)$；凸区间 $\\left(0,\\dfrac23\\right)$', d: "f'' 定号即凹凸", ref: 'calb1-le3' },
        { t: '两侧变号：拐点 $(0,1)$、$\\left(\\dfrac23,\\dfrac{11}{27}\\right)$', d: '纵坐标代回原函数：$f(0)=1$，$f\\left(\\tfrac23\\right)=\\tfrac{16}{27}-\\tfrac{32}{27}+1=\\tfrac{11}{27}$', ref: 'calb1-le3' },
      ],
      answer: '**凹 $(-\\infty,0),\\ (\\tfrac23,+\\infty)$；凸 $(0,\\tfrac23)$；拐点 $(0,1)$、$(\\tfrac23,\\tfrac{11}{27})$**',
    },
  ],
}
const le4 = {
  id: 'calb1-le4',
  title: '第四章 · 不定积分',
  level: 'core',
  summary: '积分互逆、凑微分、第二换元、分部积分与有理函数——第四章积分技术一张表加四道代表例题。',
  keyPoints: [
    "★★★ 互逆方向别背反：$\\int f' dx=f+C$（带 C）、$d\\int f\\,dx=f\\,dx$（带 dx）、$\\dfrac d{dx}\\int f\\,dx=f$（还原）",
    '★★★ 凑微分先认内层导数；$\\int f(b-ax)dx=-\\dfrac1aF(b-ax)+C$ 负号与系数一个不能丢',
    '★★★ 分部选 $u$ 按"反对幂指三"；循环分部两次后移项解方程',
    '★★ 结果必带 $C$；$\\int\\dfrac{dx}{1+x^2}=\\arctan x+C$ 别写成 $\\ln$ 型',
  ],
  explanation: `## 方法清单（目标：会用、看懂）

| 方法 | 口诀/要点 | 适用 |
| --- | --- | --- |
| 互逆三句诀 | 先积后导还原 $f$；先导后积 $+C$；$d\\int f\\,dx=f\\,dx$（带 dx） | 概念选择秒杀 |
| 凑微分 | 认"复合×内层导数"：$\\frac{dx}x=d\\ln x$、$e^xdx=de^x$、$\\frac{dx}{1+x^2}=d\\arctan x$ | 第一类换元 |
| 第二换元 | $t=\\sqrt x$ 去根号，$dx=2t\\,dt$，算完必回代 | 含根号 |
| 分部积分 | $\\int u\\,dv=uv-\\int v\\,du$，$u$ 按"反对幂指三"；循环型移项 | 幂×指/三、反三角、对数 |
| 有理函数 | 分母因式分解 → 部分分式代根求系数 → 逐项积分 | 分式积分 |
| 分段与绝对值 | 各段分别积分，分界点用连续性衔接 $C$ | $\\int|x|dx$ 型 |

验算唯一手段：对积分结果求导回代，检查系数、符号与 $C$。`,
  formulas: [
    { name: '积分微分互逆', tex: "\\frac{d}{dx}\\int f(x)dx=f(x);\\quad \\int f'(x)dx=f(x)+C;\\quad d\\int f(x)dx=f(x)dx", note: '先导后积带 C，d 作用带 dx' },
    { name: '基本积分表（节选）', tex: '\\int x^\\mu dx=\\frac{x^{\\mu+1}}{\\mu+1}+C;\\quad \\int\\frac{dx}x=\\ln|x|+C;\\quad \\int\\frac{dx}{1+x^2}=\\arctan x+C;\\quad \\int\\frac{dx}{\\sqrt{1-x^2}}=\\arcsin x+C', note: 'arctan 与 ln 型易混，求导回代验算' },
    { name: '第一类换元（凑微分）', tex: '\\int f[\\varphi(x)]\\varphi\'(x)dx=\\int f(u)\\,du\\quad(u=\\varphi(x))', note: '认出"复合 × 内层导数"结构' },
    { name: '第二类换元', tex: 'x=\\psi(t)\\Rightarrow\\int f(x)dx=\\int f(\\psi(t))\\psi\'(t)dt', note: '去根号专用，结果必回代' },
    { name: '分部积分', tex: '\\int u\\,dv=uv-\\int v\\,du', note: 'u 按"反对幂指三"选；循环型移项解方程' },
    { name: '部分分式', tex: '\\frac{px+q}{(x-a)(x-b)}=\\frac A{x-a}+\\frac B{x-b}', note: '代 x=a、x=b 快速求 A、B' },
  ],
    examples: [
    {
      question: '第四章大作业 填空第10题（同型）：已知 $f\'(x)=\\dfrac1x-\\dfrac{2x}{(1+x^2)^2}$，求 $f(x)$。',
      steps: [
        { t: '$\\int\\dfrac{dx}x=\\ln|x|$', d: '基本积分表', ref: 'calb1-le4' },
        { t: '$\\int\\dfrac{-2x\\,dx}{(1+x^2)^2}=\\dfrac1{1+x^2}$（凑微分 $u=1+x^2$）', d: '$d\\dfrac1{1+x^2}=\\dfrac{-2x\\,dx}{(1+x^2)^2}$，识别现成的微分', ref: 'calb1-le4' },
        { t: '合并：$f(x)=\\ln|x|+\\dfrac1{1+x^2}+C$', d: '逐项积分 + 一个 C', ref: 'calb1-le4' },
      ],
      answer: '**$f(x)=\\dfrac1{1+x^2}+\\ln|x|+C$**',
    },
    {
      question: '第四章大作业 填空第2题（同型）：求 $\\displaystyle\\int\\dfrac{dx}{x(1+\\ln^2x)}$。',
      steps: [
        { t: '凑微分：$\\dfrac{dx}x=d(\\ln x)$，原式 $=\\int\\dfrac{d\\ln x}{1+\\ln^2x}$', d: '复合结构 1+ln²x 的内层微分恰好是 dx/x', ref: 'calb1-le4' },
        { t: '令 $u=\\ln x$：$\\int\\dfrac{du}{1+u^2}=\\arctan u+C$', d: '基本积分表：1/(1+u²) → arctan u', ref: 'calb1-le4' },
      ],
      answer: '**$\\arctan(\\ln x)+C$**',
    },
    {
      question: '循环分部代表题：求 $\\displaystyle\\int e^x\\sin x\\,dx$。',
      steps: [
        { t: '第一次分部：$\\int e^x\\sin x\\,dx=e^x\\sin x-\\int e^x\\cos x\\,dx$', d: '指数做 dv（u=sin x）', ref: 'calb1-le4' },
        { t: '第二次分部：$\\int e^x\\cos x\\,dx=e^x\\cos x+\\int e^x\\sin x\\,dx$', d: 'u 的选取保持一致（都用三角做 u）', ref: 'calb1-le4' },
        { t: '设 $I=\\int e^x\\sin x\\,dx$，则 $I=e^x\\sin x-e^x\\cos x-I$，解得 $I=\\dfrac{e^x(\\sin x-\\cos x)}2+C$', d: '循环出现 → 移项解方程', ref: 'calb1-le4' },
      ],
      answer: '**$\\dfrac{e^x}2(\\sin x-\\cos x)+C$**',
    },
    {
      question: '分段函数积分代表题：求 $\\displaystyle\\int|x|\\,dx$。',
      steps: [
        { t: '$x\\ge0$：$\\int x\\,dx=\\dfrac{x^2}2+C_1$；$x<0$：$\\int(-x)\\,dx=-\\dfrac{x^2}2+C_2$', d: '分段去掉绝对值后各自积分', ref: 'calb1-le4' },
        { t: '连续性：$x\\to0^+$ 极限 $C_1$，$x\\to0^-$ 极限 $C_2$，要求 $C_1=C_2$', d: '原函数必须连续', ref: 'calb1-le4' },
        { t: '合并写成 $\\dfrac{x|x|}2+C$', d: '验证：求导还原为 $|x|$ ✓', ref: 'calb1-le4' },
      ],
      answer: '**$\\dfrac{x|x|}2+C$**',
    },
  ],
}
const dr1 = {
  id: 'calb1-dr1',
  title: '第一章 · 习题评测',
  level: 'core',
  summary: '第一章 5 道评测题：定义域 → 和式极限 → 含参极限 → 零点定理证明，由易到难。',
  keyPoints: [
    '★★★ $\\ln$ 出现在分母时真数还要 $\\ne1$，三条约束一条都不能漏',
    '★★ 和式极限必须先合并（$\\sum k=\\frac{n(n+1)}2$）再取极限，逐项取是致命错误',
    '★★ 零点定理证明要写全三要素：构造 $F$、闭区间连续、端点函数值异号',
  ],
  explanation: `## 覆盖点与建议用时
覆盖：定义域三约束（T1）、抽象函数定义域（T2）、和式极限合并+抓大头（T3）、根式差有理化（T4）、零点定理证明（T5）。
建议 25 分钟：T1~T2 各 3 分钟，T3~T4 各 5 分钟，T5 写全"构造 F → 端点异号 → 定理收尾"三步。
极限速判与间断点分类的选择题集中在 calb1-dr5；方法细节回看 calb1-le1。`,
    examples: [
    {
      question: '【填空】（大作业 一、填空第4题）求 $y=\\dfrac{\\sqrt{x-1}}{\\ln(x-2)}$ 的定义域。',
      steps: [
        { t: '列三条约束：$x-1\\ge0 \\Rightarrow x\\ge1$；$x-2>0 \\Rightarrow x>2$；$x-2\\ne1 \\Rightarrow x\\ne3$', d: '根号内非负；ln 内为正；ln 在分母故其真数再减 1 不为零', ref: 'calb1-le1' },
        { t: '取交集：$x>2$ 且 $x\\ne3$', d: '最严的约束是 $x>2$，再剔除孤立点 3', ref: 'calb1-le1' },
      ],
      answer: '**$\\{x \\mid x>2,\\ x\\ne3\\}$**',
    },
    {
      question: '【填空】（大作业 一、填空第5题）设 $f(x)$ 的定义域为 $[0,2a]$，求 $f(x+a)+f(x-a)$ 的定义域。',
      steps: [
        { t: '$f(x+a)$：解 $0\\le x+a\\le 2a$，得 $-a\\le x\\le a$', d: '抽象函数定义域：约束作用于"括号内整体"', ref: 'calb1-le1' },
        { t: '$f(x-a)$：解 $0\\le x-a\\le 2a$，得 $a\\le x\\le 3a$', d: '同一原则，平移方向相反', ref: 'calb1-le1' },
        { t: '两区间取交集 $[-a,a]\\cap[a,3a]=\\{a\\}$', d: '定义域取交集，$a>0$ 时两区间只接触一点', ref: 'calb1-le1' },
      ],
      answer: '**定义域为 $\\{x \\mid x=a\\}$**',
    },
    {
      question: '【计算】（大作业 三、计算第16题）求 $\\lim\\limits_{n\\to\\infty}\\left(\\dfrac1{n^2}+\\dfrac2{n^2}+\\cdots+\\dfrac n{n^2}\\right)$。',
      steps: [
        { t: '先合并：$\\dfrac{1+2+\\cdots+n}{n^2}=\\dfrac{n(n+1)}{2n^2}$', d: '等差求和公式；项数 $n$ 随极限变化，绝不能逐项取极限', ref: 'calb1-le1' },
        { t: '抓大头：$\\dfrac{n^2+n}{2n^2}\\to\\dfrac12$', d: '同次相除取系数比', ref: 'calb1-le1' },
      ],
      answer: '**$\\dfrac12$**',
    },
    {
      question: '【计算】（大作业 三、计算第19题）求 $\\lim\\limits_{x\\to+\\infty}\\left[\\sqrt{(x+p)(x+q)}-x\\right]$。',
      steps: [
        { t: '定型：根式与 $x$ 都 $\\to\\infty$，属 $\\infty-\\infty$ 型', d: '先代值定型再选刀', ref: 'calb1-le1' },
        { t: '有理化：乘共轭 $\\sqrt{(x+p)(x+q)}+x$，分子变为 $(p+q)x+pq$', d: '平方差：$(\\sqrt A-x)(\\sqrt A+x)=A-x^2=(p+q)x+pq$', ref: 'calb1-le1' },
        { t: '分母抓大头：$\\sqrt{(x+p)(x+q)}+x\\sim x+x=2x$，故极限 $=\\dfrac{p+q}2$', d: '根号内最高次 $x^2$，开出来是 $x$ 量级', ref: 'calb1-le1' },
      ],
      answer: '**$\\dfrac{p+q}2$**',
    },
    {
      question: '【证明】（大作业 五、证明第1题）设 $f(x)=e^x-2$，证明在 $(0,2)$ 内至少存在一点 $x_0$ 使 $f(x_0)=x_0$。',
      steps: [
        { t: '构造 $F(x)=f(x)-x=e^x-2-x$，它在 $[0,2]$ 上连续', d: '"求方程 f(x)=x 的根"先移项成 F(x)=0，指数与多项式均连续', ref: 'calb1-le1' },
        { t: '$F(0)=1-2-0=-1<0$；$F(2)=e^2-4>0$（因 $e^2\\approx7.39>4$）', d: '验证两端点异号', ref: 'calb1-le1' },
        { t: '由零点定理，存在 $x_0\\in(0,2)$ 使 $F(x_0)=0$，即 $f(x_0)=x_0$', d: '零点定理直接给结论', ref: 'calb1-le1' },
      ],
      answer: '**得证：$(0,2)$ 内存在 $x_0$ 使 $e^{x_0}-2=x_0$**',
    },
  ],
}
const dr2 = {
  id: 'calb1-dr2',
  title: '第二章 · 习题评测',
  level: 'core',
  summary: '第二章 4 道评测题：微分近似 → 高阶导数 → 微分计算 → 分界点可导性讨论，由易到难。',
  keyPoints: [
    "★★ 近似计算三步：选好算的 $x_0$ → 求 $f'(x_0)$ → 加 $f'(x_0)\\Delta x$，增量要小",
    "★★ 多项式 $n$ 阶导：次数用尽全为 0；$e^{u}$ 求微分先写 $du$ 再乘链式系数",
    '★★ 分界点先验连续再用定义算左右导数；左右不等 ⇒ 连续但不可导',
  ],
  explanation: `## 覆盖点与建议用时
覆盖：微分近似公式（T1）、高阶导数（T2）、链式求微分（T3）、分界点连续性与可导性综合讨论（T4）。
建议 20 分钟：T1~T2 各 3 分钟，T3 4 分钟，T4 8 分钟（连续、可导两问分开写）。
隐函数、参数方程、对数求导的计算大题见冲刺章第二章；选择题速判见 calb1-dr5。`,
    examples: [
    {
      question: '【填空】（大作业 填空第8题之二）用微分近似计算 $(1.03)^{\\frac14}$。',
      steps: [
        { t: '取 $f(x)=x^{\\frac14}$，$x_0=1$，$\\Delta x=0.03$', d: '1 的四次方根好算（=1），增量要小', ref: 'calb1-le2' },
        { t: "$f'(x)=\\tfrac14x^{-\\frac34}$，$f'(1)=\\dfrac14$", d: '先算好 x₀ 处的导数值', ref: 'calb1-le2' },
        { t: '$(1.03)^{\\frac14}\\approx1+\\dfrac14\\times0.03=1.0075$', d: "近似公式 f(x₀)+f'(x₀)Δx", ref: 'calb1-le2' },
      ],
      answer: '**$\\approx1.0075$**',
    },
    {
      question: '【填空】（大作业 一、填空第12题）$y=5x^7+3x^5-2x^2+10$，求 $y^{(8)}$。',
      steps: [
        { t: '最高次项 $5x^7$ 求导 7 次后变为常数 $5\\cdot7!$，第 8 次求导变 0', d: '幂函数每求导一次次数降 1，次数用尽即为 0', ref: 'calb1-le2' },
        { t: '其余各项次数更低、更早归零，故 $y^{(8)}=0$', d: '多项式的 n 阶导超过最高次数后恒为 0', ref: 'calb1-le2' },
      ],
      answer: '**$0$**',
    },
    {
      question: '【计算】求 $y=e^{x^2}$ 的微分 $dy$。',
      steps: [
        { t: "先求导：$y'=e^{x^2}\\cdot(x^2)'=2x\\,e^{x^2}$", d: '链式法则：外层 $e^u$ 导不变，内层 $x^2$ 导 $2x$', ref: 'calb1-le2' },
        { t: "写出微分：$dy=y'\\,dx=2x\\,e^{x^2}\\,dx$", d: "dy=f'(x)dx；也可用形式不变性 $dy=e^udu$，$du=2x\\,dx$", ref: 'calb1-le2' },
      ],
      answer: '**$dy=2x\\,e^{x^2}\\,dx$**',
    },
    {
      question: '【应用】（大作业 选择第2题·改编为讨论题）讨论 $f(x)=\\begin{cases}\\dfrac{x}{1+e^{\\frac1x}}, & x\\ne0\\\\0, & x=0\\end{cases}$ 在 $x=0$ 处的连续性与可导性。',
      steps: [
        { t: '$x\\to0^+$ 时 $e^{\\frac1x}\\to+\\infty$，分式 $\\to0$；$x\\to0^-$ 时 $e^{\\frac1x}\\to0$，分式 $\\to\\dfrac0{1}=0$', d: '$e^{\\pm\\infty}$ 天差地别，必须分左右算极限', ref: 'calb1-le2' },
        { t: '两侧极限都是 $0=f(0)$ ⇒ 连续', d: '连续定义', ref: 'calb1-le2' },
        { t: '可导性：增量比 $\\dfrac{f(h)-f(0)}{h}=\\dfrac1{1+e^{\\frac1h}}$；$h\\to0^+$ 时 $\\to0$，$h\\to0^-$ 时 $\\to1$', d: '分界点求导只能用定义', ref: 'calb1-le2' },
        { t: '左右导数存在但不相等 ⇒ 不可导', d: '可导 ⇔ 左右导数相等', ref: 'calb1-le2' },
      ],
      answer: '**在 $x=0$ 处连续但不可导（右导数 0、左导数 1）**',
    },
  ],
}
const dr3 = {
  id: 'calb1-dr3',
  title: '第三章 · 习题评测',
  level: 'key',
  summary: '第三章 4 道评测题：∞−∞ 通分 → 1^∞ 幂指 → 驻点辨析 → 渐近线三查，由易到难。',
  keyPoints: [
    '★★ $\\infty-\\infty$ 第一步永远是通分（或提公因式），硬代值必错',
    '★★ $1^\\infty$ 套 $e^{\\lim v(u-1)}$ 后要真算指数极限：$\\dfrac{x^2}x=x\\to0$ 时答案是 1 不是 $e$',
    "★★ 驻点只是候选：两侧 $f'$ 变号才是极值点（$y=x^3$ 反例）",
  ],
  explanation: `## 覆盖点与建议用时
覆盖：∞−∞ 通分化 0/0（T1）、1^∞ 幂指极限的指数陷阱（T2）、驻点与极值辨析（T3）、渐近线三查（T4）。
建议 25 分钟：T1~T2 各 6 分钟，T3 5 分钟，T4 8 分钟（三条渐近线逐一交代）。
单调极值与凹凸拐点大题模板回看 calb1-le3；罗尔条件判定见 calb1-dr5 选择题。`,
    examples: [
    {
      question: '【计算】（大作业 计算第2题）求 $\\lim\\limits_{x\\to0}\\left[\\dfrac1{\\ln(1+x)}-\\dfrac1x\\right]$。',
      steps: [
        { t: '通分：$\\dfrac{x-\\ln(1+x)}{x\\ln(1+x)}$，定型 $\\dfrac00$', d: '∞−∞ 型第一步永远是通分（或提公因式）', ref: 'calb1-le3' },
        { t: '分母替换 $\\ln(1+x)\\sim x$，分母 $\\sim x^2$', d: '乘除因子等价替换', ref: 'calb1-le3' },
        { t: '分子展开 $x-\\ln(1+x)\\sim\\dfrac{x^2}2$，原式 $=\\dfrac{x^2/2}{x^2}=\\dfrac12$', d: '加减型分子用展开兜底', ref: 'calb1-le3' },
      ],
      answer: '**$\\dfrac12$**',
    },
    {
      question: '【计算】（大作业 计算第7题）求 $\\lim\\limits_{x\\to0}(1+x^2)^{\\frac1x}$。',
      steps: [
        { t: '定型：底 $\\to1$、指数 $\\to\\infty$，$1^\\infty$ 型', d: '幂指型先定型，别直接对整体洛必达', ref: 'calb1-le3' },
        { t: '指数部分：$\\lim\\limits_{x\\to0}\\dfrac1x\\cdot x^2=\\lim\\limits_{x\\to0}x=0$', d: '1^∞ 公式 $e^{\\lim v(u-1)}$，$u-1=x^2$', ref: 'calb1-le3' },
        { t: '原式 $=e^0=1$', d: '注意 $x^2/x=x\\to0$，不是 $\\to1$——答成 $e$ 就是踩了陷阱', ref: 'calb1-le3' },
      ],
      answer: '**$1$**',
    },
    {
      question: '【判断】（大作业 选择第4题·改编）"$x=0$ 是 $y=x^3$ 的极值点"，对吗？',
      steps: [
        { t: "$y'=3x^2$，$y'(0)=0$ ⇒ $x=0$ 是驻点", d: '驻点定义', ref: 'calb1-le3' },
        { t: "两侧 $y'\\ge0$ 同号不变号", d: '第一充分条件要求两侧变号', ref: 'calb1-le3' },
        { t: '结论：不是极值点（对比 $y=x^4$：两侧 $4x^3$ 由负变正，是极小值点）', d: '驻点 ≠ 极值点，变号才是判决', ref: 'calb1-le3' },
      ],
      answer: '**错。$x=0$ 是驻点但不是极值点**',
    },
    {
      question: '【计算】（大作业 计算第10题·同型）求曲线 $y=\\dfrac1{(x-1)(x-2)}$ 的渐近线。',
      steps: [
        { t: '分母零点 $x=1,\\ x=2$，两侧 $y\\to\\pm\\infty$', d: '分母趋于 0 分子不为 0 → 铅垂渐近线', ref: 'calb1-le3' },
        { t: '$x\\to\\infty$：$y\\to0$', d: '分母次数高于分子 → 水平渐近线 $y=0$', ref: 'calb1-le3' },
        { t: '$k=\\lim\\dfrac yx=0$，无斜渐近线', d: '已有水平渐近线时同方向无斜渐近线', ref: 'calb1-le3' },
      ],
      answer: '**水平渐近线 $y=0$；铅垂渐近线 $x=1$、$x=2$**',
    },
  ],
}
const dr4 = {
  id: 'calb1-dr4',
  title: '第四章 · 习题评测',
  level: 'key',
  summary: '第四章 4 道评测题：凑微分 → 降幂 → 拆项积分 → 换元+分部接力，由易到难。',
  keyPoints: [
    '★★ 凑微分认准内层导数：$\\dfrac{dx}x=d\\ln x$、$d\\arctan x=\\dfrac{dx}{1+x^2}$',
    "★★ $\\sin^2x$ 先降幂 $\\dfrac{1-\\cos2x}2$ 再积；$\\ln$ 型的系数与符号（$(3-x)'=-1$）别丢",
    '★★ 第二类换元算完必回代；分部后新积分必须"更好积"，否则 u 选反了',
  ],
  explanation: `## 覆盖点与建议用时
覆盖：凑微分认内层导数（T1）、三角降幂（T2）、假分式拆项 + 凑 $d(\\arctan x)$（T3）、第二换元与分部接力（T4）。
建议 25 分钟：每题 5~7 分钟，做完一律对结果求导回代验算一次。
互逆关系与部分分式的速判题见 calb1-dr5；方法表回看 calb1-le4。`,
    examples: [
    {
      question: '【填空】（大作业 填空第3题）求 $\\displaystyle\\int\\dfrac{dx}{x(1+\\ln x)}$。',
      steps: [
        { t: '凑微分：$\\dfrac{dx}x=d(\\ln x)=d(1+\\ln x)$', d: '内层 1+ln x 的导数恰是 1/x', ref: 'calb1-le4' },
        { t: '原式 $=\\int\\dfrac{d(1+\\ln x)}{1+\\ln x}=\\ln|1+\\ln x|+C$', d: '基本积分表 $\\int\\frac{du}u=\\ln|u|+C$', ref: 'calb1-le4' },
      ],
      answer: '**$\\ln|1+\\ln x|+C$**',
    },
    {
      question: '【填空】（大作业 填空第4题）求 $\\displaystyle\\int\\sin^2x\\,dx$。',
      steps: [
        { t: '降幂：$\\sin^2x=\\dfrac{1-\\cos2x}2$', d: '倍角公式降幂是三角平方积分的第一动作', ref: 'calb1-le4' },
        { t: '积分：$\\dfrac12\\int(1-\\cos2x)\\,dx=\\dfrac x2-\\dfrac{\\sin2x}4+C$', d: '$\\int\\cos2x\\,dx=\\dfrac{\\sin2x}2$，系数别忘了折半', ref: 'calb1-le4' },
      ],
      answer: '**$\\dfrac x2-\\dfrac{\\sin2x}4+C$**',
    },
    {
      question: '【计算】（大作业 填空第5题）求 $\\displaystyle\\int\\dfrac{x^2+\\arctan x}{1+x^2}\\,dx$。',
      steps: [
        { t: '拆分：$\\dfrac{x^2+\\arctan x}{1+x^2}=\\left(1-\\dfrac1{1+x^2}\\right)+\\dfrac{\\arctan x}{1+x^2}$', d: '假分式先拆成"多项式 + 真分式"', ref: 'calb1-le4' },
        { t: '前段积得 $x-\\arctan x$；后段凑 $d(\\arctan x)=\\dfrac{dx}{1+x^2}$，得 $\\dfrac{(\\arctan x)^2}2$', d: '凑微分 + 幂函数积分', ref: 'calb1-le4' },
        { t: '合并：$x-\\arctan x+\\dfrac{(\\arctan x)^2}2+C$', d: '线性性质合并为一个 C', ref: 'calb1-le4' },
      ],
      answer: '**$x-\\arctan x+\\dfrac{(\\arctan x)^2}2+C$**',
    },
    {
      question: '【计算】（大作业 计算第4题）求 $\\displaystyle\\int e^{\\sqrt x}\\,dx$。',
      steps: [
        { t: '令 $t=\\sqrt x$，则 $x=t^2$，$dx=2t\\,dt$，原式 $=\\int 2t\\,e^t\\,dt$', d: '第二类换元去根号；换元三件套：设、微分、代入', ref: 'calb1-le4' },
        { t: '分部：$u=2t$，$dv=e^t dt$，$\\int 2t e^t dt=2t\\,e^t-\\int2e^t\\,dt=2(t-1)e^t+C$', d: '幂 × 指数，幂做 u 每次降一次幂', ref: 'calb1-le4' },
        { t: '回代 $t=\\sqrt x$：原式 $=2e^{\\sqrt x}(\\sqrt x-1)+C$', d: '第二类换元必须回代，别把 t 留在答案里', ref: 'calb1-le4' },
      ],
      answer: '**$2e^{\\sqrt x}(\\sqrt x-1)+C$**',
    },
  ],
}
const dr5 = {
  id: 'calb1-dr5',
  title: '选择题 · 集中讲练',
  level: 'key',
  summary: '四章 20 道选择题集中评测：概念辨析与计算速判按章混排，配排除法、特值法、极限检验与图形判断四大技巧。',
  keyPoints: [
    '★★★ 概念题先找反例：$y=x^3$（驻点非极值）、$|x|$（连续不可导）、$x\\sin\\tfrac1x$（有界×无穷小）',
    "★★ 积分选项秒判：$\\int f'dx$ 没带 C、$d\\int f\\,dx$ 没带 dx 的直接排除",
    "★★ 图形口诀：$f'$ 定增减、$f''$ 定凹凸；极值看 $f'$ 变号，拐点看 $f''$ 变号",
  ],
  explanation: `## 选择题四大技巧
- **排除法**：概念题逐项找反例最快——驻点非极值找 $y=x^3$，连续不可导找 $|x|$，积分选项缺 $C$、缺 $dx$ 直接划掉。
- **特值法**：比无穷小阶数、判凹凸单调，代 $x\\to0$ 展开首项，或用 $y=\\ln x$（增且凸）、$y=x^2$ 这类标准图形验证。
- **极限检验**：积分选项对结果求导回代；渐近线选项代 $x\\to\\infty$ 与分母零点逐一验证。
- **图形判断**：$f\'>0$ 增、$f\'\'<0$ 凸；极值看 $f\'$ 变号、拐点看 $f\'\'$ 变号，草图上标符号最稳。
20 题建议 30 分钟完成；错题按章回看 calb1-le1~le4 对应讲解课。`,
    examples: [
    {
      question: '【选择】（大作业 选择第4题）下列函数中，在 $x=0$ 补充定义后可成为连续函数的是____。（A）$f(x)=\\dfrac2x\\sin\\dfrac x2$；（B）$f(x)=e^{\\frac1x}$；（C）$f(x)=\\sin\\dfrac1x$；（D）$f(x)=\\dfrac1x-\\dfrac{1+x}{x^2}$',
      steps: [
        { t: '判标准：补定义后连续 ⇔ 该点极限存在（即可去间断点）', d: '可去间断点 = 极限存在但不等于函数值', ref: 'calb1-le1' },
        { t: 'A：$\\dfrac2x\\sin\\dfrac x2=\\dfrac{\\sin(x/2)}{x/2}\\to1$，极限存在，补 $f(0)=1$ 即连续 ✔', d: '第一重要极限', ref: 'calb1-le1' },
        { t: 'B：$x\\to0^-$ 得 0、$x\\to0^+$ 得 $+\\infty$，右极限不存在 ✗；C：$\\sin\\dfrac1x$ 振荡无极限 ✗', d: '高频左右必分函数 + 振荡不存在', ref: 'calb1-le1' },
        { t: 'D：通分 $\\dfrac{x-(1+x)}{x^2}=\\dfrac{-1}{x^2}\\to-\\infty$ ✗', d: '先化简再取极限', ref: 'calb1-le1' },
      ],
      answer: '**选 A**（B、C、D 的极限都不存在，补充定义也救不回来）',
    },
    {
      question: '【选择】（大作业 选择第10题）在区间 $(a,b)$ 内 $f\'>0$ 且 $f\'\'<0$，则 $f$ 在此区间____。（A）单调增加，曲线上凸；（B）单调减少，曲线上凹；（C）单调减少，曲线上凸；（D）单调增加，曲线上凹',
      steps: [
        { t: "一阶导定增减：$f\'>0$ ⇒ 单调增加，排除 B、C", d: '单调性判别', ref: 'calb1-le3' },
        { t: "二阶导定凹凸：$f\'\'<0$ ⇒ 上凸（用 $y=\\ln x$ 验证：增且凸），排除 D", d: '凹凸判别 + 特值法验证', ref: 'calb1-le3' },
      ],
      answer: '**选 A：单调增加，曲线上凸**（B、C 增减判反，D 凹凸判反）',
    },
    {
      question: '【选择】（大作业 同型）曲线 $y=\\dfrac1{x-1}$ 的渐近线是____。（A）$x=1$（铅垂）与 $y=0$（水平）；（B）仅 $x=1$；（C）仅 $y=0$；（D）$y=x-1$',
      steps: [
        { t: '分母零点 $x=1$：$y\\to\\infty$ ⇒ 铅垂渐近线 $x=1$', d: '渐近线三查之一', ref: 'calb1-le3' },
        { t: '$x\\to\\infty$：$y\\to0$ ⇒ 水平渐近线 $y=0$；$k=\\lim\\dfrac yx=0$ ⇒ 无斜渐近线', d: '水平与斜渐近线同一方向互斥', ref: 'calb1-le3' },
        { t: 'B、C 各漏查一条；D 把渐近线当成曲线自身，错', d: '三查齐全才不丢分', ref: 'calb1-le3' },
      ],
      answer: '**选 A**',
    },
  ],
  quiz: [
    { q: '已知 $f(x)$ 的定义域为 $[0,1]$，则 $f(\\arctan x)$ 的定义域为', options: ['$[0,\\tan 1]$', '$[-1,1]$', '$[0,1]$', '$[0,\\tfrac\\pi4]$'], answer: 0, explain: '$0\\le\\arctan x\\le1 \\Rightarrow 0\\le x\\le\\tan 1$（大作业填空7），注意 $\\arctan$ 单调且值域有限。' },
    { q: '$\\lim\\limits_{x\\to1}\\dfrac{\\sin(x^2-1)}{x-1}=$', options: ['$2$', '$1$', '$0$', '不存在'], answer: 0, explain: '$\\sin(x^2-1)\\sim(x^2-1)=(x-1)(x+1)$，约分后剩 $x+1\\to2$（大作业填空12）。' },
    { q: '$\\lim\\limits_{x\\to\\frac\\pi2}(1+\\cos x)^{3\\sec x}=$', options: ['$e^3$', '$e^2$', '$e$', '$1$'], answer: 0, explain: '令 $t=\\cos x\\to0$，原式 $=(1+t)^{3/t}\\to e^3$（大作业计算2）。' },
    { q: '当 $x\\to0$ 时，与 $\\sin^2x$ 等价的无穷小是', options: ['$2(1-\\cos x)$', '$\\ln(1+x)$', '$\\tan x$', '$e^x-1$'], answer: 0, explain: '$\\sin^2x\\sim x^2$，而 $2(1-\\cos x)\\sim x^2$；B、C、D 都只与 $x$ 等价（大作业选择8）。' },
    { q: '$f(x)=\\begin{cases}e^{1+x}, & x\\le0\\\\ \\tfrac{\\ln(1+x)}x, & x>0\\end{cases}$，则 $x=0$ 是', options: ['跳跃间断点', '可去间断点', '无穷间断点', '连续点'], answer: 0, explain: '左极限 $e$，右极限 $1$，都存在但不相等 → 跳跃（大作业填空14）。' },
    { q: '$f\'_+(x_0)$ 与 $f\'_-(x_0)$ 存在且相等，是 $f$ 在 $x_0$ 可微的', options: ['充分必要条件', '必要不充分条件', '充分不必要条件', '无关条件'], answer: 0, explain: '一元函数可导 ⇔ 可微 ⇔ 左右导数存在且相等（大作业填空1）。' },
    { q: '设 $\\dfrac{d}{dx}f(x)=g(x)$，$h(x)=x^2$，则 $\\dfrac{d}{dx}f[h(x)]=$', options: ['$2x\\,g(x^2)$', '$g(x^2)$', '$2x\\,g(x)$', '$x^2\\,g(x^2)$'], answer: 0, explain: '链式法则：外导 $g(x^2)$ × 内导 $2x$（大作业选择10）。' },
    { q: '设 $f(u)$ 可导且 $y=f(\\ln^3x)$，则 $\\dfrac{dy}{dx}=$', options: ['$\\dfrac{3\\ln^2x}{x}f\'(\\ln^3x)$', "$f'(\\ln^3x)$", '$3\\ln^2x\\,f\'(\\ln^3x)$', '$\\dfrac{3\\ln^2x}{x}\\,[f(\\ln^3x)]\'$'], answer: 0, explain: '链式三层：$f\'\\times3\\ln^2x\\times\\dfrac1x$，D 选项把复合当成乘积记号，错（大作业选择5）。' },
    { q: '一元函数 $f$ 在 $x_0$ 可微的充要条件是', options: ["$f$ 在 $x_0$ 可导", '$f$ 在 $x_0$ 连续', "左右导数都存在", "$\\lim\\limits_{x\\to x_0}f(x)$ 存在"], answer: 0, explain: '一元函数中可微 ⇔ 可导；连续只是必要条件（大作业填空1 同源）。' },
    { q: '$y=f(x)$ 可微，则 $\\Delta y$ 与 $dy$ 的关系是', options: ['$\\Delta y=dy+o(\\Delta x)$', '$\\Delta y=dy$', '$\\Delta y=dy+o(dy)$ 恒不成立', '$\\Delta y$ 与 $dy$ 无关'], answer: 0, explain: 'dy 是 Δy 的线性主部，差是 Δx 的高阶无穷小。' },
    { q: '罗尔定理中，$f$ 在 $[a,b]$ 连续、$(a,b)$ 可导之外，还需要', options: ['$f(a)=f(b)$', "$f'(x)>0$", '$f$ 单调', '$f\'\'$ 存在'], answer: 0, explain: '端点等值是罗尔区别于拉格朗日的唯一条件。' },
    { q: '洛必达法则可以直接使用的条件是', options: ['0/0 或 ∞/∞ 型（且导数比极限存在或为 ∞）', '任何未定式', '0·∞ 型直接用', '1+∞ 型'], answer: 0, explain: '三前提：未定式、可导、导数比极限存在（或 ∞）；0·∞ 要先转化，1^∞ 走 e 套路。' },
    { q: '$\\lim\\limits_{x\\to0}\\dfrac{x-\\sin x}{x^3}=$', options: ['$\\dfrac16$', '$0$', '$\\dfrac12$', '$1$'], answer: 0, explain: '$\\sin x=x-\\dfrac{x^3}6+\\cdots$，或洛必达三次（复习精选计算1 的骨架）。' },
    { q: '点 $(x_0, f(x_0))$ 是拐点的条件是', options: ["$f''$ 在 $x_0$ 两侧变号", "$f''(x_0)=0$ 即可", "$f'(x_0)=0$", '$f$ 在 $x_0$ 间断'], answer: 0, explain: "f''=0 只是候选，必须两侧变号；f'' 不存在的点也可能变号成为拐点。参考答案对应大作业复习精选计算9。" },
    { q: '曲线 $y=\\dfrac x{(x-1)(x-2)}$ 的渐近线条数', options: ['$3$ 条', '$1$ 条', '$2$ 条', '$0$ 条'], answer: 0, explain: '铅垂 $x=1$、$x=2$，水平 $y=0$（$x\\to\\infty$ 时 $\\sim\\dfrac1x\\to0$），共 3 条。' },
    { q: '$\\int f\'(x)dx=$', options: ['$f(x)+C$', '$f(x)$', "$f'(x)+C$", '$F(x)+C$'], answer: 0, explain: '先导后积差常数；不写 C 直接判错。' },
    { q: '下列错误的是', options: ['$\\displaystyle\\int\\frac{dx}{1+x^2}=\\ln(1+x^2)+C$', '$\\displaystyle\\int\\frac{dx}x=\\ln|x|+C$', '$\\displaystyle\\int\\frac{dx}{\\sqrt{1-x^2}}=\\arcsin x+C$', '$\\displaystyle\\int e^x dx=e^x+C$'], answer: 0, explain: 'A 的正确答案是 $\\arctan x+C$；对 $\\ln(1+x^2)$ 求导是 $\\dfrac{2x}{1+x^2}$，与被积函数不符。' },
    { q: '$\\displaystyle\\int\\dfrac{e^{\\sqrt x}}{\\sqrt x}\\,dx=$', options: ['$2e^{\\sqrt x}+C$', '$e^{\\sqrt x}+C$', '$2e^{\\sqrt x}(\\sqrt x-1)+C$', '$\\dfrac{e^{\\sqrt x}}{2\\sqrt x}+C$'], answer: 0, explain: '$d\\sqrt x=\\dfrac{dx}{2\\sqrt x}$，凑微分得 $2\\int e^{\\sqrt x}d\\sqrt x$；D 是对 $\\sqrt x$ 求导的混淆。' },
    { q: '$\\displaystyle\\int xe^x\\,dx=$', options: ['$xe^x-e^x+C$', '$e^x(x+1)+C$', '$xe^x+C$', '$\\dfrac{x^2}2e^x+C$'], answer: 0, explain: '幂做 u：$xe^x-e^x+C$；D 把乘积当幂函数积分，错。' },
    { q: '$\\displaystyle\\int\\dfrac{x+3}{(x-3)(x-2)}\\,dx=$', options: ['$6\\ln|x-3|-5\\ln|x-2|+C$', '$\\ln|(x-3)(x-2)|+C$', '$6\\ln|x-2|-5\\ln|x-3|+C$', '$\\arctan\\dfrac x{(x-3)(x-2)}+C$'], answer: 0, explain: '拆 $\\dfrac6{x-3}-\\dfrac5{x-2}$ 分别积分（复习精选填空6 同型）。' },
  ],
}

export default {
  chapters: [
    {
      id: 'calb1-l',
      type: 'lecture',
      title: '讲解 · 四章方法与例题',
      lessons: [le1, le2, le3, le4],
    },
    {
      id: 'calb1-d',
      type: 'drills',
      title: '习题 · 章节评测',
      lessons: [dr1, dr2, dr3, dr4, dr5],
    },
  ],
}
