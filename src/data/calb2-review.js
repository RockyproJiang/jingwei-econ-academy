/* 高等数学 B2 · 2026期末考点全攻略（考点蓝图）
 * 数据来源：《2026高等数学B2期末考试知识点与示例》官方考点蓝图 3 页
 * （总分 100；题型 = 填空 / 单选 / 判断 / 计算 / 证明 5 大类，共 26 个知识点，
 * 每个知识点配一道来自课后作业或例题的示例）+《高数 B2 2026期末复习PPT》68 页提纲。
 * 题号规则：蓝图（题型 · 序号）。全部 26 道示例题完整分步求解；ref 指向 calb2-c05~c08。
 */
export default {
  chapters: [
    {
      id: 'calb2-r',
      type: 'review',
      title: '2026期末考点全攻略（考点蓝图）',
      lessons: [
        {
          id: 'calb2-r-l1',
          title: '填空题 · 考点通关（蓝图 9 例全解）',
          level: 'core',
          summary: '按 2026 考点蓝图逐个击破填空 9 个考点：变上限积分极限、偶倍奇零、可分离变量与二阶常系数方程、方程的阶、定点偏导、全微分、级数和、收敛半径，每考点一题完整分步解。',
          keyPoints: [
            '★★★ 变上限积分求极限（考点1）：分母 $e^x-1$ 或 $x$ 使整体成 $\\frac00$ 型；分子求导用变上限求导公式 $\\frac{d}{dx}\\int_0^x f(t)dt=f(x)$，一次洛必达即可收尾',
            '★★★ 对称区间定积分（考点2）：先判奇偶再动笔——$x^3\\sin x$ 是偶函数（奇×奇=偶），$\\int_{-a}^{a}$ 化为 $2\\int_0^a$；奇函数直接写 0',
            '★★★ 微分方程双考点：可分离变量（考点3）分离后两边积分、别丢 $C$；二阶常系数齐次（考点4）先写特征方程——两不等实根 $C_1e^{r_1x}+C_2e^{r_2x}$、重根 $(C_1+C_2x)e^{r_1x}$',
            "★★ 微分方程的阶（考点5）= 未知函数导数的最高阶数：只数 $y$ 的导数阶数，与 $x^5$ 的系数幂次、$(y''')^2$ 的平方都无关",
            '★★★ 点值偏导快招（考点6）：求 $f_x(2,1)$ 先把 $y=1$ 代入化成一元再求导，比先求偏导函数再代入快得多；全微分（考点7）$du=u_xdx+u_ydy+u_zdz$，三个偏导逐个算',
            '★★★ 级数两考点：和的线性性质 $\\sum(ku_n+cv_n)=k\\sum u_n+c\\sum v_n$ 配等比求和（考点8）；收敛半径 $R=\\lim\\left|\\frac{a_n}{a_{n+1}}\\right|$（考点9）',
          ],
          explanation: `## 填空 9 考点一条线

**定积分组（考点1、2）**：变上限极限 = 0/0 型 → 洛必达（变上限求导"代入上限"）→ 等价替换收尾；对称区间先判奇偶，偶倍奇零。见 [→ 变上限积分](#/subject/calb2?l=calb2-le2&a=term1)。

**微分方程组（考点3、4、5）**：可分离变量分离后积分；二阶常系数先写特征方程、按根的三种情形套通解；阶数只看导数最高阶数。见 [→ 二阶常系数方程](#/subject/calb2?l=calb2-le1)。

**多元组（考点6、7）**：定点偏导先代入另一变量"冻住"；全微分 = 各偏导乘 $dx,dy,dz$ 相加。见 [→ 偏导与全微分](#/subject/calb2?l=calb2-le3&a=fm1)。

**级数组（考点8、9）**：线性性质拆开 + 等比求和；收敛半径用系数比值极限。见 [→ 幂级数](#/subject/calb2?l=calb2-le4&a=ex1)。`,
          formulas: [
            { name: '变上限积分求导', tex: "\\frac{d}{dx}\\int_a^x f(t)\\,dt=f(x),\\qquad \\frac{d}{dx}\\int_{\\varphi(x)}^{\\psi(x)}f(t)\\,dt=f(\\psi(x))\\psi'(x)-f(\\varphi(x))\\varphi'(x)", note: '变上限（含复合上限）求导是填空考点 1 的核心，"代入上限"即可' },
            { name: '对称区间奇偶性', tex: '\\int_{-a}^{a}f(x)dx=\\begin{cases}0, & f\\text{ 为奇函数}\\\\ 2\\int_0^a f(x)dx, & f\\text{ 为偶函数}\\end{cases}', note: '偶倍奇零；奇×奇=偶、奇×偶=奇' },
            { name: '可分离变量方程', tex: '\\frac{dy}{dx}=g(x)h(y)\\ \\Rightarrow\\ \\int\\frac{dy}{h(y)}=\\int g(x)dx', note: '两边积分后别忘了任意常数 C' },
            { name: '二阶常系数齐次通解', tex: "r^2+pr+q=0\\ \\Rightarrow\\ \\begin{cases}y=C_1e^{r_1x}+C_2e^{r_2x}, & r_1\\ne r_2\\\\ y=(C_1+C_2x)e^{r_1x}, & r_1=r_2\\\\ y=e^{\\alpha x}(C_1\\cos\\beta x+C_2\\sin\\beta x), & r=\\alpha\\pm\\beta i\\end{cases}", note: '先写特征方程，再按根的三种情形套模板' },
            { name: '三元函数全微分', tex: 'du=\\frac{\\partial u}{\\partial x}dx+\\frac{\\partial u}{\\partial y}dy+\\frac{\\partial u}{\\partial z}dz', note: '求某个偏导时，其余两个变量都当常数' },
            { name: '级数和的线性性质', tex: '\\sum_{n=1}^{\\infty}(ku_n+cv_n)=k\\sum_{n=1}^{\\infty}u_n+c\\sum_{n=1}^{\\infty}v_n', note: '只对收敛级数使用；发散 ± 收敛 = 发散' },
            { name: '等比级数求和', tex: '\\sum_{n=1}^{\\infty}aq^{n-1}=\\frac{a}{1-q}\\ (|q|<1),\\qquad \\sum_{n=1}^{\\infty}q^n=\\frac{q}{1-q}', note: '从 n=1 起求和时首项为 aq，别代错 a' },
            { name: '收敛半径', tex: 'R=\\frac{1}{\\rho},\\qquad \\rho=\\lim_{n\\to\\infty}\\left|\\frac{a_{n+1}}{a_n}\\right|\\ \\Rightarrow\\ R=\\lim_{n\\to\\infty}\\left|\\frac{a_n}{a_{n+1}}\\right|', note: '只依赖系数比值极限；端点敛散需单独另判' },
          ],
          terms: [
            { term: '变上限积分', def: '积分上限含自变量的积分 $\\int_0^x f(t)dt$，它是 $x$ 的函数，对 $x$ 求导等于把上限代入被积函数。' },
            { term: '特征方程', def: "二阶常系数齐次方程 $y''+py'+qy=0$ 对应的代数方程 $r^2+pr+q=0$，其根完全决定通解形式。" },
            { term: '通解', def: '含独立任意常数（个数=方程阶数）的解族：一阶 1 个、二阶 2 个。' },
            { term: '全微分', def: '多元函数全增量的线性主部：$du=u_xdx+u_ydy+u_zdz$。' },
            { term: '收敛半径', def: '幂级数 $\\sum a_nx^n$ 收敛区间的半宽 $R$：$|x|<R$ 内绝对收敛，$|x|>R$ 发散，端点 $x=\\pm R$ 另判。' },
          ],
          examples: [
            {
              question: '蓝图（填空 1）：$\\lim_{x\\to0}\\dfrac{\\int_0^x\\cos t^2\\,dt}{e^x-1}$',
              steps: [
                { t: '判型：$x\\to0$ 时分子 $\\int_0^x\\cos t^2dt\\to\\int_0^0\\cos t^2dt=0$，分母 $e^x-1\\to0$，是 $\\frac00$ 型', d: '依据：变上限积分在 $x=0$ 处取值为 0；洛必达法则适用于 0/0 型', ref: 'calb2-le2' },
                { t: "分子分母分别求导：分子 $\\left(\\int_0^x\\cos t^2dt\\right)'=\\cos x^2$，分母 $(e^x-1)'=e^x$", d: '依据：变上限积分求导公式 $\\frac{d}{dx}\\int_0^x f(t)dt=f(x)$——"代入上限"即可，不需要算出积分', ref: 'calb2-le2' },
                { t: '原式 $=\\lim_{x\\to0}\\dfrac{\\cos x^2}{e^x}=\\dfrac{\\cos0}{e^0}=1$', d: '依据：洛必达之后函数连续，直接代入求值；也可先用 $e^x-1\\sim x$ 等价替换再洛必达，结果一致' },
              ],
              answer: '**1**（变上限求导 + 一次洛必达 + 代入，三步收工）',
            },
            {
              question: '蓝图（填空 2）：求定积分 $\\int_{-2}^{2}x^3\\sin x\\,dx$',
              steps: [
                { t: '判奇偶：$f(-x)=(-x)^3\\sin(-x)=(-x^3)(-\\sin x)=x^3\\sin x=f(x)$，是偶函数', d: '依据：奇×奇=偶（$x^3$ 奇、$\\sin x$ 奇）；对称区间上偶函数积分 = 2×半区间积分', ref: 'calb2-le2' },
                { t: '原式 $=2\\int_0^2x^3\\sin x\\,dx$；分部积分取 $u=x^3$、$dv=\\sin x\\,dx$：$\\int_0^2x^3\\sin x\\,dx=\\left[-x^3\\cos x\\right]_0^2+3\\int_0^2x^2\\cos x\\,dx=-8\\cos2+3\\int_0^2x^2\\cos x\\,dx$', d: '依据：分部积分 $\\int u\\,dv=uv-\\int v\\,du$；幂函数选作 $u$ 逐次降幂', ref: 'calb2-le2' },
                { t: '第二次分部：$\\int_0^2x^2\\cos x\\,dx=\\left[x^2\\sin x\\right]_0^2-2\\int_0^2x\\sin x\\,dx=4\\sin2-2\\int_0^2x\\sin x\\,dx$，而 $\\int_0^2x\\sin x\\,dx=\\left[-x\\cos x\\right]_0^2+\\int_0^2\\cos x\\,dx=-2\\cos2+\\sin2$', d: '依据：连续分部积分（表格法：$x^3$ 连续求导，$\\sin x$ 连续积分，斜乘相加减）' },
                { t: '合并：$\\int_0^2x^3\\sin x\\,dx=-8\\cos2+3\\left[4\\sin2-2(-2\\cos2+\\sin2)\\right]=6\\sin2+4\\cos2$，故原式 $=2(6\\sin2+4\\cos2)=12\\sin2+8\\cos2$', d: '依据：代入整理；$\\sin2、\\cos2$ 是 2 弧度的三角值，保留即可不必化成小数' },
              ],
              answer: '**$12\\sin2+8\\cos2$（约 7.58）**（先用偶函数性质把计算量减半，再两次分部积分）',
            },
            {
              question: '蓝图（填空 3）：求 $\\dfrac{dy}{dx}=2xy$ 的通解',
              steps: [
                { t: '分离变量：$\\dfrac{dy}{y}=2x\\,dx$', d: '依据：可分离变量方程 $\\frac{dy}{dx}=g(x)h(y)$，此处 $g(x)=2x$、$h(y)=y$', ref: 'calb2-le1' },
                { t: '两边积分：$\\int\\dfrac{dy}{y}=\\int2x\\,dx\\ \\Rightarrow\\ \\ln|y|=x^2+C_1$', d: '依据：两边同时取不定积分；$\\int\\frac{dy}{y}=\\ln|y|$ 要带绝对值' },
                { t: '解出 $y$：$|y|=e^{x^2+C_1}$，记 $C=\\pm e^{C_1}$ 得 $y=Ce^{x^2}$；$C=0$ 即 $y\\equiv0$ 也是解，可并入任意常数', d: '依据：指数化去对数；通解须含一个任意常数且覆盖平凡解' },
              ],
              answer: '**$y=Ce^{x^2}$（$C$ 为任意常数）**',
            },
            {
              question: "蓝图（填空 4）：知识点为 $y''+2y'+y=0$ 的特征根或通解；示例：求 $y''+y'-6y=0$ 的特征根与通解",
              steps: [
                { t: "先处理知识点方程 $y''+2y'+y=0$：特征方程 $r^2+2r+1=0$，$(r+1)^2=0$，$r_1=r_2=-1$ 为二重根，通解 $y=(C_1+C_2x)e^{-x}$", d: '依据：二阶常系数齐次方程先写特征方程 $r^2+pr+q=0$；重根情形套 $(C_1+C_2x)e^{r_1x}$', ref: 'calb2-le1' },
                { t: "示例方程 $y''+y'-6y=0$ 写特征方程：$r^2+r-6=0$", d: "依据：按 $y''\\to r^2$、$y'\\to r$、$y\\to1$ 降幂替换" },
                { t: '因式分解 $(r+3)(r-2)=0$，得 $r_1=2$、$r_2=-3$，两个不等实根', d: '依据：十字相乘 $2\\times(-3)=-6$、$2+(-3)=-1$ 对准中间系数 +1' },
                { t: '套不等实根模板：$y=C_1e^{2x}+C_2e^{-3x}$', d: '依据：特征根为两不等实根时通解 $C_1e^{r_1x}+C_2e^{r_2x}$', ref: 'calb2-le1' },
              ],
              answer: "**特征根 $r_1=2$、$r_2=-3$；通解 $y=C_1e^{2x}+C_2e^{-3x}$**（知识点方程 $y''+2y'+y=0$ 是重根 $r=-1$，通解 $y=(C_1+C_2x)e^{-x}$，两题都要会）",
            },
            {
              question: "蓝图（填空 5）：判断微分方程 $x^5y''+(y''')^2-\\sin y=0$ 的阶",
              steps: [
                { t: "找 $y$ 的导数：方程中出现 $y''$（二阶）与 $y'''$（三阶），最高阶导数是 $y'''$", d: '依据：微分方程的阶 = 未知函数导数的最高阶数', ref: 'calb2-le1' },
                { t: "排除干扰：$x^5$ 的 5 是自变量的幂次、$(y''')^2$ 的 2 是导数的乘方次数，都与阶无关", d: '依据：阶只看"导数的最高阶数"，不看系数次数、不看导数的平方次数' },
              ],
              answer: '**3 阶**（PPT 复习页给出的标准答案：3）',
            },
            {
              question: "蓝图（填空 6）：若 $f(x,y)=x+(y-2)\\arcsin\\sqrt{\\dfrac{y}{x}}$，则 $f_x'(2,1)=$ ____",
              steps: [
                { t: '"冻住"另一变量：令 $y=1$，得 $f(x,1)=x+(1-2)\\arcsin\\sqrt{\\dfrac1x}=x-\\arcsin\\dfrac1{\\sqrt x}$', d: '依据：求某点偏导数时先把另一变量代入数值，化成一元函数再求导，远比先求二元偏导函数省力', ref: 'calb2-le3' },
                { t: "求导：$\\dfrac{d}{dx}\\arcsin x^{-1/2}=\\dfrac{-\\frac12x^{-3/2}}{\\sqrt{1-x^{-1}}}$，故 $f_x'(x,1)=1+\\dfrac{x^{-3/2}}{2\\sqrt{1-1/x}}$", d: "依据：$\\frac{d}{dx}\\arcsin u=\\frac{u'}{\\sqrt{1-u^2}}$，复合链式求导" },
                { t: '代入 $x=2$：$x^{-3/2}=\\dfrac1{2\\sqrt2}$，$\\sqrt{1-\\tfrac12}=\\dfrac1{\\sqrt2}$，分母 $2\\cdot2\\sqrt2\\cdot\\dfrac1{\\sqrt2}=4$，于是 $f_x\'(2,1)=1+\\dfrac14=\\dfrac54$', d: '依据：代入数值化简' },
              ],
              answer: "**$\\dfrac54$**（先把 $y=1$ 代入再求导，是「点值偏导」填空的固定快招）",
            },
            {
              question: '蓝图（填空 7）：求三元函数 $u=2xy+4y^3+e^{yz}$ 的全微分',
              steps: [
                { t: "算 $u_x'$：$u_x'=2y$（$y,z$ 当常数）", d: '依据：偏导数 = 只对一个变量求导，其余变量视为常数', ref: 'calb2-le3' },
                { t: "算 $u_y'$：$u_y'=2x+12y^2+z\\,e^{yz}$（$e^{yz}$ 对 $y$ 求导得 $ze^{yz}$）", d: '依据：$\\frac{\\partial}{\\partial y}e^{yz}=ze^{yz}$——指数上另一个变量 $z$ 以系数形式出现' },
                { t: "算 $u_z'$：$u_z'=y\\,e^{yz}$", d: '依据：$\\frac{\\partial}{\\partial z}e^{yz}=ye^{yz}$' },
                { t: "组装：$du=2y\\,dx+(2x+12y^2+ze^{yz})\\,dy+ye^{yz}\\,dz$", d: "依据：全微分公式 $du=u_x'dx+u_y'dy+u_z'dz$" },
              ],
              answer: '**$du=2y\\,dx+(2x+12y^2+ze^{yz})\\,dy+ye^{yz}\\,dz$**',
            },
            {
              question: "蓝图（填空 8）：若 $\\sum_{n=1}^{\\infty}u_n=1$，则 $\\sum_{n=1}^{\\infty}\\left(3u_n+\\dfrac1{5^n}\\right)=$ ____",
              steps: [
                { t: '拆开：$\\sum\\left(3u_n+\\dfrac1{5^n}\\right)=3\\sum u_n+\\sum\\dfrac1{5^n}=3+\\sum\\dfrac1{5^n}$', d: '依据：收敛级数的线性性质（数乘可提出、和可拆分）；$\\sum u_n$ 与等比级数都收敛', ref: 'calb2-le4' },
                { t: '算等比部分：$\\sum_{n=1}^{\\infty}\\dfrac1{5^n}$ 是首项 $a_1=\\dfrac15$、公比 $q=\\dfrac15$ 的等比级数，$S=\\dfrac{a_1}{1-q}=\\dfrac{1/5}{4/5}=\\dfrac14$', d: '依据：等比级数 $|q|<1$ 时 $S=\\frac{a_1}{1-q}$；注意求和从 $n=1$ 开始，首项是 $\\frac15$ 不是 1' },
                { t: '相加：$3+\\dfrac14=\\dfrac{13}4$', d: '依据：常数相加' },
              ],
              answer: '**$\\dfrac{13}4$**',
            },
            {
              question: '蓝图（填空 9）：求幂级数 $\\sum_{n=1}^{\\infty}\\dfrac{x^n}{n}$ 的收敛半径',
              steps: [
                { t: '识别系数并求极限：$a_n=\\dfrac1n$，$\\rho=\\lim_{n\\to\\infty}\\left|\\dfrac{a_{n+1}}{a_n}\\right|=\\lim_{n\\to\\infty}\\dfrac{n}{n+1}=1$', d: '依据：收敛半径公式 $R=\\frac1\\rho$，先算相邻系数比的极限', ref: 'calb2-le4' },
                { t: '得 $R=\\dfrac1\\rho=1$。若再讨论端点：$x=1$ 处 $\\sum\\frac1n$ 发散、$x=-1$ 处 $\\sum\\frac{(-1)^n}n$ 收敛，收敛域为 $[-1,1)$', d: '依据：$R=1/\\rho$；端点敛散不包含在半径公式里，需用调和级数与交错调和级数单独判别' },
              ],
              answer: '**$R=1$**（填空只答半径 $R=1$；若题目追问收敛域再讨论端点）',
            },
          ],
          quiz: [
            { q: '$\\lim_{x\\to0}\\dfrac{\\int_0^x\\sin t^2\\,dt}{x^3}=$', options: ['$\\dfrac13$', '1', '0', '$\\infty$'], answer: 0, explain: '0/0 型，洛必达：分子 $\\to\\sin x^2\\sim x^2$，分母 $\\to3x^2$，极限 $=\\frac13$。' },
            { q: "$y''-5y'+6y=0$ 的通解是", options: ['$y=C_1e^{2x}+C_2e^{3x}$', '$y=(C_1+C_2x)e^{3x}$', '$y=C_1e^{2x}+C_2e^{-3x}$', '$y=C_1\\cos2x+C_2\\sin3x$'], answer: 0, explain: '特征方程 $r^2-5r+6=0$，$r=2,3$ 两不等实根，套 $C_1e^{2x}+C_2e^{3x}$。' },
            { q: "微分方程 $(y'')^3-xy'''=0$ 的阶数是", options: ['2', '3', '4', '5'], answer: 1, explain: "阶=导数最高阶数：$(y'')^3$ 是二阶导数的 3 次方仍算 2 阶，$y'''$ 是 3 阶，故为 3 阶。" },
            { q: '已知 $\\sum_{n=1}^{\\infty}u_n=S$，则 $\\sum_{n=1}^{\\infty}\\left(2u_n+\\dfrac1{2^n}\\right)=$', options: ['$2S$', '$2S+1$', '$S+1$', '$2S+\\dfrac12$'], answer: 1, explain: '线性性质拆成 $2\\sum u_n+\\sum2^{-n}=2S+\\frac{1/2}{1-1/2}=2S+1$。' },
            { q: '幂级数 $\\sum_{n=1}^{\\infty}\\dfrac{x^n}{2^n}$ 的收敛半径 $R=$', options: ['2', '$\\dfrac12$', '1', '$+\\infty$'], answer: 0, explain: '$a_n=2^{-n}$，$\\rho=\\lim\\frac{2^{-(n+1)}}{2^{-n}}=\\frac12$，$R=\\frac1\\rho=2$。' },
          ],
        },
        {
          id: 'calb2-r-l2',
          title: '单选题 · 考点通关（蓝图 5 例全解）',
          level: 'key',
          summary: '蓝图单选 5 考点：二元极值判别、二重积分对称性、正项级数比较判别、隐函数偏导公式、阿贝尔定理推收敛范围，每考点一题完整分步解。',
          keyPoints: [
            '★★★ 二元极值四步（考点1）：$z_x=0$、$z_y=0$ 解驻点 → 算 $A=z_{xx}$、$B=z_{xy}$、$C=z_{yy}$ → $\\Delta=AC-B^2$：$>0$ 且 $A>0$ 极小、$>0$ 且 $A<0$ 极大、$<0$ 非极值、$=0$ 失效',
            '★★★ 二重积分对称性（考点2）：区域关于某轴对称 + 被积函数关于对应变量为奇 → 直接 0；剩下常数部分 = 常数 × 区域面积（菱形 $|x|+|y|\\le1$ 面积 = 2）',
            '★★★ 正项级数（考点3）：抓大头找同阶参照 $\\frac1{n^p}$，用比较判别法极限形式（比值极限为正有限常数则同敛散）；$p\\le1$ 发散、$p>1$ 收敛',
            '★★★ 隐函数偏导公式（考点4）：$z_x=-\\frac{F_x}{F_z}$、$z_y=-\\frac{F_y}{F_z}$——$F$ 中 $x,y,z$ 三者地位平等，各偏导独立求，别把 $z$ 当 $x$ 的函数',
            '★★ 阿贝尔定理（考点5）：幂级数在 $x_1$ 收敛 ⇒ 距中心**更近**（$|x-x_0|<|x_1-x_0|$）处必绝对收敛；**更远**处敛散性无法确定——先算距离再下结论',
          ],
          explanation: `## 单选 5 考点 = 套路识别 + 半程排除

**极值题**（考点1）：解驻点后 $AC-B^2$ 一行判别，见 [→ 二元极值](#/subject/calb2?l=calb2-le3)；注意 $\\Delta<0$ 的驻点不是极值点，"驻点=极值点"选项必错。

**对称性题**（考点2）：先看区域对称轴，奇函数清零、常数算面积。见 [→ 二重积分](#/subject/calb2?l=calb2-le3)。

**敛散题**（考点3）：通项抓大头找 $p$，极限比较出结论。见 [→ 级数判敛](#/subject/calb2?l=calb2-le4)。

**隐函数题**（考点4）：背公式 $z_x=-\\frac{F_x}{F_z}$，三个偏导平等地求。

**阿贝尔题**（考点5）：先算点到中心的距离：更近绝对收敛、更远说不清。见 [→ 幂级数](#/subject/calb2?l=calb2-le4&a=ex1)。`,
          formulas: [
            { name: '二元极值判别法', tex: 'A=z_{xx},\\ B=z_{xy},\\ C=z_{yy},\\qquad \\Delta=AC-B^2', note: '$\\Delta>0,A>0$ 极小；$\\Delta>0,A<0$ 极大；$\\Delta<0$ 非极值（鞍点）；$\\Delta=0$ 判别法失效' },
            { name: '二重积分对称性', tex: '\\iint_D f\\,dxdy=0\\ (f\\ \\text{为奇函数且 } D\\ \\text{对称}),\\qquad \\iint_D c\\,dxdy=c\\cdot S_D', note: '先用对称性清零奇函数项，常数项只剩区域面积' },
            { name: '比较判别法（极限形式）', tex: '\\lim_{n\\to\\infty}\\frac{u_n}{v_n}=l\\ (0<l<+\\infty)\\ \\Rightarrow\\ \\sum u_n\\ \\text{与}\\ \\sum v_n\\ \\text{同敛散}', note: '正项级数拿 p 级数当参照：$p\\le1$ 发散、$p>1$ 收敛' },
            { name: '隐函数求偏导公式', tex: '\\frac{\\partial z}{\\partial x}=-\\frac{F_x}{F_z},\\qquad \\frac{\\partial z}{\\partial y}=-\\frac{F_y}{F_z}', note: '先把方程移项成 $F(x,y,z)=0$，三个偏导各自独立计算' },
            { name: '阿贝尔定理', tex: '\\sum a_n(x-x_0)^n\\ \\text{在}\\ x_1\\ne x_0\\ \\text{收敛}\\ \\Rightarrow\\ |x-x_0|<|x_1-x_0|\\ \\text{内绝对收敛}', note: '反向：在 $x_1$ 发散 ⇒ $|x-x_0|>|x_1-x_0|$ 内发散' },
          ],
          terms: [
            { term: '驻点', def: '使 $z_x=z_y=0$ 的点；可微函数的极值点必是驻点，但驻点不一定是极值点。' },
            { term: '鞍点', def: '$AC-B^2<0$ 的驻点：沿一个方向是极小、沿另一方向是极大，不是极值点。' },
            { term: 'p 级数', def: '$\\sum\\frac1{n^p}$：$p>1$ 收敛、$p\\le1$ 发散，是正项级数比较判别的标准参照物。' },
            { term: '隐函数', def: '由方程 $F(x,y,z)=0$ 确定的函数 $z=f(x,y)$，其偏导用隐函数求导公式计算。' },
            { term: '阿贝尔定理', def: '幂级数收敛性沿中心对称传播：一个收敛点保证内侧全部绝对收敛，一个发散点保证外侧全部发散。' },
          ],
          examples: [
            {
              question: '蓝图（单选 1）：求函数 $z=x^2-2xy+4y^2-y^3$ 的驻点与极值点',
              steps: [
                { t: '一阶偏导置零：$z_x=2x-2y=0$，$z_y=-2x+8y-3y^2=0$', d: '依据：可微函数的极值点必为驻点，先解方程组找全部驻点', ref: 'calb2-le3' },
                { t: '解方程组：由第一式 $x=y$，代入第二式 $-2y+8y-3y^2=3y(2-y)=0$，得 $y=0$ 或 $y=2$，驻点 $(0,0)$ 与 $(2,2)$', d: '依据：消元代入，把二元方程组化成一元' },
                { t: '算二阶系数：$A=z_{xx}=2$，$B=z_{xy}=-2$，$C=z_{yy}=8-6y$', d: '依据：判别法 $\\Delta=AC-B^2$ 需要驻点处的三个二阶偏导' },
                { t: '在 $(0,0)$：$\\Delta=2\\times8-(-2)^2=12>0$ 且 $A=2>0$，是极小值点（极小值 $z=0$）', d: '依据：$\\Delta>0,A>0\\Rightarrow$ 极小；$\\Delta>0,A<0\\Rightarrow$ 极大' },
                { t: '在 $(2,2)$：$C=8-12=-4$，$\\Delta=2\\times(-4)-4=-12<0$，不是极值点（鞍点）', d: '依据：$\\Delta<0$ 时驻点必非极值点' },
              ],
              answer: '**驻点 $(0,0)$ 与 $(2,2)$；极值点只有 $(0,0)$（极小值点）**——"驻点都是极值点"的选项必错',
            },
            {
              question: '蓝图（单选 2）：求 $I=\\iint_D\\left(y^3\\cos x+4\\right)dx\\,dy$，$D:\\ |x|+|y|\\le1$',
              steps: [
                { t: '拆项：$I=\\iint_D y^3\\cos x\\,dxdy+\\iint_D4\\,dxdy$', d: '依据：积分的线性性质', ref: 'calb2-le3' },
                { t: '清零奇项：$D$（菱形）关于 $x$ 轴对称，$y^3\\cos x$ 关于 $y$ 是奇函数（$y^3$ 是奇函数），故 $\\iint_D y^3\\cos x\\,dxdy=0$', d: '依据：区域关于 $x$ 轴对称 + 被积函数关于 $y$ 为奇 ⇒ 积分为 0' },
                { t: '算面积：$\\iint_D4\\,dxdy=4S_D$；$D$ 是对角线长 2 的正方形（顶点 $(\\pm1,0)$、$(0,\\pm1)$），$S_D=\\dfrac{d_1d_2}{2}=2$', d: '依据：常数在区域上的积分 = 常数 × 区域面积；菱形面积 = 对角线乘积之半' },
                { t: '$I=0+4\\times2=8$', d: '依据：合并两项' },
              ],
              answer: '**8**（口诀：对称清零 + 常数算面积）',
            },
            {
              question: '蓝图（单选 3）：判断 $\\sum_{n=1}^{\\infty}\\dfrac{1}{\\sqrt[3]{n^2+1}}$ 的敛散性',
              steps: [
                { t: '抓大头找参照：$n\\to\\infty$ 时 $n^2+1\\sim n^2$，通项 $\\dfrac1{(n^2+1)^{1/3}}\\sim\\dfrac1{n^{2/3}}$', d: '依据：正项级数比较判别的第一步——找与通项同阶的 p 级数', ref: 'calb2-le4' },
                { t: '极限比较：$\\lim_{n\\to\\infty}\\dfrac{1/(n^2+1)^{1/3}}{1/n^{2/3}}=\\lim_{n\\to\\infty}\\left(\\dfrac{n^2}{n^2+1}\\right)^{1/3}=1\\in(0,+\\infty)$', d: '依据：比较判别法的极限形式——比值极限为正有限常数则两级数同敛散' },
                { t: '结论：$p$ 级数 $\\sum\\dfrac1{n^{2/3}}$ 中 $p=\\dfrac23\\le1$ 发散，故原级数发散', d: '依据：$p\\le1$ 时 p 级数发散' },
              ],
              answer: '**发散**（对照物是 $p=\\frac23$ 的 p 级数；通项趋于 0 只过"必要条件"关，不代表收敛）',
            },
            {
              question: '蓝图（单选 4）：求由 $x^3+2xy-y^2-2\\sqrt z=0$ 所确定隐函数 $z=f(x,y)$ 的偏导 $\\dfrac{\\partial z}{\\partial x}$ 与 $\\dfrac{\\partial z}{\\partial y}$',
              steps: [
                { t: '命名 $F(x,y,z)=x^3+2xy-y^2-2\\sqrt z$，平等地求偏导：$F_x=3x^2+2y$，$F_y=2x-2y$', d: '依据：隐函数求导公式要求 $F$ 对三个变量的偏导；求 $F_x$ 时 $y,z$ 都当常数', ref: 'calb2-le3' },
                { t: '$F_z=-2\\cdot\\dfrac1{2\\sqrt z}=-\\dfrac1{\\sqrt z}$', d: '依据：$\\frac{d}{dz}\\sqrt z=\\frac{1}{2\\sqrt z}$；$F_z\\ne0$ 处隐函数存在' },
                { t: '套公式：$\\dfrac{\\partial z}{\\partial x}=-\\dfrac{F_x}{F_z}=(3x^2+2y)\\sqrt z$，$\\dfrac{\\partial z}{\\partial y}=-\\dfrac{F_y}{F_z}=2(x-y)\\sqrt z$', d: '依据：$z_x=-\\frac{F_x}{F_z}$、$z_y=-\\frac{F_y}{F_z}$，负负得正' },
              ],
              answer: '**$\\dfrac{\\partial z}{\\partial x}=(3x^2+2y)\\sqrt z$，$\\dfrac{\\partial z}{\\partial y}=2(x-y)\\sqrt z$**',
            },
            {
              question: '蓝图（单选 5）：如果幂级数 $\\sum_{n=1}^{\\infty}a_n(x+1)^n$ 在 $x=1$ 处是收敛的，则该幂级数在 $x=\\dfrac52$ 处',
              steps: [
                { t: '找中心、算距离：级数中心 $x_0=-1$；收敛点 $x=1$ 距中心 $|1-(-1)|=2$；考察点 $x=\\dfrac52$ 距中心 $\\left|\\dfrac52+1\\right|=\\dfrac72$', d: '依据：阿贝尔定理以"到中心的距离"为尺度比较', ref: 'calb2-le4' },
                { t: '由阿贝尔定理：在 $x=1$ 收敛 ⇒ $|x+1|<2$ 即 $-3<x<1$ 内必然绝对收敛', d: '依据：阿贝尔定理——收敛点内侧全部绝对收敛' },
                { t: '比较距离：$\\dfrac72>2$，$x=\\dfrac52$ 在绝对收敛范围之外，属"可收敛可发散"地带（取 $R=2$ 的级数则它发散，取 $R=4$ 的级数则它收敛），"必然绝对收敛"不成立', d: '依据：阿贝尔定理只保证更近处；对更远处没有任何保证' },
                { t: '结论：在 $x=\\dfrac52$ 处敛散性无法确定。反例：$\\sum\\dfrac{(x+1)^n}{n^2 2^n}$ 在 $x=1$ 收敛，但在 $x=\\dfrac52$ 处通项不趋于 0，发散', d: '依据：两个不同半径的具体级数给出两种相反结局，说明无必然结论' },
              ],
              answer: '**敛散性无法确定（"必然绝对收敛"的说法错误）**——陷阱在距离：$\\left|\\frac52-(-1)\\right|=\\frac72>2$；若考察点落在 $(-3,1)$ 内则必绝对收敛',
            },
          ],
          quiz: [
            { q: '函数 $z=x^2-y^2$ 的驻点 $(0,0)$', options: ['是极小值点', '是极大值点', '不是极值点（$\\Delta=AC-B^2<0$）', '判别法失效无法判断'], answer: 2, explain: '$A=2$、$B=0$、$C=-2$，$\\Delta=-4<0$，鞍点非极值。' },
            { q: '$\\iint_D(x^2y+x)\\,dxdy$，$D:x^2+y^2\\le1$ 等于', options: ['0', '$\\dfrac\\pi2$', '$\\pi$', '$2\\pi$'], answer: 0, explain: '$x^2y$ 关于 $y$ 为奇（$D$ 关于 $x$ 轴对称）清零；$x$ 关于 $x$ 为奇（$D$ 关于 $y$ 轴对称）清零，故 $I=0$。' },
            { q: '$\\sum_{n=1}^{\\infty}\\dfrac1{\\sqrt n}$ 的敛散性是', options: ['收敛', '发散（$p=\\frac12\\le1$）', '绝对收敛', '无法确定'], answer: 1, explain: '它就是 $p=\\frac12<1$ 的 p 级数，发散。' },
            { q: '由 $x^2+y^2+z^2=4$ 确定隐函数 $z=f(x,y)$，则 $\\dfrac{\\partial z}{\\partial x}=$', options: ['$-\\dfrac xz$', '$\\dfrac xz$', '$-\\dfrac x2$', '$\\dfrac zx$'], answer: 0, explain: '$F=x^2+y^2+z^2$，$z_x=-\\frac{F_x}{F_z}=-\\frac{2x}{2z}=-\\frac xz$。' },
            { q: '幂级数 $\\sum a_n(x-2)^n$ 在 $x=0$ 处收敛，则它在 $x=1$ 处', options: ['必然绝对收敛', '必然条件收敛', '必然发散', '敛散性无法确定'], answer: 0, explain: '中心 2：$x=0$ 距离 2；$x=1$ 距离 1，比收敛点更近 ⇒ 由阿贝尔定理必绝对收敛。' },
          ],
        },
        {
          id: 'calb2-r-l3',
          title: '判断题 · 考点通关（蓝图 5 考点）',
          level: 'key',
          summary: '蓝图判断 5 考点：面积与旋转体体积计算、两种可降阶方程思路、连续/偏导/可微关系、极坐标二重积分、级数性质高频判断点——判断题本质是"小计算 + 概念抠字眼"。',
          keyPoints: [
            "★★★ 面积 $A=\\int_a^b f(x)dx$、绕 $x$ 轴旋转体 $V=\\pi\\int_a^b f^2(x)dx$——两处必查：$\\pi$ 有没有写、$f^2$ 有没有平方（考点1）",
            "★★ 两种可降阶（考点2）：缺 $y$ 的 $y''=f(x,y')$ 令 $p=y'$ 得 $p'=f(x,p)$；缺 $x$ 的 $y''=f(y,y')$ 令 $p=y'$ 且 $y''=p\\frac{dp}{dy}$",
            '★★★ 二元函数关系链（考点3）：偏导连续 ⇒ 可微 ⇒（连续 且 偏导存在）；所有反向箭头都不成立，"偏导存在 ⇒ 连续"在一元成立、在二元不成立',
            '★★★ 极坐标三件套（考点4）：$x=r\\cos\\theta$、$y=r\\sin\\theta$、$dxdy=r\\,dr\\,d\\theta$——漏乘 $r$ 是本考点第一大错',
            '★★ 级数性质（考点5）判断口诀：$u_n\\to0$ 是必要条件（反推错）；加括号收敛推不出原级数收敛；绝对收敛必收敛；收敛 ± 发散 = 发散',
          ],
          explanation: `## 判断题 = 小计算 + 抠字眼

**要算的**：面积与旋转体（考点1）——圆盘公式别忘了 $\\pi$ 与平方，见 [→ 定积分应用](#/subject/calb2?l=calb2-le2)；极坐标二重积分（考点4）——三件套换元，**$r$ 因子必写**，见 [→ 极坐标二重积分](#/subject/calb2?l=calb2-le3&a=term2)。

**背关系的**：可降阶——"缺 $y$ 用 $p'$、缺 $x$ 用 $p\\frac{dp}{dy}$"，见 [→ 可降阶方程](#/subject/calb2?l=calb2-le1&a=term2)；连续/偏导/可微只记主链"偏导连续 ⇒ 可微 ⇒ 连续 + 偏导存在"，其余说法全不成立。

**抠字眼的**：级数性质（考点5）高频判断点见下方问答卡，最常考三条：$u_n\\to0$ 反推不成立、加括号不还原、绝对收敛必收敛（PPT 复习页定理 2）。`,
          formulas: [
            { name: '平面图形面积', tex: 'A=\\int_a^b\\left[f(x)-g(x)\\right]dx\\quad(f\\ \\text{在上})', note: '或对 $y$ 积分 $A=\\int_c^d\\left[\\psi(y)-\\varphi(y)\\right]dy$' },
            { name: '旋转体体积（圆盘法）', tex: 'V_x=\\pi\\int_a^b f^2(x)dx,\\qquad V_y=\\pi\\int_c^d g^2(y)dy', note: '绕 $x$ 轴用 $\\pi\\int y^2dx$，本质是圆盘面积累加' },
            { name: '可降阶替换', tex: "\\text{缺 }y:\\ p=y'\\Rightarrow y''=p',\\qquad \\text{缺 }x:\\ y''=p\\dfrac{dp}{dy}", note: '把二阶降为一阶；解出 $p$ 后再积分一次回 $y$' },
            { name: '极坐标变换', tex: '\\iint_Df(x,y)dxdy=\\iint_{D\'}f(r\\cos\\theta,r\\sin\\theta)\\,r\\,dr\\,d\\theta', note: '多出的 $r$ 来自雅可比行列式；圆域对应 $\\theta$ 从 0 到 $2\\pi$' },
            { name: '级数收敛必要条件与绝对收敛定理', tex: '\\sum u_n\\ \\text{收敛}\\Rightarrow\\lim_{n\\to\\infty}u_n=0;\\qquad \\sum|u_n|\\ \\text{收敛}\\Rightarrow\\sum u_n\\ \\text{收敛}', note: '两条反向都不成立：$u_n\\to0$ 推不出收敛（调和级数）；收敛推不出绝对收敛' },
          ],
          terms: [
            { term: '旋转体', def: '平面图形绕一条直线旋转一周形成的立体；体积用圆盘法 $\\pi\\int f^2dx$ 累加。' },
            { term: '可降阶方程', def: '不含某个变量的二阶方程，通过代换 $p=y\'$ 化为一阶方程求解。' },
            { term: '可微性', def: '全增量可写成 $A\\Delta x+B\\Delta y+o(\\rho)$；二元中"可微"强于"连续"与"偏导存在"。' },
            { term: '极坐标系', def: '用 $(r,\\theta)$ 定位平面点：$x=r\\cos\\theta$、$y=r\\sin\\theta$，圆域与扇形域积分首选。' },
            { term: '条件收敛', def: '级数自身收敛但加绝对值后发散（如 $\\sum\\frac{(-1)^n}{n}$）。' },
          ],
          examples: [
            {
              question: '蓝图（判断 1）：求区间 $\\left[0,\\dfrac\\pi2\\right]$ 上由 $y=\\sin x$ 与 $x$ 轴所围图形的面积，以及该图形绕 $x$ 轴旋转一周所得旋转体体积',
              steps: [
                { t: '面积：$A=\\int_0^{\\pi/2}\\sin x\\,dx=\\left[-\\cos x\\right]_0^{\\pi/2}=-\\cos\\dfrac\\pi2+\\cos0=1$', d: '依据：曲边梯形面积公式——曲线在 $x$ 轴上方，直接积 $f(x)$', ref: 'calb2-le2' },
                { t: '体积：$V=\\pi\\int_0^{\\pi/2}\\sin^2x\\,dx=\\pi\\int_0^{\\pi/2}\\dfrac{1-\\cos2x}{2}dx=\\pi\\left[\\dfrac x2-\\dfrac{\\sin2x}4\\right]_0^{\\pi/2}=\\pi\\left(\\dfrac\\pi4-0\\right)=\\dfrac{\\pi^2}4$', d: '依据：圆盘法 $V=\\pi\\int f^2dx$；降幂公式 $\\sin^2x=\\frac{1-\\cos2x}{2}$，$\\sin\\pi=0$' },
              ],
              answer: '**$A=1$，$V=\\dfrac{\\pi^2}4$**（$V$ 必须带 $\\pi$ 与平方后的积分，漏一处即丢分）',
            },
            {
              question: "蓝图（判断 2）：说明 $y''=f(x,y')$ 型与 $y''=f(y,y')$ 型两种可降阶二阶方程的降阶思路",
              steps: [
                { t: "缺 $y$ 型 $y''=f(x,y')$：令 $p=y'$（$p$ 是 $x$ 的函数），则 $y''=p'$，方程化为 $p'=f(x,p)$——一阶方程；解出 $p=p(x)$ 后再积分 $y=\\int p(x)dx+C_2$", d: "依据：方程中不出现 $y$ 本身，把 $y'$ 当作新未知函数即可降一阶", ref: 'calb2-le1' },
                { t: "缺 $x$ 型 $y''=f(y,y')$：令 $p=y'$ 并把 $p$ 视为 $y$ 的函数，用链式法则 $y''=\\dfrac{dp}{dx}=\\dfrac{dp}{dy}\\cdot\\dfrac{dy}{dx}=p\\dfrac{dp}{dy}$，方程化为 $p\\dfrac{dp}{dy}=f(y,p)$——$p$ 关于 $y$ 的一阶方程", d: '依据：方程不出现 $x$，改以 $y$ 为自变量、$p=p(y)$，降阶后往往可分离变量' },
                { t: '口诀对照：缺 $y$ 用 $p\'$，缺 $x$ 用 $p\\dfrac{dp}{dy}$；两种都要"解两次"——先解 $p$，再积分回 $y$，通解含两个任意常数', d: '依据：二阶方程通解必须有两个独立常数，少一个即不完整' },
              ],
              answer: "**缺 $y$：令 $p=y'$ 得 $p'=f(x,p)$；缺 $x$：令 $p=y'$ 且 $y''=p\\frac{dp}{dy}$——先求 $p$ 再积分回 $y$**",
            },
            {
              question: '蓝图（判断 3）：理清二元函数"连续、偏导数存在、可微"的关系，并判断常见说法正误',
              steps: [
                { t: '主链：偏导数连续 ⇒ 可微；可微 ⇒ 连续 且 偏导数存在。最强条件是"偏导连续"，"连续"与"偏导存在"都由"可微"保证', d: '依据：可微定义 $\\Delta z=A\\Delta x+B\\Delta y+o(\\rho)$ 同时推出连续与偏导存在', ref: 'calb2-le3' },
                { t: '说法一"连续 ⇒ 可微"：错。反例 $f(x,y)=\\sqrt{x^2+y^2}$ 在原点连续但不可微', d: '依据：连续只是可微的必要条件；圆锥面在尖点连续但全增量不呈线性主部' },
                { t: '说法二"偏导存在 ⇒ 连续"：错。反例 $f(x,y)=\\dfrac{xy}{x^2+y^2}$（原点处补充定义为 0）在原点两个偏导都存在（沿坐标轴方向极限为 0）但不连续', d: '依据：偏导存在只约束沿 $x$ 轴、$y$ 轴两个方向的行为，管不住其他方向——这是二元与一元的本质区别' },
                { t: '说法三"可微 ⇒ 偏导连续"：错。偏导连续是可微的充分条件而非必要条件（存在可微但偏导不连续的反例）', d: '依据：主链上唯一"更强"的条件是偏导连续，它单向推出可微，不可反推' },
              ],
              answer: '**只记一条主链：偏导连续 ⇒ 可微 ⇒ 连续 且 偏导存在；所有反向说法全部不成立**',
            },
            {
              question: '蓝图（判断 4）：极坐标下求解 $I=\\iint_D e^{x^2+y^2}\\,dxdy$，其中 $D:\\ x^2+y^2\\le4$',
              steps: [
                { t: '换元：$x=r\\cos\\theta$、$y=r\\sin\\theta$，则 $x^2+y^2=r^2$，$dxdy=r\\,dr\\,d\\theta$；区域 $D$ 变为 $0\\le\\theta\\le2\\pi$、$0\\le r\\le2$', d: '依据：极坐标变换三件套；圆域对应矩形区域 $[0,2\\pi]\\times[0,2]$', ref: 'calb2-le3' },
                { t: '化为二次积分：$I=\\int_0^{2\\pi}d\\theta\\int_0^2e^{r^2}r\\,dr$', d: '依据：先 $\\theta$ 后 $r$（本题两个变量完全分离，先后皆可）' },
                { t: '内层：$\\int_0^2e^{r^2}r\\,dr=\\dfrac12\\int_0^2e^{r^2}d(r^2)=\\dfrac12\\left[e^{r^2}\\right]_0^2=\\dfrac12(e^4-1)$', d: '依据：凑微分 $r\\,dr=\\frac12d(r^2)$——必须上极坐标的原因：直角坐标下 $e^{x^2}$ 没有初等原函数' },
                { t: '外层：$I=2\\pi\\cdot\\dfrac12(e^4-1)=\\pi(e^4-1)$', d: '依据：对 $\\theta$ 积分即乘 $2\\pi$' },
              ],
              answer: '**$I=\\pi(e^4-1)$**（易错点：漏乘 $r$ 因子；"被积函数只含 $x^2+y^2$ + 区域是圆域" = 必须用极坐标的信号）',
            },
            {
              question: '蓝图（判断 5 · 级数性质）配套高频判断例："级数 $(1-1)+(1-1)+\\cdots=0$ 收敛，故原级数 $1-1+1-1+\\cdots$ 也收敛"——对吗？',
              steps: [
                { t: '加括号后的级数每项为 $1-1=0$，部分和恒为 0，收敛于 0——前半句成立', d: '依据：部分和数列 $S_n=0$ 收敛' },
                { t: '原级数 $1-1+1-1+\\cdots$ 的部分和依次为 $1,0,1,0,\\dots$，极限不存在，发散——后半句不成立', d: '依据：部分和数列极限不存在即发散' },
                { t: '结论："加括号后收敛"推不出"原级数收敛"；只有收敛级数才能随意加括号且和不变', d: '依据：级数性质——括号运算只对收敛级数安全' },
              ],
              answer: '**错**（反例正是 $(1-1)+(1-1)+\\cdots$；其余高频级数判断点见下方问答卡）',
            },
          ],
          qa: [
            { tag: '判断', q: '若 $\\lim_{n\\to\\infty}u_n=0$，则 $\\sum u_n$ 收敛？', a: '**错**。$u_n\\to0$ 只是必要条件。反例：调和级数 $\\sum\\frac1n$ 通项趋于 0 但发散。反向才成立：收敛 ⇒ $u_n\\to0$。' },
            { tag: '判断', q: '若 $\\sum u_n$ 收敛，则 $\\lim u_n=0$？', a: '**对**。级数收敛的必要条件；实战用法：通项不趋于 0 的级数直接判发散（秒杀）。' },
            { tag: '判断', q: '若 $\\sum|u_n|$ 收敛，则 $\\sum u_n$ 收敛？', a: '**对**。绝对收敛必收敛（PPT 复习页定理 2）。反向不成立：$\\sum\\frac{(-1)^n}{n}$ 收敛但不绝对收敛（条件收敛）。' },
            { tag: '判断', q: '收敛级数任意加括号后仍收敛，且和不变？', a: '**对**。有限结合不改变部分和的收敛性与极限。注意方向性：加括号后收敛推不出原级数收敛。' },
            { tag: '判断', q: '若 $\\sum u_n$ 发散、$\\sum v_n$ 收敛，则 $\\sum(u_n+v_n)$ 发散？', a: '**对**。反证：若 $u_n+v_n$ 收敛，则 $u_n=(u_n+v_n)-v_n$ 也收敛，矛盾。但"发散 + 发散"可能收敛（如 $\\frac1n$ 与 $-\\frac1n$）。' },
            { tag: '判断', q: '改变级数的有限项不影响敛散性？', a: '**对**。敛散性由 $n\\to\\infty$ 的"尾巴"决定，有限项只改变和的数值。' },
          ],
          quiz: [
            { q: '$y=\\sin x$ 在 $[0,\\pi]$ 上与 $x$ 轴围成的面积为', options: ['2', '1', '$\\dfrac\\pi2$', '$\\pi$'], answer: 0, explain: '$\\int_0^\\pi\\sin x\\,dx=\\left[-\\cos x\\right]_0^\\pi=2$。' },
            { q: '曲线 $y=\\sqrt x$ 在 $[0,1]$ 上绕 $x$ 轴旋转一周的体积为', options: ['$\\dfrac\\pi2$', '$\\pi$', '$\\dfrac\\pi4$', '$\\dfrac{2\\pi}3$'], answer: 0, explain: '$V=\\pi\\int_0^1(\\sqrt x)^2dx=\\pi\\int_0^1x\\,dx=\\frac\\pi2$。' },
            { q: '"二元函数 $f$ 在点 $P$ 可微"能推出', options: ['$f$ 在 $P$ 连续且偏导数存在', '$f$ 在 $P$ 的偏导数连续', '$f$ 在 $P$ 连续但偏导数不一定存在', '$f$ 在 $P$ 一定取得极值'], answer: 0, explain: '可微 ⇒ 连续 且 偏导存在；但推不出偏导连续（那是更强的充分条件）。' },
            { q: '极坐标下 $\\iint_{x^2+y^2\\le1}dxdy$ 化为', options: ['$\\int_0^{2\\pi}d\\theta\\int_0^1 r\\,dr$', '$\\int_0^{2\\pi}d\\theta\\int_0^1 dr$', '$\\int_0^{\\pi}d\\theta\\int_0^1 r\\,dr$', '$\\int_0^{2\\pi}d\\theta\\int_0^1 r^2\\,dr$'], answer: 0, explain: '$dxdy=r\\,dr\\,d\\theta$，$\\theta$ 转满 $2\\pi$；结果 $2\\pi\\cdot\\frac12=\\pi$ 正是单位圆面积。' },
            { q: '"若 $\\sum u_n$ 收敛，则 $\\sum\\frac1{u_n}$ 收敛"（$u_n>0$）这一说法', options: ['错误，如 $u_n=\\frac1{2^n}$ 时 $\\sum2^n$ 发散', '正确', '正确，但仅对正项级数成立', '无法判断'], answer: 0, explain: '取收敛的 $\\sum2^{-n}$，其倒数项级数 $\\sum2^n$ 通项不趋于 0，发散；"倒数"会彻底改变敛散性。' },
          ],
        },
        {
          id: 'calb2-r-l4',
          title: '计算题 · 考点通关（蓝图 5 例全解）',
          level: 'core',
          summary: '蓝图计算 5 考点：一阶线性方程通解公式、定积分换元、复合函数链式法则、直角坐标二重积分选序、交错级数绝对/条件收敛判别，每题完整分步解。',
          keyPoints: [
            "★★★ 一阶线性 $y'+P(x)y=Q(x)$（考点1）：不猜不凑，直接套 $y=e^{-\\int Pdx}\\left[\\int Qe^{\\int Pdx}dx+C\\right]$，先算 $\\int Pdx$ 这个指数因子",
            '★★★ 定积分换元（考点2）：根式整体设元 $t=\\sqrt{2x+1}$ → 反解 $x$ → 换 $dx$ → **上下限同步换**，最后在新变量下算完即可、不必回代',
            '★★★ 复合函数链式法则（考点3）：画链 $z\\to(u,v)\\to(x,y)$，对 $x$ 的偏导 = 沿所有路径求导再相加：$z_x=z_u u_x+z_v v_x$；最后把 $u,v$ 回代',
            '★★★ 二重积分选序（考点4）：$X$ 型要分段就改 $Y$ 型——由 $y^2=x$ 与 $y=x-2$ 围成的区域必须"先 $x$ 后 $y$"，内层上下限是 $y$ 的函数',
            '★★★ 交错级数（考点5）三步：① $\\sum|u_n|$ 收敛？→ 绝对收敛；② 否则上莱布尼茨（单调递减 + 趋于 0）→ 条件收敛；③ 莱布尼茨也过不了 → 发散',
          ],
          explanation: `## 计算 5 考点全是"公式流水线"

**方程题**（考点1）：认出 $y'+P(x)y=Q(x)$ 直接套通解公式。见 [→ 一阶线性方程](#/subject/calb2?l=calb2-le1&a=kp2)。

**定积分题**（考点2）：根号整体设元，换限后算到底。见 [→ 定积分计算](#/subject/calb2?l=calb2-le2)。

**偏导题**（考点3）：链式法则路径相加，最后回代。见 [→ 链式法则](#/subject/calb2?l=calb2-le3)。

**二重积分题**（考点4）：先画区域再选序：抛物线+直线围成时 Y 型必胜。见 [→ 二重积分](#/subject/calb2?l=calb2-le3)。

**敛散题**（考点5）：绝对值级数用 $\\sim\\frac1n$ 判发散，再上莱布尼茨。见 [→ 交错级数](#/subject/calb2?l=calb2-le4)。`,
          formulas: [
            { name: '一阶线性方程通解', tex: "y'+P(x)y=Q(x)\\ \\Rightarrow\\ y=e^{-\\int Pdx}\\left[\\int Q(x)e^{\\int Pdx}dx+C\\right]", note: '先算 $\\int Pdx$；$e^{\\int Pdx}$ 常与 $Q$ 凑出可积形式' },
            { name: '定积分换元法', tex: "\\int_a^b f(x)dx=\\int_{\\alpha}^{\\beta}f\\left(\\varphi(t)\\right)\\varphi'(t)dt", note: '换元必换限：$x=a\\leftrightarrow t=\\alpha$，$x=b\\leftrightarrow t=\\beta$；新变量算到底不用回代' },
            { name: '链式法则（二元复合）', tex: '\\frac{\\partial z}{\\partial x}=\\frac{\\partial z}{\\partial u}\\frac{\\partial u}{\\partial x}+\\frac{\\partial z}{\\partial v}\\frac{\\partial v}{\\partial x}', note: '路径相加：$z$ 到 $x$ 有几条链就加几项' },
            { name: 'Y 型二次积分', tex: '\\iint_Df\\,dxdy=\\int_c^ddy\\int_{x_1(y)}^{x_2(y)}f\\,dx', note: '左右边界能写成 $y$ 的表达式时选 Y 型' },
            { name: '莱布尼茨判别法', tex: 'u_n\\ge u_{n+1}>0\\ \\text{且}\\ \\lim_{n\\to\\infty}u_n=0\\ \\Rightarrow\\ \\sum(-1)^nu_n\\ \\text{收敛}', note: '只判"自身收敛"；要分绝对/条件还需看 $\\sum|u_n|$' },
            { name: '绝对收敛与条件收敛', tex: '\\sum|u_n|\\ \\text{收敛}\\Rightarrow\\text{绝对收敛};\\qquad \\sum u_n\\ \\text{收敛而}\\ \\sum|u_n|\\ \\text{发散}\\Rightarrow\\text{条件收敛}', note: '判别顺序：先绝对后条件' },
          ],
          terms: [
            { term: '一阶线性方程', def: "$y'+P(x)y=Q(x)$：未知函数及其一阶导都是一次幂，有现成通解公式。" },
            { term: '第二类换元法', def: '设 $x=\\varphi(t)$ 把难积的 $x$ 换成好积的 $t$；定积分必须同步换上下限。' },
            { term: '链式法则', def: '复合函数求导规则：沿每条"变量链"乘到底，再对各条链求和。' },
            { term: '二次积分', def: '把二重积分拆成两次定积分：先算内层（上限可含另一变量），再算外层。' },
            { term: '条件收敛', def: '级数收敛但取绝对值后发散；交错级数用莱布尼茨收敛、其绝对值级数发散时即它。' },
          ],
          examples: [
            {
              question: "蓝图（计算 1）：求微分方程 $y'+y\\cos x=e^{-\\sin x}$ 的通解",
              steps: [
                { t: '认型：$P(x)=\\cos x$，$Q(x)=e^{-\\sin x}$，是标准一阶线性非齐次方程 $y\'+P(x)y=Q(x)$', d: '依据：$y$ 与 $y\'$ 都是一次幂的方程即一阶线性方程', ref: 'calb2-le1' },
                { t: '算指数因子：$\\int P\\,dx=\\int\\cos x\\,dx=\\sin x$，故 $e^{\\int Pdx}=e^{\\sin x}$、$e^{-\\int Pdx}=e^{-\\sin x}$', d: '依据：通解公式 $y=e^{-\\int Pdx}\\left[\\int Qe^{\\int Pdx}dx+C\\right]$ 的前置计算' },
                { t: '算积分项：$\\int Qe^{\\int Pdx}dx=\\int e^{-\\sin x}\\cdot e^{\\sin x}dx=\\int1\\,dx=x+C_1$', d: '依据：指数因子与 $Q$ 的指数恰好相反，乘积归一——命题设计的送分点' },
                { t: '写出通解：$y=e^{-\\sin x}(x+C)$', d: '依据：代入通解公式' },
              ],
              answer: '**$y=e^{-\\sin x}(x+C)$**（$C$ 为任意常数；验算：代回方程左右两边都等于 $e^{-\\sin x}$）',
            },
            {
              question: '蓝图（计算 2）：求定积分 $\\int_0^4\\dfrac{x}{\\sqrt{2x+1}}\\,dx$',
              steps: [
                { t: '设元：令 $t=\\sqrt{2x+1}$，则 $t^2=2x+1$，$x=\\dfrac{t^2-1}2$，$dx=t\\,dt$', d: '依据：第二类换元法——根式整体设元，把根号消掉', ref: 'calb2-le2' },
                { t: '换限：$x=0\\Rightarrow t=1$；$x=4\\Rightarrow t=\\sqrt9=3$', d: '依据：换元必换限（旧限对应 $x$、新限对应 $t$）' },
                { t: '改写：原式 $=\\int_1^3\\dfrac{(t^2-1)/2}{t}\\cdot t\\,dt=\\dfrac12\\int_1^3(t^2-1)dt$', d: '依据：把 $x$ 与 $dx$ 全部换成 $t$ 的表达式，分子分母约去 $t$' },
                { t: '计算：$\\dfrac12\\left[\\dfrac{t^3}3-t\\right]_1^3=\\dfrac12\\left[(9-3)-\\left(\\dfrac13-1\\right)\\right]=\\dfrac12\\left(6+\\dfrac23\\right)=\\dfrac{10}3$', d: '依据：牛顿—莱布尼茨公式' },
              ],
              answer: '**$\\dfrac{10}3$**（换元后不必回代 $x$，直接在新变量下算完）',
            },
            {
              question: '蓝图（计算 3）：设 $z=e^u\\sin v$，$u=xy$，$v=x-y$，求 $\\dfrac{\\partial z}{\\partial x}$ 与 $\\dfrac{\\partial z}{\\partial y}$',
              steps: [
                { t: '画链：$z\\to(u,v)\\to(x,y)$；对 $x$ 有两条链（经 $u$ 与经 $v$），对 $y$ 同理', d: '依据：链式法则"路径相加"', ref: 'calb2-le3' },
                { t: '算各段导数：$z_u=e^u\\sin v$、$z_v=e^u\\cos v$；$u_x=y$、$v_x=1$；$u_y=x$、$v_y=-1$', d: '依据：外层对中间变量、中间变量对自变量的偏导逐一写出' },
                { t: '组装并回代：$\\dfrac{\\partial z}{\\partial x}=e^u\\sin v\\cdot y+e^u\\cos v\\cdot1=e^{xy}\\left[y\\sin(x-y)+\\cos(x-y)\\right]$', d: '依据：$z_x=z_uu_x+z_vv_x$；最后把 $u=xy$、$v=x-y$ 回代' },
                { t: '$\\dfrac{\\partial z}{\\partial y}=e^u\\sin v\\cdot x+e^u\\cos v\\cdot(-1)=e^{xy}\\left[x\\sin(x-y)-\\cos(x-y)\\right]$', d: '依据：$z_y=z_uu_y+z_vv_y$；注意 $v_y=-1$ 带来的负号' },
              ],
              answer: '**$z_x=e^{xy}\\left[y\\sin(x-y)+\\cos(x-y)\\right]$，$z_y=e^{xy}\\left[x\\sin(x-y)-\\cos(x-y)\\right]$**（漏乘 $u_y=x$ 或忘 $v_y=-1$ 是高频扣分点）',
            },
            {
              question: '蓝图（计算 4）：计算 $I=\\iint_Dxy\\,dx\\,dy$，其中 $D$ 是由抛物线 $y^2=x$ 和直线 $y=x-2$ 围成的闭区域',
              steps: [
                { t: '求交点：$\\begin{cases}y^2=x\\\\ y=x-2\\end{cases}\\Rightarrow y^2=y+2\\Rightarrow(y-2)(y+1)=0$，交点 $(1,-1)$ 与 $(4,2)$', d: '依据：联立两条边界方程；交点的 $y$ 坐标正是 Y 型积分的外层限', ref: 'calb2-le3' },
                { t: '选序：$X$ 型的下边界在两交点之间由抛物线下支与直线分段给出，要拆两块；改用 $Y$ 型：$-1\\le y\\le2$，$y^2\\le x\\le y+2$ 一段搞定', d: '依据：选序原则——哪种顺序不用分段就选哪种；$y^2=x$ 的 $x$ 边界恰是 $y$ 的显函数' },
                { t: '化为二次积分：$I=\\int_{-1}^{2}dy\\int_{y^2}^{y+2}xy\\,dx=\\int_{-1}^{2}y\\left[\\dfrac{x^2}2\\right]_{y^2}^{y+2}dy=\\dfrac12\\int_{-1}^{2}y\\left[(y+2)^2-y^4\\right]dy$', d: '依据：先 $x$ 后 $y$ 的 Y 型二次积分' },
                { t: '展开：$y\\left[(y+2)^2-y^4\\right]=y(y^2+4y+4-y^4)=y^3+4y^2+4y-y^5$', d: '依据：代数展开，为逐项积分做准备' },
                { t: '逐项积分：$\\dfrac12\\left[\\dfrac{y^4}4+\\dfrac{4y^3}3+2y^2-\\dfrac{y^6}6\\right]_{-1}^{2}$；$y=2$ 时值 $=4+\\dfrac{32}3+8-\\dfrac{32}3=12$；$y=-1$ 时值 $=\\dfrac14-\\dfrac43+2-\\dfrac16=\\dfrac34$；故 $I=\\dfrac12\\left(12-\\dfrac34\\right)=\\dfrac{45}8$', d: '依据：牛顿—莱布尼茨公式逐项计算（区间不对称，逐项老老实实算）' },
              ],
              answer: '**$I=\\dfrac{45}8$**（交点的 $y$ 坐标 $-1$、$2$ 就是外层积分限；选错积分次序是本题唯一难点）',
            },
            {
              question: '蓝图（计算 5）：判别交错级数 $\\sum_{n=1}^{\\infty}(-1)^n\\ln\\left(1+\\dfrac1n\\right)$ 是绝对收敛、条件收敛，还是发散',
              steps: [
                { t: '取绝对值：$\\left|(-1)^n\\ln\\left(1+\\frac1n\\right)\\right|=\\ln\\left(1+\\frac1n\\right)$，考察 $\\sum\\ln(1+\\frac1n)$', d: '依据：绝对收敛的判别从绝对值级数开始', ref: 'calb2-le4' },
                { t: '等价替换：$n\\to\\infty$ 时 $\\ln\\left(1+\\frac1n\\right)\\sim\\frac1n$，与调和级数 $\\sum\\frac1n$ 同敛散，发散 ⇒ 原级数不绝对收敛', d: '依据：$\\ln(1+u)\\sim u$（$u\\to0$）+ 比较判别法极限形式；调和级数 $p=1$ 发散' },
                { t: '莱布尼茨判自身：$a_n=\\ln(1+\\frac1n)$ 满足 $a_n>0$、单调递减（$n$ 增大则 $\\frac1n$ 减小）、$\\lim_{n\\to\\infty}a_n=\\ln1=0$，故 $\\sum(-1)^n\\ln(1+\\frac1n)$ 收敛', d: '依据：莱布尼茨判别法三条件——正项、单调递减、趋于 0' },
                { t: '结论：自身收敛 + 不绝对收敛 ⇒ 条件收敛', d: '依据：条件收敛的定义' },
              ],
              answer: '**条件收敛**（套路：绝对值级数用 $\\sim\\frac1n$ 判发散，原级数用莱布尼茨判收敛）',
            },
          ],
          quiz: [
            { q: "$y'+2y=1$ 的通解是", options: ['$y=\\dfrac12+Ce^{-2x}$', '$y=\\dfrac12+Ce^{2x}$', '$y=Ce^{-2x}$', '$y=1+Ce^{-2x}$'], answer: 0, explain: '$\\int Pdx=2x$，$\\int1\\cdot e^{2x}dx=\\frac12e^{2x}$，$y=e^{-2x}\\left(\\frac12e^{2x}+C\\right)=\\frac12+Ce^{-2x}$。' },
            { q: '$\\int_0^3\\dfrac{x}{\\sqrt{x+1}}dx=$', options: ['$\\dfrac83$', '$\\dfrac{10}3$', '4', '2'], answer: 0, explain: '令 $t=\\sqrt{x+1}$：$x=t^2-1$、$dx=2t\\,dt$，限 $1\\to2$；$2\\int_1^2(t^2-1)dt=2\\left(\\frac73-1\\right)=\\frac83$。' },
            { q: '$z=u^2v$，$u=x+y$，$v=xy$，则 $\\left.\\dfrac{\\partial z}{\\partial x}\\right|_{x=y=1}=$', options: ['8', '6', '4', '10'], answer: 0, explain: '$z_x=2uv\\cdot1+u^2v_x=2(x+y)xy+(x+y)^2y$；在 $(1,1)$ 处 $=2\\cdot2\\cdot1+4\\cdot1=8$。' },
            { q: '交换积分次序：$\\int_0^1dx\\int_x^1e^{y^2}dy=$', options: ['$\\dfrac{e-1}2$', '$\\dfrac{e+1}2$', '$e-1$', '$\\dfrac{e^2-1}2$'], answer: 0, explain: '区域 $0\\le x\\le y\\le1$，交换后 $\\int_0^1e^{y^2}y\\,dy=\\frac12\\left[e^{y^2}\\right]_0^1=\\frac{e-1}2$。' },
            { q: '$\\sum_{n=1}^{\\infty}\\dfrac{(-1)^n}{n^2}$ 是', options: ['绝对收敛', '条件收敛', '发散', '敛散性取决于 $n$ 的奇偶'], answer: 0, explain: '$\\sum\\frac1{n^2}$ 是 $p=2>1$ 的 p 级数，收敛 ⇒ 绝对收敛。' },
          ],
        },
        {
          id: 'calb2-r-l5',
          title: '证明题 · 考点通关（蓝图 2 例全解）',
          level: 'core',
          summary: '蓝图证明题只考一类——抽象多元函数恒等式：(1) 抽象复合函数链式求导配恒等式，(2) 隐函数求偏导代入验证，两题完整证明。',
          keyPoints: [
            '★★★ 抽象复合函数证明三步（例1）：设中间变量并记 $F_1,F_2$ → 链式法则求出各偏导 → 代入待证式合并因式（左右两侧会"约"出同一组组合）',
            '★★★ 隐函数证明套路（例2）：命名 $G=\\varphi(x-az,y-bz)$，用公式 $z_x=-\\frac{G_x}{G_z}$、$z_y=-\\frac{G_y}{G_z}$，代入 $az_x+bz_y$ 后分子分母恰好相同',
            "★★ $F_1$、$F_2$ 的含义：$F$ 对第 1、2 个（位置）中间变量的偏导——求 $F_1$ 时只动第一个位置，第二个位置当常数",
            '★★ 书写规范拿分点：先设记号 → 再写公式 → 后代入 → 末行"证毕"；隐函数证明要提一句 $a\\varphi_1+b\\varphi_2\\ne0$（隐函数存在前提）',
          ],
          explanation: `## 证明题 = 链式法则 + 隐函数公式的组合拳

**例 1（抽象复合）**：设 $s=2xy$、$t=3yz$，全用 $F_1F_2$ 记号——$s$ 链不含 $z$、$t$ 链不含 $x$，三条偏导各缺一项；代回后两边相同，恒等式自动成立。见 [→ 链式法则](#/subject/calb2?l=calb2-le3)。

**例 2（隐函数）**：命名 $G=\\varphi(x-az,y-bz)$，套 $z_x=-\\frac{G_x}{G_z}$、$z_y=-\\frac{G_y}{G_z}$ 求出两偏导，代回 $az_x+bz_y$ 后分子分母相同，约分 $=1$。见 [→ 隐函数求导](#/subject/calb2?l=calb2-le3&a=term3)。

**拿分点**：设记号一步不能省（PPT："利用隐函数求偏导的方法求出偏导进行证明"）；末行必须写"证毕"。`,
          formulas: [
            { name: '抽象复合链式法则', tex: 'u=F(s,t),\\ s=s(\\cdot),\\ t=t(\\cdot)\\ \\Rightarrow\\ u_x=F_1s_x+F_2t_x', note: '$F_1=\\frac{\\partial F}{\\partial s}$、$F_2=\\frac{\\partial F}{\\partial t}$，按位置编号' },
            { name: '隐函数求导公式', tex: 'G(x,y,z)=0\\ \\Rightarrow\\ z_x=-\\frac{G_x}{G_z},\\quad z_y=-\\frac{G_y}{G_z}\\quad(G_z\\ne0)', note: '证明题的标准第一步：命名 $G$ 并求三个偏导' },
            { name: '全微分法（备用解法）', tex: 'd\\varphi=\\varphi_1(dx-a\\,dz)+\\varphi_2(dy-b\\,dz)=0\\ \\Rightarrow\\ \\text{解出 }dz\\text{ 即读出 }z_x,z_y', note: '一阶全微分形式不变性：不背公式也能求隐函数偏导' },
            { name: '线性组合恒等式的终点', tex: 'az_x+bz_y=\\frac{a\\varphi_1+b\\varphi_2}{a\\varphi_1+b\\varphi_2}=1', note: '证明的终点通常是同分子同分母约分或同类项合并' },
          ],
          terms: [
            { term: '抽象复合函数', def: '外层函数只给记号（如 $F(s,t)$）不给表达式；求导时用 $F_1,F_2$ 表示对各中间变量的偏导。' },
            { term: '隐函数存在定理', def: '方程 $G(x,y,z)=0$ 在 $G_z\\ne0$ 的点附近确定函数 $z=f(x,y)$，且偏导可用公式求出。' },
            { term: '位置偏导记号', def: '$F_1$、$F_2$（或 $\\varphi_1$、$\\varphi_2$）表示对第 1、2 个位置的偏导，无需写出中间变量名。' },
            { term: '一阶全微分形式不变性', def: '无论变量是自变量还是中间变量，$dz$ 公式形式不变；是求隐函数偏导的另一条路。' },
          ],
          examples: [
            {
              question: '蓝图（证明 1）：设 $u=F(2xy,\\,3yz)$（$F$ 有连续偏导数），求证：$x\\dfrac{\\partial u}{\\partial x}+z\\dfrac{\\partial u}{\\partial z}=y\\dfrac{\\partial u}{\\partial y}$',
              steps: [
                { t: '设中间变量：令 $s=2xy$、$t=3yz$，则 $u=F(s,t)$；记 $F_1=\\dfrac{\\partial F}{\\partial s}$、$F_2=\\dfrac{\\partial F}{\\partial t}$', d: '依据：抽象复合函数必须先设中间变量并用位置记号，链式法则才有落点', ref: 'calb2-le3' },
                { t: '求 $\\dfrac{\\partial u}{\\partial x}$：$\\dfrac{\\partial u}{\\partial x}=F_1\\cdot\\dfrac{\\partial s}{\\partial x}+F_2\\cdot\\dfrac{\\partial t}{\\partial x}=F_1\\cdot2y+F_2\\cdot0=2yF_1$', d: '依据：链式法则；$t=3yz$ 不含 $x$，故 $t_x=0$——每条链算到头，零链不产生项' },
                { t: '求 $\\dfrac{\\partial u}{\\partial y}$：$\\dfrac{\\partial u}{\\partial y}=F_1\\cdot2x+F_2\\cdot3z$', d: '依据：$s=2xy$ 与 $t=3yz$ 都含 $y$，两条链都有贡献' },
                { t: '求 $\\dfrac{\\partial u}{\\partial z}$：$\\dfrac{\\partial u}{\\partial z}=F_1\\cdot0+F_2\\cdot3y=3yF_2$', d: '依据：$s=2xy$ 不含 $z$，只有 $t$ 链非零' },
                { t: '代入待证式左边：$x\\dfrac{\\partial u}{\\partial x}+z\\dfrac{\\partial u}{\\partial z}=x\\cdot2yF_1+z\\cdot3yF_2=y(2xF_1+3zF_2)=y\\dfrac{\\partial u}{\\partial y}=$ 右边，证毕', d: '依据：提出公因式 $y$ 后恰与右边 $u_y=2xF_1+3zF_2$ 一致——抽象函数证明的终点是合并出与另一侧相同的组合' },
              ],
              answer: '**左边 $=y(2xF_1+3zF_2)=$ 右边，恒等式成立**（关键观察：$s$ 链只含 $x,y$、$t$ 链只含 $y,z$，三条偏导各缺一项才凑得成）',
            },
            {
              question: '蓝图（证明 2）：设 $\\varphi(u,v)$ 有连续偏导数，由方程 $\\varphi(x-az,\\,y-bz)=0$ 确定隐函数 $z=f(x,y)$，证明：$a\\dfrac{\\partial z}{\\partial x}+b\\dfrac{\\partial z}{\\partial y}=1$',
              steps: [
                { t: '命名三元函数：$G(x,y,z)=\\varphi(x-az,\\,y-bz)$，记 $\\varphi_1=\\dfrac{\\partial\\varphi}{\\partial u}$、$\\varphi_2=\\dfrac{\\partial\\varphi}{\\partial v}$', d: '依据：隐函数求导公式要求先把方程写成 $G(x,y,z)=0$，三个变量地位平等', ref: 'calb2-le3' },
                { t: '求三个偏导：$G_x=\\varphi_1\\cdot1+\\varphi_2\\cdot0=\\varphi_1$；$G_y=\\varphi_2$；$G_z=\\varphi_1\\cdot(-a)+\\varphi_2\\cdot(-b)=-(a\\varphi_1+b\\varphi_2)$', d: '依据：内层线性函数求导 $(x-az)_x=1$、$(x-az)_z=-a$；注意 $G_z$ 的负号要提到括号外' },
                { t: '套隐函数公式（设 $a\\varphi_1+b\\varphi_2\\ne0$）：$\\dfrac{\\partial z}{\\partial x}=-\\dfrac{G_x}{G_z}=\\dfrac{\\varphi_1}{a\\varphi_1+b\\varphi_2}$，$\\dfrac{\\partial z}{\\partial y}=-\\dfrac{G_y}{G_z}=\\dfrac{\\varphi_2}{a\\varphi_1+b\\varphi_2}$', d: '依据：$z_x=-\\frac{G_x}{G_z}$、$z_y=-\\frac{G_y}{G_z}$，负负得正' },
                { t: '代入待证式：$a\\dfrac{\\partial z}{\\partial x}+b\\dfrac{\\partial z}{\\partial y}=\\dfrac{a\\varphi_1}{a\\varphi_1+b\\varphi_2}+\\dfrac{b\\varphi_2}{a\\varphi_1+b\\varphi_2}=\\dfrac{a\\varphi_1+b\\varphi_2}{a\\varphi_1+b\\varphi_2}=1$，证毕', d: '依据：同分母相加约分；$a\\varphi_1+b\\varphi_2\\ne0$ 正是隐函数存在的前提条件，证明中必须交代' },
              ],
              answer: '**$az_x+bz_y=\\dfrac{a\\varphi_1+b\\varphi_2}{a\\varphi_1+b\\varphi_2}=1$，证毕**（备用解法：全微分 $\\varphi_1(dx-adz)+\\varphi_2(dy-bdz)=0$ 解出 $dz$，同样读出 $z_x,z_y$）',
            },
          ],
          quiz: [
            { q: '设 $u=F(x+y,\\,xz)$，则 $\\dfrac{\\partial u}{\\partial x}=$', options: ['$F_1+zF_2$', '$F_1+F_2$', '$yF_1+zF_2$', '$F_1+xF_2$'], answer: 0, explain: '链式法则：$F_1\\cdot(x+y)_x+F_2\\cdot(xz)_x=F_1+zF_2$。' },
            { q: '由 $x+y+z=e^z$ 确定 $z=f(x,y)$，则 $\\dfrac{\\partial z}{\\partial x}=$', options: ['$\\dfrac{1}{e^z-1}$', '$-\\dfrac{1}{e^z-1}$', '$e^z-1$', '$\\dfrac{1}{1-e^z}$'], answer: 0, explain: '$G=x+y+z-e^z$，$G_x=1$、$G_z=1-e^z$，$z_x=-\\frac{1}{1-e^z}=\\frac{1}{e^z-1}$。' },
            { q: '由 $\\varphi\\left(\\dfrac xz,\\dfrac yz\\right)=0$ 确定 $z=f(x,y)$，则 $xz_x+yz_y=$', options: ['$z$', '1', '$x+y$', '0'], answer: 0, explain: '同蓝图例 2 的套路：$z_x=\\frac{z\\varphi_1}{x\\varphi_1+y\\varphi_2}$、$z_y=\\frac{z\\varphi_2}{x\\varphi_1+y\\varphi_2}$，加权求和约分得 $z$。' },
            { q: '证明题里的 $\\varphi_1$、$\\varphi_2$ 表示', options: ['$\\varphi$ 对第 1、2 个（位置）中间变量的偏导数', '$\\varphi$ 的一阶导数与二阶导数', '$\\varphi$ 对 $x$、$y$ 的偏导数', '任意两个常数'], answer: 0, explain: '抽象函数记号按"位置"编号：$\\varphi_1=\\frac{\\partial\\varphi}{\\partial u}$、$\\varphi_2=\\frac{\\partial\\varphi}{\\partial v}$。' },
          ],
        },
      ],
    },
  ],
}
