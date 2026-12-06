/* 高等数学 B2 · 正课数据（三板块重构：讲解 → 习题）
 * 素材来源：《高等数学 B2》第五～八章大作业扫描卷（含参考答案），重组为两个板块：
 *   calb2-l (type: 'lecture')  讲解 · 四章方法与例题 —— 4 课，每课"方法清单表格 + 每个核心方法 1 道例题"
 *   calb2-d (type: 'drills')   习题 · 章节评测     —— 4 课章节习题课（第五～八章各一课，非选择题由易到难）
 *                              + calb2-dr5 选择题 · 集中讲练（汇集原四章大作业选择题 20 题）
 * ref 只指向本文件内 calb2-le1~le4 / calb2-dr1~dr5；期末冲刺内容见 calb2-review.js（另行维护，互不重复）。
 */
export default {
  chapters: [
    /* ================= 板块一：讲解 ================= */
    {
      id: 'calb2-l',
      type: 'lecture',
      title: '讲解 · 四章方法与例题',
      lessons: [
        {
          id: 'calb2-le1',
          title: '第五章 · 微分方程方法清单',
          level: 'core',
          summary: '一张方法表识别五类微分方程（可分离、齐次、一阶线性、二阶常系数、可降阶），每个核心方法配一道大作业真题分步解。',
          keyPoints: [
            "★★★ 第一步永远是识别类型：右端 $=f(x)\\cdot g(y)$ 可分离、只含 $\\frac{y}{x}$ 齐次、$y\'+P(x)y=Q(x)$ 套公式、含 $y^n$ 幂是伯努利",
            "★★★ 二阶常系数先写特征方程 $r^2+pr+q=0$，按根三情形写通解；非齐次 $\\lambda$ 是特征根必须补因子 x",
            "★★ 解完必做三查：回代了吗（$u=\\frac{y}{x}$、$z=y^{1-n}$）、绝对值丢了吗、C 用初始条件定了吗",
            "★★ 应用题先把“斜率条件”翻译成微分方程，再由过点条件定 C",
          ],
          explanation: `一阶方程第一步永远是**识别类型**（对号下表"适用"列）；二阶先问两句：是否常系数？缺不缺变量？

| 方法 | 口诀/要点 | 适用 |
| --- | --- | --- |
| 可分离变量 | 分离 $\\frac{dy}{g(y)}=f(x)dx$ → 两边积分 → 定 C | 右端 $=f(x)\\cdot g(y)$ |
| 齐次方程 | 令 $y=ux$，$y\'=u+xu\'$，解完回代 $u=\\frac{y}{x}$ | 右端只含 $\\frac{y}{x}$ |
| 一阶线性 | 套通解公式，两处指数一负一正 | $y\'+P(x)y=Q(x)$ |
| 伯努利 | 除以 $y^n$，令 $z=y^{1-n}$ 化线性 | 右端多一个 $y^n$ 幂 |
| 二阶常系数齐次 | 特征方程 $r^2+pr+q=0$，按根三情形写通解 | $y\'\'+py\'+qy=0$ |
| 非齐次特解 | 设 $y^*=x^ke^{\\lambda x}Q_m(x)$，λ 是特征根补 x | $e^{\\lambda x}P_m(x)$ 型 |
| 可降阶 | 缺 y 令 $p=y\'$，先解 p 再积分回 y | 不显含 y 的二阶方程 |

易错三处：ln 通解丢绝对值；$\\lambda$ 恰为特征根忘补因子 x；应用题没把"斜率条件"翻译成方程就动笔。`,
          formulas: [
            { name: '可分离变量方程', tex: "\\frac{dy}{dx}=\\frac{f(x)}{g(y)} \\iff \\int g(y)\\,dy=\\int f(x)\\,dx+C", note: 'g(y)≠0；ln 通解带绝对值' },
            { name: '一阶线性方程通解公式', tex: "y'+P(x)y=Q(x) \\Rightarrow y=e^{-\\int P\\,dx}\\left(\\int Q(x)\\,e^{\\int P\\,dx}\\,dx+C\\right)", note: '两处指数一负一正，抄反全错' },
            { name: '伯努利方程替换', tex: "y'+P(x)y=Q(x)y^n \\xrightarrow{\\;z=y^{1-n}\\;} z'+(1-n)Pz=(1-n)Q", note: 'n=0 或 1 时退化为线性方程' },
            { name: '二阶常系数齐次通解', tex: "r^2+pr+q=0:\\ \\Delta>0\\Rightarrow Y=C_1e^{r_1x}+C_2e^{r_2x};\\ \\Delta=0\\Rightarrow Y=(C_1+C_2x)e^{r_1x};\\ \\Delta<0\\Rightarrow Y=e^{\\alpha x}(C_1\\cos\\beta x+C_2\\sin\\beta x)", note: 'r=α±βi 为共轭复根' },
            { name: '非齐次特解的设法', tex: "y''+py'+qy=e^{\\lambda x}P_m(x)\\Rightarrow y^*=x^ke^{\\lambda x}Q_m(x)", note: 'λ 非特征根 k=0；单根 k=1；重根 k=2' },
          ],
                    examples: [
            {
              question: '例1（计算）解微分方程 $\\tan x\\cdot\\frac{dy}{dx}-y=5$。',
              steps: [
                { t: '移项 $\\tan x\\frac{dy}{dx}=y+5$，分离 $\\frac{dy}{y+5}=\\cot x\\,dx$', d: '右端可写成 x 的函数乘 y 的函数，判定为可分离变量方程' },
                { t: '两边积分 $\\ln|y+5|=\\ln|\\sin x|+\\ln C$', d: '基本积分公式 $\\int\\cot x\\,dx=\\ln|\\sin x|+C$；ln 要带绝对值' },
                { t: '合并对数得 $y+5=C\\sin x$，即 $y=C\\sin x-5$', d: '去绝对值后正负号并入任意常数 C' },
              ],
              answer: '**通解 $y=C\\sin x-5$（C 为任意常数）**',
            },
            {
              question: '例2（计算）求 $xy\'+y=xe^x$ 满足 $y(1)=1$ 的特解。',
              steps: [
                { t: '认出 $xy\'+y=(xy)\'$，方程即 $(xy)\'=xe^x$', d: '乘积求导公式 $(xy)\'=xy\'+y$；看到 xy′+y 先凑全导数，比套公式快' },
                { t: '两边积分 $xy=\\int xe^x\\,dx=(x-1)e^x+C$', d: '分部积分 $\\int xe^x dx=(x-1)e^x+C$', ref: 'calb2-le2' },
                { t: '通解 $y=\\frac{(x-1)e^x+C}{x}$，代入 $y(1)=1$ 得 $C=1$', d: '初始条件确定任意常数' },
              ],
              answer: '**$y=\\frac{(x-1)e^x}{x}+\\frac{1}{x}$**',
            },
            {
              question: '例3（计算）求 $2y\'\'+y\'-y=2e^x$ 的通解。',
              steps: [
                { t: '特征方程 $2r^2+r-1=0$，$(2r-1)(r+1)=0$，得 $r_1=\\frac12,\\ r_2=-1$', d: '常系数齐次先解特征方程' },
                { t: '齐次通解 $Y=C_1e^{-x}+C_2e^{x/2}$', d: '两不等实根情形' },
                { t: '$\\lambda=1$ 不是特征根，设 $y^*=Ae^x$，代入得 $2A+A-A=2A=2$，$A=1$', d: '特解设法 $y^*=x^ke^{\\lambda x}Q_m(x)$，λ 非特征根取 k=0' },
                { t: '通解 $y=Y+y^*$', d: '非齐次通解 = 齐次通解 + 一个特解' },
              ],
              answer: '**$y=C_1e^{-x}+C_2e^{x/2}+e^x$**',
            },
            {
              question: "例4（计算）求 $(1+x^2)y''=2xy'$ 满足 $y(0)=1,\\ y'(0)=3$ 的特解。",
              steps: [
                { t: "方程不显含 y，令 $p=y'$，则 $p'=y''$", d: '缺 y 型可降阶方程：把 y′ 当新未知函数降一阶' },
                { t: "化为 $(1+x^2)p'=2xp$，分离 $\\frac{dp}{p}=\\frac{2x\\,dx}{1+x^2}$，积分得 $p=C_1(1+x^2)$", d: '降阶后是可分离变量方程；由 $p(0)=3$ 得 $C_1=3$' },
                { t: "再积分 $y=3x+x^3+C_2$，由 $y(0)=1$ 得 $C_2=1$", d: '初始条件分两次用：y′(0) 定 p，y(0) 定 y' },
              ],
              answer: '**$y=x^3+3x+1$**',
            },
          ],
          quiz: [
          {
                    "q": "下列哪个微分方程是可分离变量方程？",
                    "options": [
                              "$y'=\\tan x\\cdot y$",
                              "$y'+P(x)y=Q(x)$",
                              "$y'=\\phi\\left(\\frac{y}{x}\\right)$",
                              "$y'=P(x)y+Q(x)y^n$"
                    ],
                    "answer": 0,
                    "explain": "右端能写成 $f(x)\\cdot g(y)$ 才可分离；②④ 是一阶线性 / 伯努利，③ 是齐次方程。"
          },
          {
                    "q": "一阶线性方程 $y'+P(x)y=Q(x)$ 的通解公式中，两个 $e^{\\int P\\,dx}$ 的符号是？",
                    "options": [
                              "都是正号",
                              "都是负号",
                              "一负一正（前负后正）",
                              "一正一负（前正后负）"
                    ],
                    "answer": 2,
                    "explain": "$y=e^{-\\int P\\,dx}\\left(\\int Q\\,e^{\\int P\\,dx}dx+C\\right)$——指数先负后正，抄反全错。"
          },
          {
                    "q": "方程 $y''+py'+qy=0$ 的特征方程有两个不等实根 $r_1,r_2$，通解是？",
                    "options": [
                              "$Y=C_1e^{r_1x}+C_2e^{r_2x}$",
                              "$Y=(C_1+C_2x)e^{r_1x}$",
                              "$Y=e^{\\alpha x}(C_1\\cos\\beta x+C_2\\sin\\beta x)$",
                              "$Y=C_1\\cos r_1x+C_2\\sin r_2x$"
                    ],
                    "answer": 0,
                    "explain": "$\\Delta>0$ 两不等实根，套 $C_1e^{r_1x}+C_2e^{r_2x}$；重根才是 $(C_1+C_2x)e^{rx}$。"
          },
          {
                    "q": "非齐次方程 $y''+py'+qy=e^{\\lambda x}P_m(x)$，当 $\\lambda$ 是特征方程的单根时，特解应设？",
                    "options": [
                              "$y^*=e^{\\lambda x}Q_m(x)$",
                              "$y^*=xe^{\\lambda x}Q_m(x)$",
                              "$y^*=x^2e^{\\lambda x}Q_m(x)$",
                              "$y^*=Q_m(x)$"
                    ],
                    "answer": 1,
                    "explain": "$\\lambda$ 非特征根 k=0、单根 k=1、重根 k=2，对应补 $x^k$ 因子。"
          },
          {
                    "q": "伯努利方程 $y'+P(x)y=Q(x)y^n$ 的替换是？",
                    "options": [
                              "$z=y^n$",
                              "$z=y^{1-n}$",
                              "$z=\\ln y$",
                              "$z=e^y$"
                    ],
                    "answer": 1,
                    "explain": "除以 $y^n$ 后令 $z=y^{1-n}$，$z'=(1-n)y^{-n}y'$ 化为线性方程。"
          }
],
        },
        {
          id: 'calb2-le2',
          title: '第六章 · 定积分方法清单',
          level: 'core',
          summary: '计算四件套（换元换限、分部选 u、奇偶对称、变上限求导）+ 应用三步（交点 → 定上下 → 积分），面积与旋转体一个模板。',
          keyPoints: [
            "★★★ 换元必换限：换成新变量的范围后算到底、不回代；凑微分（不引入新变量）才免换限",
            "★★★ 对称区间先判奇偶再动笔：奇函数归零、偶函数倍半，逐项拆开分别判",
            "★★★ 应用题三步：联立求交点 → 定上下（或左右）→ 积分；旋转体别忘乘 $\\pi$",
            "★★ 变上限求导上下限都走链式：$\\Phi\'=f(u)u\'-f(v)v\'$",
          ],
          explanation: `计算题九成被"换元 + 分部"覆盖，动笔前先扫区间与结构。

| 方法 | 口诀/要点 | 适用 |
| --- | --- | --- |
| 凑微分/换元 | 见根式令根式、见 $\\frac1x$ 想对数；换元必换限 | 含根式、复合结构的被积函数 |
| 分部积分 | u 按"反、对、幂、指、三"选；$e^{ax}\\cos bx$ 型分部两次解方程 | 幂×指、指×三角 |
| 奇偶对称性 | 奇归零、偶倍半，逐项拆开判 | 对称区间 $[-a,a]$ |
| 变上限求导 | $\\Phi\'=f(u)u\'-f(v)v\'$，上下限都走链式 | 上限（下限）含 x |
| 面积 | 联立交点定限 → 上减下 | 平面图形 |
| 旋转体 | 绕 x 轴圆盘 $\\pi\\int f^2dx$；绕 y 轴柱壳 $2\\pi\\int xf\\,dx$ 免反解 | 旋转体体积 |

易错提醒：分部两次必须选同类 u，否则循环对不上；体积公式漏乘 $\\pi$ 是卷面常客。`,
          formulas: [
            { name: '定积分换元', tex: "\\int_a^b f(g(x))g'(x)\\,dx=\\int_{g(a)}^{g(b)}f(t)\\,dt", note: '换元同时换上下限，不回代' },
            { name: '分部积分', tex: "\\int_a^b u\\,dv=[uv]_a^b-\\int_a^b v\\,du", note: '反三角、对数优先当 u' },
            { name: '奇偶对称性', tex: "\\int_{-a}^{a}f(x)dx=\\begin{cases}0, & f\\text{ 为奇函数}\\\\ 2\\int_0^a f(x)dx, & f\\text{ 为偶函数}\\end{cases}", note: '区间必须关于原点对称' },
            { name: '变上限积分求导', tex: "\\Phi(x)=\\int_{v(x)}^{u(x)}f(t)\\,dt \\Rightarrow \\Phi'(x)=f(u(x))u'(x)-f(v(x))v'(x)", note: '上下限各乘一次链式法则' },
            { name: '平面图形面积', tex: "S=\\int_a^b\\lvert f(x)-g(x)\\rvert\\,dx", note: '先求交点；Y 型对称地用 ∫(右−左)dy' },
            { name: '旋转体体积', tex: "V_x=\\pi\\int_a^b f^2(x)\\,dx;\\quad V_y=2\\pi\\int_a^b xf(x)\\,dx", note: '圆盘法 / 柱壳法；两曲线间用 π∫(R²−r²)' },
          ],
                    examples: [
            {
              question: "例1（计算）$\\int_{-1}^{1}\\frac{x\\,dx}{\\sqrt{5-4x}}$。",
              steps: [
                { t: "令 $u=\\sqrt{5-4x}$，即 $x=\\frac{5-u^2}{4}$，$dx=-\\frac{u}{2}du$；限变为 $u:3\\to1$", d: '整体换元令根式为新变量，换元必换限' },
                { t: '原式 $=\\frac18\\int_1^3(5-u^2)du$', d: '代入化简，约去 u' },
                { t: '$=\\frac18\\left[5u-\\frac{u^3}{3}\\right]_1^3=\\frac16$', d: '牛顿—莱布尼茨公式' },
              ],
              answer: '**$\\frac{1}{6}$**',
            },
            {
              question: '例2（计算）$\\int_0^1 xe^{-x}\\,dx$。',
              steps: [
                { t: '设 $u=x,\\ dv=e^{-x}dx$，则 $du=dx,\\ v=-e^{-x}$', d: '分部积分：幂函数优先当 u（"反、对、幂、指、三"）' },
                { t: '原式 $=\\left[-xe^{-x}\\right]_0^1+\\int_0^1e^{-x}dx=-e^{-1}+(1-e^{-1})$', d: '分部公式 ∫u dv = uv − ∫v du' },
              ],
              answer: '**$1-\\frac{2}{e}$**',
            },
            {
              question: '例3（计算）$\\int_{-1/2}^{1/2}\\frac{\\arcsin x+1}{\\sqrt{1-x^2}}\\,dx$。',
              steps: [
                { t: '拆两项：$\\frac{\\arcsin x}{\\sqrt{1-x^2}}$ 是奇函数，对称区间上积分为 0', d: '奇偶对称性：arcsin x 奇 × 偶 = 奇，整项归零' },
                { t: '剩 $\\int_{-1/2}^{1/2}\\frac{dx}{\\sqrt{1-x^2}}=\\left[\\arcsin x\\right]_{-1/2}^{1/2}=\\frac{\\pi}{6}+\\frac{\\pi}{6}$', d: '偶函数部分照常积分（牛顿—莱布尼茨）' },
              ],
              answer: '**$\\frac{\\pi}{3}$**',
            },
            {
              question: '例4（应用）由 $y=x^3,\\ x=2,\\ y=0$ 围成的图形，分别绕 x 轴及 y 轴旋转，求两个旋转体的体积。',
              steps: [
                { t: '绕 x 轴（圆盘法）：$V_x=\\pi\\int_0^2(x^3)^2dx=\\pi\\int_0^2x^6dx=\\frac{128\\pi}{7}$', d: '圆盘法 $V=\\pi\\int f^2(x)dx$，别忘乘 π' },
                { t: '绕 y 轴（柱壳法）：$V_y=2\\pi\\int_0^2x\\cdot x^3dx=2\\pi\\cdot\\frac{32}{5}=\\frac{64\\pi}{5}$', d: '柱壳法免反解 $x=\\sqrt[3]{y}$；也可垫圈法 π∫₀⁸(4−y^{2/3})dy 验证' },
              ],
              answer: '**$V_x=\\frac{128\\pi}{7},\\quad V_y=\\frac{64\\pi}{5}$**',
            },
          ],
          quiz: [
          {
                    "q": "计算 $\\int_0^1 x\\sqrt{1-x^2}\\,dx$ 用换元 $u=1-x^2$ 时，正确的限变换是？",
                    "options": [
                              "$u: 1\\to 0$",
                              "$u: 0\\to 1$",
                              "$u: 1\\to 1$",
                              "$u: 0\\to 0$"
                    ],
                    "answer": 0,
                    "explain": "换元必换限：$x=0$ 时 $u=1$，$x=1$ 时 $u=0$，故 $u:1\\to0$。"
          },
          {
                    "q": "$\\int_{-1}^{1}\\left(x^3+\\sin x\\right)dx=$",
                    "options": [
                              "$0$",
                              "$2$",
                              "$1$",
                              "$-1$"
                    ],
                    "answer": 0,
                    "explain": "$x^3$ 与 $\\sin x$ 都是奇函数，对称区间上逐项归零，原式 $=0$。"
          },
          {
                    "q": "$\\Phi(x)=\\int_0^{x^2}\\sin t\\,dt$，则 $\\Phi'(x)=$",
                    "options": [
                              "$\\sin x^2$",
                              "$2x\\sin x^2$",
                              "$x^2\\sin x^2$",
                              "$\\sin 2x$"
                    ],
                    "answer": 1,
                    "explain": "上限是 $x^2$ 走链式：$\\Phi'=\\sin(x^2)\\cdot(x^2)'=2x\\sin x^2$。"
          },
          {
                    "q": "由 $y=x,\\ y=x^2$ 围成的图形绕 x 轴旋转，体积公式是？",
                    "options": [
                              "$\\pi\\int_0^1\\left(x-x^2\\right)^2dx$",
                              "$\\pi\\int_0^1\\left(x^2-x^4\\right)dx$",
                              "$2\\pi\\int_0^1x\\left(x-x^2\\right)dx$",
                              "$\\pi\\int_0^1\\left(x^4-x^2\\right)dx$"
                    ],
                    "answer": 1,
                    "explain": "垫圈法 $V=\\pi\\int(R^2-r^2)dx=\\pi\\int_0^1(x^2-x^4)dx$（$R=x$ 在下区间大于 $x^2$）。"
          },
          {
                    "q": "变上限积分 $\\Phi(x)=\\int_{v(x)}^{u(x)}f(t)\\,dt$ 的求导结果是？",
                    "options": [
                              "$f(u(x))u'(x)+f(v(x))v'(x)$",
                              "$f(u(x))u'(x)-f(v(x))v'(x)$",
                              "$f(u(x))-f(v(x))$",
                              "$f(u(x))v'(x)-f(v(x))u'(x)$"
                    ],
                    "answer": 1,
                    "explain": "上下限都走链式，上限代入取正、下限代入取负。"
          }
],
        },
        {
          id: 'calb2-le3',
          title: '第七章 · 多元微积分方法清单',
          level: 'key',
          summary: '偏导"当常数求导"、隐函数公式带负号、极值 AC−B² 判别、二重积分先画区域再定限，一张表覆盖第七章四大考点。',
          keyPoints: [
            "★★★ 可微性单向链：偏导连续 ⇒ 可微 ⇒ 连续且偏导存在；所有反向说法全不成立（选择高频）",
            "★★★ 极值流程：解 $z_x=z_y=0$ 得驻点 → 算 $A,B,C$ → $AC-B^2$ 判别，每个驻点都要判；条件极值先试代入消元",
            "★★★ 二重积分先画区域定限；圆域或含 $x^2+y^2$ 用极坐标，$d\\sigma=r\\,dr\\,d\\theta$ 别丢 r",
            "★★ 隐函数公式带负号 $z_x=-\\frac{F_x}{F_z}$；抽象复合求二阶偏导时 $f_1\'$ 仍是复合函数要再走链",
          ],
          explanation: `四大考点一张表，按题目问什么对号入座。

| 方法 | 口诀/要点 | 适用 |
| --- | --- | --- |
| 二重极限 | 两路径不同 → 不存在；夹逼 $2\\lvert xy\\rvert\\le x^2+y^2$ 证存在 | 判极限存在性 |
| 偏导数 | 其余变量当常数；定点可"先代值再求导" | 显式/复合函数 |
| 隐函数 | 构造 $F$，套 $z_x=-\\frac{F_x}{F_z}$，负号别丢 | $F(x,y,z)=0$ |
| 极值 | 驻点 → $A,B,C$ → $AC-B^2$ 判别；约束用代入或拉格朗日 | 极值与经济应用 |
| 二重积分 | 先画区域定限；圆域/含 $x^2+y^2$ 用极坐标，$d\\sigma=r\\,dr\\,d\\theta$ | 直角/极坐标 |

关系链只记一条主链：偏导连续 ⇒ 可微 ⇒ 连续且偏导存在——"偏导存在 ⇒ 连续"在一元成立、在二元不成立。经济应用（定价、用料）先建模：目标函数 + 约束 + 驻点唯一性说明。`,
          formulas: [
            { name: '基本不等式', tex: "2\\lvert xy\\rvert\\le x^2+y^2", note: '夹逼二重极限的主力工具' },
            { name: '全微分', tex: 'dz=\\frac{\\partial z}{\\partial x}dx+\\frac{\\partial z}{\\partial y}dy', note: '可微的线性主部' },
            { name: '链式法则（抽象复合）', tex: "z=f\\left(xy,\\tfrac{y}{x}\\right)\\Rightarrow \\frac{\\partial z}{\\partial x}=y f_1'-\\frac{y}{x^2}f_2'", note: 'f₁′ 表示对第 1 个位置变量求导' },
            { name: '隐函数求导公式', tex: "F(x,y,z)=0\\Rightarrow \\frac{\\partial z}{\\partial x}=-\\frac{F_x}{F_z},\\ \\frac{\\partial z}{\\partial y}=-\\frac{F_y}{F_z}", note: '要求 F_z ≠ 0，注意负号' },
            { name: '二元极值判别法', tex: "AC-B^2>0:\\ A<0\\Rightarrow\\text{极大},\\ A>0\\Rightarrow\\text{极小};\\ AC-B^2<0\\Rightarrow\\text{非极值}", note: 'A=f_xx、B=f_xy、C=f_yy 在驻点处的值' },
            { name: '极坐标变换', tex: '\\iint_D f(x,y)d\\sigma=\\int_{\\alpha}^{\\beta}d\\theta\\int_{r_1(\\theta)}^{r_2(\\theta)}f(r\\cos\\theta,r\\sin\\theta)\\,r\\,dr', note: '面积元 dσ = r dr dθ，别丢 r' },
          ],
                    examples: [
            {
              question: '例1（计算）求函数 $z=x^3+2xy-y^2$ 在点 (1,−1) 处的全微分。',
              steps: [
                { t: '$z_x=3x^2+2y$，代 (1,−1) 得 1；$z_y=2x-2y$，代 (1,−1) 得 4', d: '偏导数：其余变量当常数，先代点再算数值' },
                { t: '写出 $dz=z_xdx+z_ydy$', d: '全微分公式' },
              ],
              answer: '**$dz=dx+4dy$**',
            },
            {
              question: '例2（计算）求由方程 $x^2+y^3-z^2=xe^z$ 所确定的函数 $z(x,y)$ 的偏导数。',
              steps: [
                { t: '构造 $F=x^2+y^3-z^2-xe^z$：$F_x=2x-e^z,\\ F_y=3y^2,\\ F_z=-2z-xe^z$', d: '隐函数公式需要三个偏导；$xe^z$ 对 z 求导别漏 $e^z$' },
                { t: '$z_x=-\\frac{F_x}{F_z}=\\frac{2x-e^z}{2z+xe^z}$，$z_y=-\\frac{F_y}{F_z}=\\frac{3y^2}{2z+xe^z}$', d: '公式 $z_x=-F_x/F_z$，负号别丢' },
              ],
              answer: '**$z_x=\\frac{2x-e^z}{2z+xe^z},\\quad z_y=\\frac{3y^2}{2z+xe^z}$**',
            },
            {
              question: '例3（计算）求 $z=x^2-xy+y^2+9x-6y+1$ 的极值，并说明是极大值还是极小值。',
              steps: [
                { t: '解 $z_x=2x-y+9=0,\\ z_y=-x+2y-6=0$，得驻点 $(-4,1)$', d: '驻点：联立两个一阶偏导为零' },
                { t: '$A=z_{xx}=2,\\ B=z_{xy}=-1,\\ C=z_{yy}=2$，$AC-B^2=4-1=3>0$', d: '极值判别法 AC−B²' },
                { t: 'A=2>0，故为极小值：$z(-4,1)=-20$', d: 'A>0 决定极小；每个驻点都要单独判' },
              ],
              answer: '**极小值为 $z(-4,1)=-20$**',
            },
            {
              question: '例4（计算）用极坐标计算 $I=\\iint_D\\sin(x^2+y^2)\\,dxdy$，其中 $D:\\ \\pi\\le x^2+y^2\\le2\\pi$。',
              steps: [
                { t: '半径开平方：$r\\in[\\sqrt\\pi,\\sqrt{2\\pi}]$，$\\theta\\in[0,2\\pi]$，$I=\\int_0^{2\\pi}d\\theta\\int_{\\sqrt\\pi}^{\\sqrt{2\\pi}}\\sin(r^2)\\,r\\,dr$', d: '含 $x^2+y^2$ 的圆环域用极坐标，$d\\sigma=r\\,dr\\,d\\theta$ 别丢 r' },
                { t: '凑微分 $r\\,dr=\\frac12d(r^2)$：内层 $=\\frac12\\left[-\\cos(r^2)\\right]_{\\sqrt\\pi}^{\\sqrt{2\\pi}}=-1$', d: '凑微分 + 牛顿—莱布尼茨（cos 2π=1、cos π=−1）', ref: 'calb2-le2' },
                { t: '$I=2\\pi\\times(-1)=-2\\pi$', d: 'θ 方向积分就是乘 2π' },
              ],
              answer: '**$I=-2\\pi$**',
            },
          ],
          quiz: [
          {
                    "q": "关于多元函数可微性，下列说法正确的是？",
                    "options": [
                              "偏导存在 $\\Rightarrow$ 可微",
                              "可微 $\\Rightarrow$ 连续且偏导存在",
                              "偏导连续 $\\Leftarrow$ 可微",
                              "连续 $\\Rightarrow$ 偏导存在"
                    ],
                    "answer": 1,
                    "explain": "单向链：偏导连续 ⇒ 可微 ⇒ 连续且偏导存在；所有反向说法全不成立。"
          },
          {
                    "q": "$F(x,y,z)=0$ 确定的隐函数 $z=z(x,y)$ 的 $\\frac{\\partial z}{\\partial x}=$",
                    "options": [
                              "$\\frac{F_x}{F_z}$",
                              "$-\\frac{F_x}{F_z}$",
                              "$\\frac{F_z}{F_x}$",
                              "$-\\frac{F_z}{F_x}$"
                    ],
                    "answer": 1,
                    "explain": "隐函数公式带负号：$z_x=-F_x/F_z$（$F_z\\neq0$）。"
          },
          {
                    "q": "设 $z=f(x,y)$ 在驻点 $(x_0,y_0)$ 处 $A=f_{xx}$、$B=f_{xy}$、$C=f_{yy}$，若 $AC-B^2>0$ 且 $A<0$，则？",
                    "options": [
                              "极小值",
                              "极大值",
                              "不是极值",
                              "无法判定"
                    ],
                    "answer": 1,
                    "explain": "$AC-B^2>0$ 有极值，$A>0$ 极小、$A<0$ 极大；$AC-B^2<0$ 不是极值。"
          },
          {
                    "q": "二重积分中圆域或含 $x^2+y^2$ 的被积函数用极坐标时，$d\\sigma=$",
                    "options": [
                              "$dr\\,d\\theta$",
                              "$r\\,dr\\,d\\theta$",
                              "$r^2\\,dr\\,d\\theta$",
                              "$\\frac1r\\,dr\\,d\\theta$"
                    ],
                    "answer": 1,
                    "explain": "极坐标面积元 $d\\sigma=r\\,dr\\,d\\theta$，别丢那个 $r$。"
          },
          {
                    "q": "函数 $z=f(x,y)$ 在 $(x_0,y_0)$ 的全微分是？",
                    "options": [
                              "$dz=f_x\\,dx+f_y\\,dy$",
                              "$dz=f_x+f_y$",
                              "$dz=f_x\\,dy+f_y\\,dx$",
                              "$dz=(f_x+f_y)dxdy$"
                    ],
                    "answer": 0,
                    "explain": "全微分 $dz=\\frac{\\partial z}{\\partial x}dx+\\frac{\\partial z}{\\partial y}dy$，偏导分别配对应微分。"
          }
],
        },
        {
          id: 'calb2-le4',
          title: '第八章 · 无穷级数方法清单',
          level: 'key',
          summary: '判敛路线图（必要条件 → 比 p-级数 → 莱布尼茨 → 绝对/条件）与幂级数三件事：收敛半径、端点判敛、和函数与间接展开。',
          keyPoints: [
            "★★★ 通项不趋 0 立即发散；趋 0 不保证收敛（调和级数）",
            "★★★ 任意项级数三步走：判 $\\sum|u_n|$ → 收敛即绝对收敛；否则莱布尼茨 → 条件收敛；都不满足 → 发散",
            "★★★ 幂级数 $R=\\lim\\left|\\frac{a_n}{a_{n+1}}\\right|$，端点必须单独代入判敛，收敛域写清开闭",
            "★★ 展开/求和答案必带收敛域；几何级数 $\\frac{1}{1-x}$ 是和函数与间接展开的母公式",
          ],
          explanation: `判敛按路线图走，幂级数按三件事走。

| 方法 | 口诀/要点 | 适用 |
| --- | --- | --- |
| 必要条件 | 通项不趋 0 → 秒判发散；趋 0 不保证收敛 | 一切级数第一步 |
| 比较判敛 | 抓大头找同阶 $\\frac1{n^p}$：p>1 收、p≤1 发 | 正项级数 |
| 比值判敛 | 含 $n!$、$a^n$ 时算 $\\rho=\\lim\\frac{u_{n+1}}{u_n}$ | 正项级数 |
| 莱布尼茨 | 单调递减且趋 0 → 收敛 | 交错级数 |
| 绝对/条件 | 先判 $\\sum\\lvert u_n\\rvert$：收→绝对；否则莱布尼茨→条件 | 任意项级数 |
| 半径与域 | $R=\\lim\\lvert\\frac{a_n}{a_{n+1}}\\rvert$，端点单独代入判敛 | 幂级数 |

幂级数流程：半径 → 开区间 → 端点判敛 → 收敛域（半开半闭是常态）。求和与展开用母公式代换：$e^u$、$\\frac{1}{1-u}$、$\\ln(1+x)$，换元/变形/逐项求导积分三板斧，最后永远检查收敛域写了没有。`,
          formulas: [
            { name: '比较判别法（极限形式）', tex: '\\lim_{n\\to\\infty}\\frac{u_n}{v_n}=l\\ (0<l<+\\infty)\\Rightarrow \\sum u_n\\ \\text{与}\\ \\sum v_n\\ \\text{同敛散}', note: '常用 vₙ = 1/nᵖ：p>1 收、p≤1 发' },
            { name: '莱布尼茨判别法', tex: '|u_n|\\ \\text{单调递减且}\\to0\\Rightarrow \\sum(-1)^n|u_n|\\ \\text{收敛}', note: '交错级数专用' },
            { name: '收敛半径', tex: "R=\\lim_{n\\to\\infty}\\left|\\frac{a_n}{a_{n+1}}\\right|", note: '收敛区间 (x₀−R, x₀+R)，端点另判' },
            { name: '几何级数及其导出', tex: '\\sum_{n=0}^{\\infty}x^n=\\frac{1}{1-x}\\ (|x|<1)\\quad\\Rightarrow\\quad \\sum_{n=1}^{\\infty}nx^n=\\frac{x}{(1-x)^2}', note: '逐项求导得到；和函数题的模板' },
            { name: '指数展开', tex: 'e^u=\\sum_{n=0}^{\\infty}\\frac{u^n}{n!}\\quad(u\\in(-\\infty,+\\infty))', note: '代 u=−x² 得 e^{−x²}' },
            { name: '对数展开', tex: '\\ln(1+x)=\\sum_{n=1}^{\\infty}\\frac{(-1)^{n-1}}{n}x^n\\ (-1<x\\le1)', note: '由 1/(1+x) 逐项积分而来，端点补验' },
          ],
                    examples: [
            {
              question: '例1（计算）判定级数 $\\sum_{n=1}^{\\infty}\\frac{\\cos nx}{n^2}$ 的敛散性；若收敛，是绝对收敛还是条件收敛？',
              steps: [
                { t: '取绝对值：$\\left|\\frac{\\cos nx}{n^2}\\right|\\le\\frac1{n^2}$', d: '|cos nx| ≤ 1 有界放缩' },
                { t: '$\\sum\\frac1{n^2}$ 是 $p=2>1$ 的 p-级数，收敛；由比较判别法绝对值级数收敛', d: 'p-级数判敛 + 比较判别法' },
              ],
              answer: '**级数收敛，且为绝对收敛**',
            },
            {
              question: '例2（计算）判定级数 $\\sum_{n=1}^{\\infty}\\frac{n!}{n^n}$ 的敛散性。',
              steps: [
                { t: '通项 $u_n=\\frac{n!}{n^n}>0$，含 $n!$ 用比值判别法', d: '含 n! 的正项级数首选比值法' },
                { t: '$\\rho=\\lim_{n\\to\\infty}\\frac{u_{n+1}}{u_n}=\\lim\\frac{n^n}{(n+1)^n}=\\lim\\left(1-\\frac{1}{n+1}\\right)^n=e^{-1}<1$', d: '重要极限 $\\lim\\left(1+\\frac1n\\right)^n=e$' },
                { t: '$\\rho<1$，级数收敛', d: '比值判别法：ρ<1 收敛，ρ>1 发散' },
              ],
              answer: '**收敛（$\\rho=\\frac1e<1$）**',
            },
            {
              question: '例3（计算）求幂级数 $\\sum_{n=1}^{\\infty}\\frac{1}{n\\cdot3^n}(x-3)^n$ 的收敛域。',
              steps: [
                { t: '$a_n=\\frac{1}{n3^n}$，$R=\\lim\\left|\\frac{a_n}{a_{n+1}}\\right|=\\lim\\frac{3(n+1)}{n}=3$，开区间 $(0,6)$', d: '收敛半径公式；中心平移不改变 R' },
                { t: '端点 $x=0$：$\\sum\\frac{(-1)^n}{n}$ 收敛（交错调和级数）', d: '莱布尼茨判别法' },
                { t: '端点 $x=6$：$\\sum\\frac1n$ 发散（调和级数）', d: 'p=1 的 p-级数发散' },
                { t: '合并得收敛域', d: '收敛域 = 开区间 ∪ 收敛端点' },
              ],
              answer: '**收敛域为 $[0,\\ 6)$**',
            },
            {
              question: '例4（计算）求幂级数 $\\sum_{n=1}^{\\infty}nx^n$ 的和函数。',
              steps: [
                { t: '$R=1$；端点处通项 $n(\\pm1)^n$ 不趋 0，收敛域 $(-1,1)$', d: '先定收敛域，和函数只在收敛域内谈' },
                { t: '$\\sum_{n=1}^{\\infty}nx^n=x\\left(\\sum_{n=0}^{\\infty}x^n\\right)\'=x\\left(\\frac{1}{1-x}\\right)\'=\\frac{x}{(1-x)^2}$', d: '几何级数打底 + 逐项求导' },
                { t: '标注收敛域 $|x|<1$', d: '和函数必须连同收敛域一起写' },
              ],
              answer: '**$s(x)=\\frac{x}{(1-x)^2},\\quad |x|<1$**',
            },
          ],
          quiz: [
          {
                    "q": "若级数 $\\sum u_n$ 的通项 $u_n$ 不趋于 0，则该级数？",
                    "options": [
                              "收敛",
                              "发散",
                              "条件收敛",
                              "无法判断"
                    ],
                    "answer": 1,
                    "explain": "通项不趋 0 是发散的充分条件；但通项趋 0 不保证收敛（如调和级数）。"
          },
          {
                    "q": "$\\sum_{n=1}^{\\infty}\\frac{(-1)^{n-1}}{n}$ 是？",
                    "options": [
                              "发散",
                              "条件收敛",
                              "绝对收敛",
                              "无法判断"
                    ],
                    "answer": 1,
                    "explain": "$\\sum|u_n|=\\sum\\frac1n$ 发散，但交错级数满足莱布尼茨条件（$|u_n|$ 单调减趋 0），故条件收敛。"
          },
          {
                    "q": "幂级数 $\\sum a_nx^n$ 的收敛半径 $R=$",
                    "options": [
                              "$\\lim\\left|\\frac{a_n}{a_{n+1}}\\right|$",
                              "$\\lim\\left|\\frac{a_{n+1}}{a_n}\\right|$",
                              "$\\lim\\sqrt[n]{a_n}$ 的倒数",
                              "$\\lim\\left|a_n a_{n+1}\\right|$"
                    ],
                    "answer": 0,
                    "explain": "$R=\\lim\\left|\\frac{a_n}{a_{n+1}}\\right|$（或 $R=\\frac1{\\lim\\sqrt[n]{|a_n|}}$）。"
          },
          {
                    "q": "几何级数 $\\sum_{n=0}^{\\infty}x^n=\\frac{1}{1-x}$ 的收敛范围是？",
                    "options": [
                              "$|x|<1$",
                              "$|x|\\le1$",
                              "$|x|>1$",
                              "$x\\neq0$"
                    ],
                    "answer": 0,
                    "explain": "几何级数收敛要求 $|x|<1$，这是和函数与间接展开的母公式。"
          },
          {
                    "q": "交错级数 $\\sum(-1)^n|u_n|$ 满足莱布尼茨判别法（$|u_n|$ 单调减且趋于 0）时，该级数？",
                    "options": [
                              "发散",
                              "收敛",
                              "绝对收敛",
                              "通项必趋 1"
                    ],
                    "answer": 1,
                    "explain": "莱布尼茨判别法保证交错级数收敛（但不保证绝对收敛）。"
          }
],
        },
      ],
    },

    /* ================= 板块二：习题 ================= */
    {
      id: 'calb2-d',
      type: 'drills',
      title: '习题 · 章节评测',
      lessons: [
        {
          id: 'calb2-dr1',
          title: '第五章习题课 · 微分方程（5 题）',
          level: 'core',
          summary: '5 道题由易到难：2 道填空（特解形式、由解反求方程）+ 2 道计算（齐次代换、伯努利）+ 1 道应用（曲线方程），建议 25~30 分钟。',
          keyPoints: [
            "★★★ λ 是特征根必须补因子 x：单根补 1 个、重根补 2 个，不补则代入无解",
            "★★ 齐次代换与伯努利替换解完都要回代（$u=\\frac{y}{x}$、$z=y^{1-n}$）；ln 通解别丢绝对值",
            "★★ 由解反求方程：常数解对应特征根 0；应用题先把斜率条件翻译成方程再解",
          ],
          explanation: `覆盖第五章全部五类题：可分离变量、齐次代换、一阶线性（公式与全导数技巧）、伯努利替换、二阶常系数（特解补 x、由解反求方程）与可降阶。方法回顾见讲解课。

建议用时 25~30 分钟：填空两题各 3 分钟，计算与应用题各 6~8 分钟。判型口诀：一阶先看右端结构（乘积→分离、y/x→齐次、yⁿ→伯努利、线性→公式）；二阶先写特征方程。`,
                    examples: [
            {
              question: `填空题（大作业 一、填空第5题）：写出 $y''-2y'-3y=e^{-x}$ 的特解形式并求出它。`,
              steps: [
                { t: '特征方程 $r^2-2r-3=0$，$r_1=3,\\ r_2=-1$；$\\lambda=-1$ 是单特征根', d: '先解特征方程，再定位 λ 在根中的地位', ref: 'calb2-le1' },
                { t: '设 $y^*=Axe^{-x}$（补一个 x），代入方程定出 $A=-\\frac14$', d: 'λ 为单根时特解设 $x^1e^{\\lambda x}$，不补 x 会代不出去' },
              ],
              answer: '**特解 $y^*=-\\frac14xe^{-x}$**',
            },
            {
              question: `填空题（大作业 一、填空第8题）：以 $y=6+2e^{3x}$ 为一个特解的二阶常系数齐次线性微分方程是____。`,
              steps: [
                { t: '把 6 看成 $6e^{0x}$：解中含 $e^{0x}$ 与 $e^{3x}$，特征根 $r_1=0,\\ r_2=3$', d: '齐次方程的解由特征根生成', ref: 'calb2-le1' },
                { t: '特征方程 $(r-0)(r-3)=r^2-3r=0$，还原为 $y\'\'-3y\'=0$', d: '由根反写特征方程：r²↔y″、r↔y′' },
              ],
              answer: "**$y''-3y'=0$**",
            },
            {
              question: `计算题（大作业 四、计算第4题）：解方程 $x\\frac{dy}{dx}=y(\\ln y-\\ln x)$。`,
              steps: [
                { t: '写成 $\\frac{dy}{dx}=\\frac{y}{x}\\ln\\frac{y}{x}$', d: '右端只含 y/x，判定为齐次方程', ref: 'calb2-le1' },
                { t: '令 $y=ux$，$y\'=u+xu\'$，代入得 $u+xu\'=u\\ln u$', d: '齐次方程标准代换' },
                { t: '分离 $\\frac{du}{u(\\ln u-1)}=\\frac{dx}{x}$，积分 $\\ln|\\ln u-1|=\\ln|x|+C_1$', d: '可分离变量；令 w=ln u−1 后左端为 ∫dw/w' },
                { t: '整理 $\\ln u-1=Cx$，回代 $u=\\frac{y}{x}$ 得 $\\ln\\frac{y}{x}=Cx+1$', d: '解出 u 必须回代原变量' },
              ],
              answer: '**$y=xe^{Cx+1}$（C 为任意常数）**',
            },
            {
              question: `计算题（大作业 四、计算第5题）：求 $\\frac{dy}{dx}+\\frac{1}{x}y=x^2y^6$ 的通解。`,
              steps: [
                { t: '这是 $n=6$ 的伯努利方程，令 $z=y^{1-6}=y^{-5}$', d: '伯努利替换 z=y^{1−n}', ref: 'calb2-le1' },
                { t: '化为一阶线性方程 $z\'-\\frac{5}{x}z=-5x^2$', d: '替换公式 z′+(1−n)Pz=(1−n)Q' },
                { t: '积分因子 $x^{-5}$：$(zx^{-5})\'=-5x^{-3}$，积分得 $zx^{-5}=\\frac{5}{2}x^{-2}+C$', d: '一阶线性通解公式' },
                { t: '解出 $z=\\frac{5}{2}x^3+Cx^5$，回代 $z=y^{-5}$', d: '替换变量必须回代' },
              ],
              answer: '**$y^{-5}=Cx^5+\\frac{5}{2}x^3$（即 $\\frac{1}{y^5}=\\frac{5}{2}x^3+Cx^5$）**',
            },
            {
              question: `应用题（大作业 二、选择第3题）：过点 (0,−2) 的曲线，其每一点的切线斜率都比这点的纵坐标大 5，求曲线方程。`,
              steps: [
                { t: '斜率条件即 $y\'=y+5$，分离 $\\frac{dy}{y+5}=dx$', d: '"斜率比纵坐标大 5"翻译成微分方程', ref: 'calb2-le1' },
                { t: '积分得通解 $y=Ce^x-5$；代入 $y(0)=-2$ 得 $C=3$', d: '可分离变量求解，初始条件定 C' },
              ],
              answer: '**$y=3e^x-5$**',
            },
          ],
          chart: {
            title: '第五章 方程识别 → 解法匹配树',
            option: {
              tooltip: { trigger: 'item', triggerOn: 'mousemove' },
              series: [{
                type: 'tree',
                data: [{
                  name: '微分方程',
                  children: [
                    { name: '一阶', children: [
                      { name: '右端=f(x)·g(y) → 可分离变量' },
                      { name: '右端只含 y/x → 令 y=ux（齐次）' },
                      { name: 'y′+P(x)y=Q(x) → 通解公式' },
                      { name: '右端含 yⁿ → 令 z=y^(1−n)（伯努利）' },
                    ]},
                    { name: '二阶', children: [
                      { name: '常系数齐次 → 特征方程三情形' },
                      { name: 'e^(λx)·P(x) 型 → 特解补 x 看特征根' },
                      { name: '缺 y → 令 p=y′ 降阶' },
                    ]},
                  ],
                }],
                top: '4%', left: '18%', bottom: '4%', right: '28%',
                symbolSize: 8,
                itemStyle: { color: '#5E548E' },
                lineStyle: { color: '#B8A9C9' },
                label: { fontSize: 12, color: '#444' },
                leaves: { label: { fontSize: 11, color: '#5E548E' } },
                expandAndCollapse: true,
                initialTreeDepth: 2,
                animationDuration: 300,
              }],
            },
          },
        },
        {
          id: 'calb2-dr2',
          title: '第六章习题课 · 定积分（5 题）',
          level: 'core',
          summary: '5 道题由易到难：整体换元 → 分段函数 → 变上限求导 → 给值求积分（分部）→ 面积应用，建议 30 分钟。',
          keyPoints: [
            "★★★ 换元必换限，换成新变量范围后不再回代；凑微分（不引入新变量）才不用换限",
            "★★ 指数×三角分部两次，两次必须选同类 u，否则循环对不上",
            "★★ 旋转体体积别忘乘 π；对称区间先判奇偶再动笔",
          ],
          explanation: `覆盖第六章五大计算场景：整体换元（根式当新变量）、分段复合被积函数（换元移区间）、变上限求导（上下限都走链式）、给值求积分（分部转移 + 代已知点）、面积应用（交点定限、上减下）。方法回顾见讲解课。

建议用时 30~35 分钟：前三题各 5 分钟，后两题各 8 分钟。动笔顺序：先看区间对称性，再看被积函数结构，最后才选公式。`,
                    examples: [
            {
              question: `计算题（大作业 五、计算第(11)题）：$\\int_1^{e^2}\\frac{dx}{x\\sqrt{1+\\ln x}}$。`,
              steps: [
                { t: '令 $u=\\sqrt{1+\\ln x}$，则 $\\ln x=u^2-1$，$\\frac{dx}{x}=2u\\,du$；限变为 $u:1\\to\\sqrt3$', d: '整体换元令根式为新变量，换元必换限', ref: 'calb2-le2' },
                { t: '原式 $=\\int_1^{\\sqrt3}\\frac{2u\\,du}{u}=2(\\sqrt3-1)$', d: '约去 u 后用牛顿—莱布尼茨公式' },
              ],
              answer: '**$2(\\sqrt3-1)$**',
            },
            {
              question: `计算题（大作业 三、第2题）：已知 $f(x)=\\begin{cases}1+x^2, & x\\le0\\\\ e^{-x}, & x>0\\end{cases}$，求 $\\int_1^3 f(x-2)\\,dx$。`,
              steps: [
                { t: '令 $t=x-2$，$x:1\\to3$ 变为 $t:-1\\to1$，积分化为 $\\int_{-1}^1 f(t)dt$', d: '换元移区间，换元必换限', ref: 'calb2-le2' },
                { t: '按分段点拆：$\\int_{-1}^0(1+t^2)dt+\\int_0^1e^{-t}dt=\\frac43+(1-e^{-1})$', d: 't≤0 用 1+t²，t>0 用 e^{−t}，分段积分' },
                { t: '相加得 $\\frac43+1-\\frac1e$', d: '分段求和' },
              ],
              answer: '**$\\frac{7}{3}-\\frac{1}{e}$**',
            },
            {
              question: `计算题（大作业 四、求导第(3)题）：求 $\\frac{d}{dx}\\int_{\\sin x}^{\\cos x}\\cos(\\pi t^2)\\,dt$。`,
              steps: [
                { t: '上限 $\\cos x$ 导为 $-\\sin x$，下限 $\\sin x$ 导为 $\\cos x$：得 $-\\sin x\\cos(\\pi\\cos^2x)-\\cos x\\cos(\\pi\\sin^2x)$', d: '变上限求导 Φ′=f(u)u′−f(v)v′，上下限都走链式', ref: 'calb2-le2' },
                { t: '利用 $\\cos(\\pi\\cos^2x)=\\cos(\\pi-\\pi\\sin^2x)=-\\cos(\\pi\\sin^2x)$ 合并', d: '诱导公式 cos(π−u)=−cos u' },
                { t: '整理得 $(\\sin x-\\cos x)\\cos(\\pi\\sin^2x)$', d: '提公因式收尾' },
              ],
              answer: '**$(\\sin x-\\cos x)\\cos(\\pi\\sin^2x)$**',
            },
            {
              question: `计算题（大作业 三、第3题）：设 $f(0)=1,\\ f(2)=3,\\ f'(2)=5$，求 $\\int_0^1 xf''(2x)\\,dx$。`,
              steps: [
                { t: '设 $u=x,\\ dv=f\'\'(2x)dx$：原式 $=\\left[\\frac12xf\'(2x)\\right]_0^1-\\frac12\\int_0^1f\'(2x)dx$', d: '分部积分把 f″ 转移到 f′', ref: 'calb2-le2' },
                { t: '第一项 $=\\frac12f\'(2)=\\frac52$；第二项 $\\int_0^1f\'(2x)dx=\\frac12[f(2)-f(0)]=1$', d: '变上限积分（牛顿—莱布尼茨）' },
                { t: '$\\frac52-\\frac14\\times2=2$', d: '代入 f′(2)=5、f(2)=3、f(0)=1' },
              ],
              answer: '**$2$**',
            },
            {
              question: `应用题（大作业 七、应用第5题）：计算曲线 $y=\\frac12x^2$ 与直线 $y=x+4$ 所围平面图形的面积。`,
              steps: [
                { t: '联立 $\\frac{x^2}{2}=x+4$，即 $x^2-2x-8=0$，得 $x=-2,\\ 4$', d: '应用题第一步永远是联立求交点定积分限', ref: 'calb2-le2' },
                { t: '区间内直线在上：$S=\\int_{-2}^4\\left[(x+4)-\\frac{x^2}{2}\\right]dx$', d: '上减下（代中点 x=1 检验：5>½）' },
                { t: '$S=\\left[\\frac{x^2}{2}+4x-\\frac{x^3}{6}\\right]_{-2}^4=18$', d: '牛顿—莱布尼茨公式' },
              ],
              answer: '**面积 $S=18$**',
            },
          ],
          chart: {
            title: '第六章 定积分方法匹配树',
            option: {
              tooltip: { trigger: 'item', triggerOn: 'mousemove' },
              series: [{
                type: 'tree',
                data: [{
                  name: '定积分',
                  children: [
                    { name: '看被积函数', children: [
                      { name: '含根式 → 整体换元（必换限）' },
                      { name: '幂×指 / 指×三 → 分部积分' },
                      { name: 'sin·cos³ 型 → 凑微分' },
                      { name: '上限含 x → 变上限求导公式' },
                    ]},
                    { name: '看区间', children: [
                      { name: '对称 [−a,a] → 先判奇偶' },
                      { name: '一般区间 → 牛顿—莱布尼茨' },
                    ]},
                    { name: '几何应用', children: [
                      { name: '面积 → 交点定限，上减下' },
                      { name: '绕 x 轴 → 圆盘 π∫f²dx' },
                      { name: '绕 y 轴 → 柱壳 2π∫xf dx' },
                    ]},
                  ],
                }],
                top: '4%', left: '16%', bottom: '4%', right: '26%',
                symbolSize: 8,
                itemStyle: { color: '#5E548E' },
                lineStyle: { color: '#B8A9C9' },
                label: { fontSize: 12, color: '#444' },
                leaves: { label: { fontSize: 11, color: '#5E548E' } },
                expandAndCollapse: true,
                initialTreeDepth: 2,
                animationDuration: 300,
              }],
            },
          },
        },
        {
          id: 'calb2-dr3',
          title: '第七章习题课 · 多元函数的微积分（5 题）',
          level: 'key',
          summary: '5 道题由易到难：填空反解 → 极限判存在 → 抽象复合链式 → 二重积分选次序 → 条件极值应用，建议 35 分钟。',
          keyPoints: [
            "★★★ 判极限不存在必须写出两条不同路径并算出不同值；只代一条路径不能下结论",
            "★★ 抽象复合求二阶偏导时 $f_1\'$ 仍是复合函数，要再走一遍链式法则",
            "★★ 条件极值先看能否代入消元；驻点要逐个用 AC−B² 判别，极坐标 dσ 别丢 r",
          ],
          explanation: `覆盖第七章五大题型：位置变量反解（填空）、二重极限存在性（两路径）、抽象复合链式法则（路径相加 + 回代）、二重积分次序选择（积不出的留外层）、条件极值经济应用（建模 → 消元 → 驻点 → 唯一性说明）。方法回顾见讲解课。

建议用时 35~40 分钟：前两题各 5 分钟，后三题各 8~10 分钟。定限口诀：外层从常数到常数，内层从边界到边界。`,
                    examples: [
            {
              question: `填空题（大作业 一、填空第3题）：若 $f\\left(x+y,\\frac{y}{x}\\right)=x^2-y^2$，则 $f(-1,2)=$____。`,
              steps: [
                { t: '令 $x+y=-1,\\ \\frac{y}{x}=2$，解得 $x=-\\frac13,\\ y=-\\frac23$', d: '位置变量反解：令两个位置分别取值再解出 x、y', ref: 'calb2-le3' },
                { t: '$f(-1,2)=x^2-y^2=\\frac19-\\frac49=-\\frac13$', d: '代回原表达式' },
              ],
              answer: '**$-\\frac{1}{3}$**',
            },
            {
              question: `计算题（同型练习）：判别 $\\lim_{\\substack{x\\to0\\\\y\\to0}}\\frac{xy}{x^2+y^2}$ 是否存在，并说明原因。`,
              steps: [
                { t: '沿路径 y=0：极限 $=\\lim_{x\\to0}\\frac{0}{x^2}=0$', d: '取特殊路径计算极限', ref: 'calb2-le3' },
                { t: '沿路径 y=x：极限 $=\\lim_{x\\to0}\\frac{x^2}{2x^2}=\\frac12$', d: '换另一条路径' },
                { t: '两条路径极限不同', d: '二重极限存在要求沿一切路径极限相同' },
              ],
              answer: '**极限不存在**',
            },
            {
              question: `计算题（大作业 三、计算第7题）：设 $z=e^u\\sin v,\\ u=x^2y,\\ v=x+y$，求 $\\frac{\\partial z}{\\partial x}$ 与 $\\frac{\\partial z}{\\partial y}$。`,
              steps: [
                { t: '$\\frac{\\partial z}{\\partial x}=\\frac{\\partial z}{\\partial u}\\cdot2xy+\\frac{\\partial z}{\\partial v}\\cdot1$', d: '链式法则：两条中间变量链都要求', ref: 'calb2-le3' },
                { t: '$=e^{x^2y}\\left[2xy\\sin(x+y)+\\cos(x+y)\\right]$', d: '回代 $u=x^2y,\\ v=x+y$' },
                { t: '同理 $\\frac{\\partial z}{\\partial y}=e^{x^2y}\\left[x^2\\sin(x+y)+\\cos(x+y)\\right]$', d: 'u_y=x²、v_y=1，路径相加' },
              ],
              answer: '**$z_x=e^{x^2y}[2xy\\sin(x+y)+\\cos(x+y)],\\quad z_y=e^{x^2y}[x^2\\sin(x+y)+\\cos(x+y)]$**',
            },
            {
              question: `计算题（大作业 三、计算第18题）：求 $I=\\iint_D\\frac{\\sin x}{x}\\,dxdy$，其中 D 由 $y=x,\\ y=\\frac{x}{2},\\ x=2$ 所围成。`,
              steps: [
                { t: '$\\frac{\\sin x}{x}$ 对 x 积不出原函数 → 必须先对 y 积分：$I=\\int_0^2dx\\int_{x/2}^{x}\\frac{\\sin x}{x}dy$', d: '次序选择：把积不出的变量留在外层', ref: 'calb2-le3' },
                { t: '内层 $=\\frac{\\sin x}{x}\\cdot\\left(x-\\frac{x}{2}\\right)=\\frac{\\sin x}{2}$', d: '对 y 积分只是乘区间长度' },
                { t: '$I=\\frac12\\int_0^2\\sin x\\,dx=\\frac12(1-\\cos2)$', d: '牛顿—莱布尼茨公式' },
              ],
              answer: '**$I=\\frac{1}{2}(1-\\cos 2)$**',
            },
            {
              question: `应用题（大作业 四、应用第3题）：做一个容积为 32 的长方体无盖水箱，问长、宽、高各取多少时用料最省？`,
              steps: [
                { t: '设长 x、宽 y、高 z：用料 $S=xy+2xz+2yz$，约束 $xyz=32$', d: '无盖水箱：一个底面 + 两对侧面；应用题先建模', ref: 'calb2-le3' },
                { t: '代入 $z=\\frac{32}{xy}$：$S=xy+\\frac{64}{x}+\\frac{64}{y}$', d: '条件极值优先代入消元' },
                { t: '解 $S_x=y-\\frac{64}{x^2}=0,\\ S_y=x-\\frac{64}{y^2}=0$ 得 $x=y=4$，$z=2$', d: '驻点：解方程组，两式相除得 x=y' },
                { t: '实际最小值存在且驻点唯一 → 即为最值点', d: '唯一性说明：应用题必须交代' },
              ],
              answer: '**长、宽、高分别为 4、4、2 时用料最省**',
            },
          ],
          chart: {
            title: '第七章 多元问题匹配树',
            option: {
              tooltip: { trigger: 'item', triggerOn: 'mousemove' },
              series: [{
                type: 'tree',
                data: [{
                  name: '多元微积分',
                  children: [
                    { name: '极限与定义域', children: [
                      { name: '判不存在 → 找两条路径' },
                      { name: '证存在 → 夹逼 2|xy|≤x²+y²' },
                    ]},
                    { name: '求导三场景', children: [
                      { name: '显式 → 其余变量当常数' },
                      { name: '抽象复合 → f₁′ 路径相加' },
                      { name: 'F(x,y,z)=0 → z_x=−F_x/F_z' },
                    ]},
                    { name: '极值', children: [
                      { name: '无条件 → 驻点 + AC−B²' },
                      { name: '有约束 → 代入消元 / 拉格朗日' },
                    ]},
                    { name: '二重积分', children: [
                      { name: '直角坐标 → 画区域定限' },
                      { name: '圆域或含 x²+y² → 极坐标别丢 r' },
                    ]},
                  ],
                }],
                top: '4%', left: '18%', bottom: '4%', right: '30%',
                symbolSize: 8,
                itemStyle: { color: '#5E548E' },
                lineStyle: { color: '#B8A9C9' },
                label: { fontSize: 12, color: '#444' },
                leaves: { label: { fontSize: 11, color: '#5E548E' } },
                expandAndCollapse: true,
                initialTreeDepth: 2,
                animationDuration: 300,
              }],
            },
          },
        },
        {
          id: 'calb2-dr4',
          title: '第八章习题课 · 无穷级数（4 题）',
          level: 'key',
          summary: '4 道题由易到难：几何级数填空 → 比较判敛 → 收敛域与和函数 → 幂级数展开，建议 25 分钟。',
          keyPoints: [
            "★★★ 端点必须单独代入判敛，收敛域写清开闭——半开半闭是常态",
            "★★ 判敛先看通项是否趋 0；正项级数抓大头找 p 级数参照",
            "★★ 展开/求和答案不写收敛域等于丢一半分",
          ],
          explanation: `覆盖第八章四大题型：几何级数收敛条件（填空）、正项级数比较判敛（找同阶 p 级数）、幂级数收敛域 + 和函数（半径 → 端点 → 逐项求导积分）、间接展开（母公式代换 + 收敛域随代换更新）。方法回顾见讲解课。

建议用时 25~30 分钟：填空 3 分钟，判敛 5 分钟，收敛域与和函数、展开各 8~10 分钟。判敛路线：通项 → 正项比阶/比值 → 交错莱布尼茨 → 绝对/条件。`,
                    examples: [
            {
              question: `填空题（大作业 一、填空第2题）：当 q 满足____时，级数 $\\sum_{n=1}^{\\infty}\\frac{a}{q^n}$ 收敛（a 为常数）。`,
              steps: [
                { t: '$\\sum\\frac{a}{q^n}=a\\sum\\left(\\frac1q\\right)^n$ 是公比 $r=\\frac1q$ 的几何级数', d: '几何级数（等比级数）识别', ref: 'calb2-le4' },
                { t: '收敛条件 $|r|<1$，即 $\\left|\\frac1q\\right|<1$，解得 $|q|>1$', d: '几何级数敛散判据 |r|<1' },
              ],
              answer: '**当 $|q|>1$ 时收敛**',
            },
            {
              question: `计算题（同型练习）：判定级数 $\\sum_{n=1}^{\\infty}\\frac{1}{\\sqrt{n^3+1}}$ 的敛散性。`,
              steps: [
                { t: '抓大头：$n\\to\\infty$ 时 $\\frac{1}{\\sqrt{n^3+1}}\\sim\\frac{1}{n^{3/2}}$', d: '找与通项同阶的 p 级数作参照', ref: 'calb2-le4' },
                { t: '$\\sum\\frac{1}{n^{3/2}}$ 中 $p=\\frac32>1$ 收敛，由比较判别法原级数收敛', d: '比较判别法（极限形式）：比值极限为正有限常数则同敛散' },
              ],
              answer: '**收敛（与 $p=\\frac32$ 的 p 级数同敛散）**',
            },
            {
              question: `计算题（同型练习）：求幂级数 $\\sum_{n=1}^{\\infty}\\frac{x^n}{n}$ 的收敛域与和函数。`,
              steps: [
                { t: '$R=\\lim\\left|\\frac{a_n}{a_{n+1}}\\right|=\\lim\\frac{n+1}{n}=1$，开区间 $(-1,1)$', d: '收敛半径公式', ref: 'calb2-le4' },
                { t: '端点 $x=-1$：$\\sum\\frac{(-1)^n}{n}$ 收敛（交错调和级数）；端点 $x=1$：$\\sum\\frac1n$ 发散（调和级数）', d: '端点单独判敛：莱布尼茨 + p-级数' },
                { t: '收敛域 $[-1,1)$；和函数：$S\'(x)=\\sum_{n=1}^{\\infty}x^{n-1}=\\frac{1}{1-x}$', d: '收敛域内逐项求导，几何级数求和' },
                { t: '积分还原 $S(x)=\\int_0^x\\frac{dt}{1-t}=-\\ln(1-x)$', d: '逐项积分，和函数连同收敛域一起写' },
              ],
              answer: '**收敛域 $[-1,\\ 1)$；$S(x)=-\\ln(1-x)$（$x\\in[-1,1)$）**',
            },
            {
              question: `计算题（同型练习）：将 $f(x)=\\frac{1}{2-x}$ 展开成 x 的幂级数，并写出收敛域。`,
              steps: [
                { t: '变形 $\\frac{1}{2-x}=\\frac12\\cdot\\frac{1}{1-\\frac{x}{2}}$', d: '提因子化成几何级数母公式的形式', ref: 'calb2-le4' },
                { t: '$=\\frac12\\sum_{n=0}^{\\infty}\\left(\\frac{x}{2}\\right)^n=\\sum_{n=0}^{\\infty}\\frac{x^n}{2^{n+1}}$', d: '几何级数 $\\frac{1}{1-u}=\\sum u^n$，代 $u=\\frac x2$' },
                { t: '收敛条件 $\\left|\\frac x2\\right|<1$，即 $|x|<2$', d: '收敛域随代换更新' },
              ],
              answer: '**$\\frac{1}{2-x}=\\sum_{n=0}^{\\infty}\\frac{x^n}{2^{n+1}},\\quad |x|<2$**',
            },
          ],
          chart: {
            title: '第八章 级数判敛流程树',
            option: {
              tooltip: { trigger: 'item', triggerOn: 'mousemove' },
              series: [{
                type: 'tree',
                data: [{
                  name: '级数判敛',
                  children: [
                    { name: '第一步', children: [
                      { name: '通项不趋 0 → 发散（秒判）' },
                    ]},
                    { name: '正项级数', children: [
                      { name: '与 1/nᵖ 比阶：p>1 收、p≤1 发' },
                      { name: '含 n! 或 aⁿ → 比值法' },
                    ]},
                    { name: '交错级数', children: [
                      { name: '单调减 + 趋 0 → 莱布尼茨收敛' },
                    ]},
                    { name: '收敛之后', children: [
                      { name: 'Σ|uₙ| 收 → 绝对收敛' },
                      { name: 'Σ|uₙ| 发 → 条件收敛' },
                    ]},
                    { name: '幂级数', children: [
                      { name: 'R=lim|aₙ/aₙ₊₁| → 开区间' },
                      { name: '端点单独判 → 收敛域' },
                    ]},
                  ],
                }],
                top: '4%', left: '16%', bottom: '4%', right: '28%',
                symbolSize: 8,
                itemStyle: { color: '#5E548E' },
                lineStyle: { color: '#B8A9C9' },
                label: { fontSize: 12, color: '#444' },
                leaves: { label: { fontSize: 11, color: '#5E548E' } },
                expandAndCollapse: true,
                initialTreeDepth: 2,
                animationDuration: 300,
              }],
            },
          },
        },
        {
          id: 'calb2-dr5',
          title: '选择题 · 集中讲练',
          level: 'key',
          summary: '四章大作业选择题 20 题原题汇集（含解析），配 4 道代表题分步精讲与错误选项分析，建议 30 分钟。',
          keyPoints: [
            "★★★ 含“必”字的选项先找反例：调和级数（趋 0 不收敛）、$z=xy$ 原点（驻点非极值）、$\\frac{xy}{x^2+y^2}$（偏导存在不连续）",
            "★★★ 阿贝尔题只算距离：比收敛点近必绝对收敛，比发散点远必发散，其余无法确定",
            "★★ 级数速查：不趋 0 发散；p>1 收、p≤1 发；几何 $|r|<1$ 收；收后看 $\\sum|u_n|$ 定绝对/条件",
          ],
          explanation: `## 选择题四板斧

**特值法**：抽象命题代具体值检验。级数性质题取 $u_n=\\frac1n$、通解类选项代 $x=0$ 验证——能代就代，30 秒定生死。

**排除法**：先抠概念硬伤。含"必"字的说法（必收敛、必可微、必是极值）八成错；"通解含几个 C""收敛域端点开闭"这类细节直接筛掉一半选项。

**图形/距离判断**：幂级数阿贝尔题只算"到中心的距离"：比已知收敛点近 → 必绝对收敛；比已知发散点远 → 必发散；其余 → 无法确定。二重积分对称性题先画区域找对称轴。

**级数判敛速查**：通项不趋 0 → 发散；$\\frac1{n^p}$：$p>1$ 收、$p\\le1$ 发；几何级数 $|r|<1$ 收；交错 → 莱布尼茨；收后看 $\\sum|u_n|$ 定绝对/条件。

下方 20 题为四章大作业选择题原题汇集（去重后按章排列），先自己作答再看解析；4 道代表题的分步解与错误选项分析见例题。`,
                    examples: [
            {
              question: '例1（单选·第七章大作业二、第14题）若 $f_x(x_0,y_0)=0,\\ f_y(x_0,y_0)=0$，则在点 $(x_0,y_0)$ 处函数 $f(x,y)$（）：A. 必连续　B. 必取得极值　C. 可能取得极值　D. 必有全微分 $dz=0$',
              steps: [
                { t: '概念定位：$f_x=f_y=0$ 只说明该点是驻点', d: '驻点定义：一阶偏导同时为零', ref: 'calb2-le3' },
                { t: '定答案：驻点"可能"取得极值，选 C', d: '极值点必是驻点，反之不成立' },
                { t: '错误项分析：A 错——偏导存在推不出连续（如 $\\frac{xy}{x^2+y^2}$ 在原点沿坐标轴偏导存在但不连续）；B 错——反例 $z=xy$ 原点是鞍点；D 错——偏导存在推不出可微', d: '可微性单向链：偏导连续⇒可微⇒连续且偏导存在，反向全不成立' },
              ],
              answer: '**选 C（可能取得极值）**',
            },
            {
              question: '例2（单选·第八章大作业二、第1题）下列级数中发散的是（）：A. $\\sum\\frac{1}{\\sqrt[3]{n^2+1}}$　B. $\\sum\\frac{1}{\\sqrt{n^3}}$　C. $\\sum\\frac{1}{2^n}$　D. $\\sum\\left(\\frac e\\pi\\right)^n$',
              steps: [
                { t: 'A：通项 $\\sim\\frac{1}{n^{2/3}}$，$p=\\frac23\\le1$，发散', d: '抓大头 + p-级数判敛', ref: 'calb2-le4' },
                { t: 'B、C、D 逐一验证均收敛：B $\\sim\\frac1{n^{3/2}}$（p>1）；C 是 $r=\\frac12$ 的几何级数；D 公比 $\\frac e\\pi\\approx0.87<1$', d: '排除法：三项全有收敛依据，唯一发散项必是答案' },
              ],
              answer: '**选 A（发散）；B、C、D 的收敛依据见步骤 2**',
            },
            {
              question: '例3（单选·第八章大作业二、第4题）若幂级数 $\\sum a_n(x+1)^n$ 在 $x=1$ 处收敛，则它在 $x=-\\frac52$ 处必然（）：A. 绝对收敛　B. 条件收敛　C. 发散　D. 收敛性不确定',
              steps: [
                { t: '算距离：中心 $x_0=-1$；收敛点 $x=1$ 距中心 2；考察点 $x=-\\frac52$ 距中心 $\\frac32$', d: '阿贝尔定理以"到中心的距离"为尺度', ref: 'calb2-le4' },
                { t: '$\\frac32<2$：考察点比收敛点更靠近中心，落在绝对收敛区内部', d: '阿贝尔定理：收敛点内侧全部绝对收敛' },
                { t: '错误项分析：D 是最大陷阱——把"比收敛点更远才不确定"误用于区间内部；B 错——内部不可能只条件收敛；C 错——更近处不可能发散', d: '只有 $|x-x_0|>|x_1-x_0|$ 的点才无法确定' },
              ],
              answer: '**选 A（绝对收敛）；口诀：近收敛点者绝对收敛**',
            },
            {
              question: '例4（单选·第七章大作业一、第17题）设 $D:\\ |x|+|y|\\le1$，则 $\\iint_D (x^2y+2)\\,dxdy=$（）：A. 4　B. 2　C. 0　D. $\\frac43$',
              steps: [
                { t: '拆项：$x^2y$ 关于 y 是奇函数，D 关于 x 轴对称 → 该项积分为 0', d: '区域对称 + 被积函数相应为奇 → 清零', ref: 'calb2-le3' },
                { t: '剩 $\\iint_D 2\\,dxdy=2S_D$；D 是对角线为 2 的正方形（菱形），$S_D=2$，故积分 $=4$', d: '常数积分 = 常数 × 区域面积；菱形面积 = 对角线乘积之半' },
                { t: '错误项分析：C 忘了常数项——对称性只清"奇的那部分"；B 把面积算成 1；D 把 $x^2y$ 误当偶函数去硬算', d: '奇项清零、偶项与常数照常算面积' },
              ],
              answer: '**选 A（4）；口诀：奇项清零，常数算面积**',
            },
          ],
          quiz: [
            /* —— 第五章 微分方程 —— */
            { q: '$\\frac{dy}{dx}=1+y^2$ 的通解是（）。', options: ['y = arctan x + C', 'x = arctan y + C', 'y = tan x + C', 'x = tan y + C'], answer: 1, explain: '分离变量 dx = dy/(1+y²)，积分得 x = arctan y + C（第五章大作业一、第1题）。' },
            { q: '齐次方程 $\\frac{dy}{dx}=\\frac{y}{x}\\tan\\frac{y}{x}$ 作变换（　）可化为分离变量方程。', options: ['y = ux²', 'y = u²x²', 'y = ux', 'y = ux³'], answer: 2, explain: '右端仅含 y/x，令 y=ux 后化为可分离变量方程（第五章大作业二、第1题，选 C）。' },
            { q: '一阶线性非齐次微分方程 $y\'=p(x)y+q(x)$ 的通解是（）。', options: ['y = e^{−∫p dx}(∫q(x)e^{∫p dx}dx + C)', 'y = e^{∫p dx}(∫q(x)e^{−∫p dx}dx + C)', 'y = e^{−∫p dx}·∫q(x)e^{∫p dx}dx', 'y = e^{∫p dx}·∫q(x)e^{−∫p dx}dx'], answer: 1, explain: '化为 y′−p(x)y=q(x)，通解公式两处指数一正一负，且括号内必须 + C（第五章大作业二、第2题，选 B）。' },
            { q: '若 y₂(x) 是非齐次方程 $y\'+p(x)y=q(x)$ 的解，y₁(x) 是对应齐次方程的解，则仍是该非齐次方程解的是（）。', options: ['y = y₁(x) + Cy₂(x)', 'y = Cy₁(x) + y₂(x)', 'y = C[y₁(x) + y₂(x)]', 'y = Cy₁(x) − y₂(x)'], answer: 1, explain: 'Cy₁ 是齐次通解，齐次通解 + 非齐次特解 y₂ 仍是非齐次的解（第五章大作业二、第7题，选 B）。' },
            { q: "$y''-2y'-3y=0$ 的通解是（）。", options: ['C₁e^{3x} + C₂e^{−x}', 'C₁e^{−3x} + C₂e^{x}', '(C₁ + C₂x)e^{3x}', 'e^{3x}(C₁cos x + C₂sin x)'], answer: 0, explain: 'r²−2r−3=(r−3)(r+1)=0，得 r=3, −1。' },
            /* —— 第六章 定积分 —— */
            { q: '$\\int_0^4 e^{\\sqrt x}dx=$（）。', options: ['2(e² + 1)', 'e² + 1', '2e² − 1', 'e² − 1'], answer: 0, explain: '令 t=√x，2∫₀²teᵗdt = 2[teᵗ−eᵗ]₀² = 2(e²+1)（第六章大作业一、第3题）。' },
            { q: '$\\int_0^{\\sqrt2}\\sqrt{2-x^2}\\,dx=$（）。', options: ['π/2', 'π/4', 'π', '2π/3'], answer: 0, explain: '被积函数是半径 √2 的上半圆，积分为四分之一圆面积 π/2（第六章大作业三、第5(4)题）。' },
            { q: '$\\int_{-a}^{a}(x-a)\\sqrt{a^2-x^2}\\,dx=$（a>0）（）。', options: ['−½πa³', '½πa³', '0', 'πa³'], answer: 0, explain: 'x√(a²−x²) 为奇函数积分为 0，剩 −a·∫₋ₐᵃ√(a²−x²)dx = −a·(πa²/2)（第六章大作业一、第5题）。' },
            { q: "$\\frac{d}{dx}\\int_0^{x^2}\\sqrt{1+t^2}\\,dt=$（）。", options: ['2x√(1+x⁴)', '√(1+x⁴)', 'x²√(1+x⁴)', '2x√(1+x²)'], answer: 0, explain: '上限 x² 求导得 2x，代入被积函数 t=x²（第六章大作业三、第4(1)题）。' },
            { q: '曲线 $y=\\sqrt x$ 与直线 $x=1,\\ x=4,\\ y=0$ 围成的图形绕 x 轴旋转的体积 =（）。', options: ['15π/2', '15π', '8π', '9π/2'], answer: 0, explain: 'V = π∫₁⁴(√x)²dx = π∫₁⁴x dx = 15π/2（第六章大作业四、第8题）。' },
            /* —— 第七章 多元函数的微积分 —— */
            { q: '点 (−2, 1, −4) 所在卦限与到 x 轴的距离是（）。', options: ['第Ⅵ卦限，√17', '第Ⅴ卦限，√17', '第Ⅵ卦限，√21', '第Ⅶ卦限，√13'], answer: 0, explain: '符号 (−,+,−) 为第Ⅵ卦限；到 x 轴距离 = √(y²+z²) = √17（第七章大作业一、第1题）。' },
            { q: "二元函数 $z=\\ln(y-x)+\\sqrt{x}\\arcsin(x^2+y^2)$ 的定义域是（）。", options: ['y≥x, x≥0, x²+y²≤1', 'y>x, x≥0, x²+y²≤1', 'y>x, x>0, x²+y²<1', 'y≥x, x²+y²≤1'], answer: 1, explain: 'ln 需 y−x>0，√x 需 x≥0，arcsin 需 x²+y²≤1（第七章大作业二、第8题，选 B）。' },
            { q: '函数 $z=x^2-2xy+4y^2-y^3$ 在点 (0,0)（）。', options: ['取得极小值 0', '取得极大值 0', '是鞍点', '不是驻点'], answer: 0, explain: 'A=2, B=−2, C=8，AC−B²=12>0 且 A>0，极小值 z(0,0)=0（第七章大作业一、第15题）。' },
            { q: '交换积分次序：$\\int_0^1dx\\int_{x^2}^{x}f(x,y)dy=$（）。', options: ['∫₀¹dy∫_y^{√y} f dx', '∫₀¹dy∫_{√y}^{y} f dx', '∫₀¹dy∫_{y²}^{y} f dx', '∫₀¹dx∫_x^{√x} f dy'], answer: 0, explain: '反画区域 x²≤y≤x，固定 y 时 x∈[y,√y]（第七章大作业一、第20题）。' },
            { q: '$I=\\iint_D e^{x^2+y^2}d\\sigma$，$D:\\ x^2+y^2\\le4$，则 $I=$（）。', options: ['π(e⁴ − 1)', '2π(e⁴ − 1)', '½π(e⁴ − 1)', 'πe⁴'], answer: 0, explain: '极坐标 2π·½(e⁴−1) = π(e⁴−1)（第七章大作业二、第23题，选 C）。' },
            /* —— 第八章 无穷级数 —— */
            { q: '若级数 $\\sum\\left(2+\\frac{1}{u_n}\\right)$ 收敛（uₙ≠0），则 $\\lim_{n\\to\\infty}u_n=$（）。', options: ['−1/2', '1/2', '−2', '2'], answer: 0, explain: '收敛 ⇒ 通项 2+1/uₙ→0 ⇒ 1/uₙ→−2 ⇒ uₙ→−1/2（第八章大作业一、第1题）。' },
            { q: '下列命题正确的是（）。', options: ['若 Σuₙ 发散，则 Σ1/uₙ 发散（uₙ≠0）', '若 Σuₙ 收敛，则 Σ1/uₙ 发散（uₙ≠0）', '若 Σuₙ 收敛，则 Σ(uₙ+10⁻¹⁰⁰) 收敛', '若 Σuₙ 与 Σvₙ 均发散，则 Σ(uₙ+vₙ) 发散'], answer: 1, explain: 'uₙ→0 ⇒ 1/uₙ→∞，通项不趋零必发散；A、C、D 均有反例（第八章大作业二、第3题，选 B）。' },
            { q: '幂级数 $\\sum_{n=0}^{\\infty}(-1)^n\\frac{x^n}{(n+1)3^n}$ 的收敛半径为（）。', options: ['3', '1/3', '1', '+∞'], answer: 0, explain: 'aₙ = 1/((n+1)3ⁿ)，R = lim|aₙ/aₙ₊₁| = 3（第八章大作业一、第7题）。' },
            { q: '幂级数 $\\sum_{n=1}^{\\infty}(-1)^{n-1}\\frac{x^n}{n}$ 的收敛域是（）。', options: ['(−1, 1]', '[−1, 1)', '(−1, 1)', '[−1, 1]'], answer: 0, explain: 'R=1；x=1 收敛（交错调和），x=−1 发散（调和）（第八章大作业一、第5题）。' },
            { q: '$e^{-x^2}$ 的幂级数展开式是（）。', options: ['Σ(−1)ⁿx^{2n}/n!, x∈(−∞,+∞)', 'Σ(−1)ⁿx^{2n}, |x|<1', 'Σx^{2n}/n!, x∈(−∞,+∞)', 'Σ(−1)ⁿxⁿ/n!, |x|<1'], answer: 0, explain: 'e^u = Σuⁿ/n! 代 u=−x²（第八章大作业一、第4题）。' },
          ],
        },
      ],
    },
  ],
}
