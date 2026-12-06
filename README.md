# 经纬学堂 · Jingwei Econ Academy

经济管理学习站：宏观经济学、基础会计、中央银行学、财政学四门课程，配公式卡、名词表、计算例题与随堂测验。

## 项目简介

经纬学堂是一个纯前端的课程学习网站：把经济管理类课程拆成知识点，每个知识点配划重点、KaTeX 公式卡、名词表、计算例题与 ECharts 交互模型图，学完做随堂测验。课程内容全部数据化，新增章节不改代码。

## 功能特性

| 能力 | 说明 |
| --- | --- |
| 四门课程 | 宏观经济学 / 基础会计 / 中央银行学 / 财政学 |
| 公式卡 | KaTeX 渲染的公式与推导 |
| 名词表 | 专业术语随文释义 |
| 计算例题 | 带步骤的演算 |
| 交互模型图 | ECharts 动态演示经济模型 |
| 随堂测验 | 学完即测，即时反馈 |
| 数据校验 | `npm run validate` 校验课程数据完整性 |

## 技术架构

```
浏览器（Vue 3 SPA）
  ├── 课程树（章 / 节 / 知识点导航）
  ├── 知识点视图（划重点 + 公式卡 + 名词表 + 例题）
  ├── ECharts 交互模型图
  └── 随堂测验（即时判分）
        ↑
  src/content/ 结构化课程数据（章节 / 公式 / 测验题库）
```

内容构建：`scripts/` 下的脚本把 `.sources/` 原始素材转成 `src/content/` 的结构化数据，`npm run validate` 校验数据完整性后再构建。

## 项目结构

```
├── index.html            # 入口
├── vite.config.js        # Vite 配置
├── package.json          # 依赖（vue / vue-router / katex / echarts / marked）
├── .sources/             # 课程原始素材
├── scripts/
│   ├── validate-data.mjs # 课程数据校验
│   └── ...               # 内容构建脚本
├── public/               # 静态资源
└── src/
    ├── main.js           # 应用入口
    ├── App.vue           # 根组件
    ├── assets/           # 样式与图标
    ├── components/       # 课程卡片 / 公式卡 / 测验等组件
    ├── views/            # 课程列表 / 知识点 / 测验页
    └── content/          # 结构化课程内容数据
```

## 环境要求

- **Node.js** ≥ 18
- 现代浏览器（KaTeX 与 ECharts 需要 SVG / Canvas 支持）

## 安装与启动

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 产物 dist/，纯前端静态部署
npm run preview
npm run validate # 校验课程数据
```

## 使用指南

1. 打开首页选择课程（宏观经济学 / 基础会计 / 中央银行学 / 财政学）
2. 按章 / 节浏览知识点：每节含划重点、公式卡、名词表、例题
3. 遇抽象模型看 ECharts 交互图，动态演示比文字直观
4. 学完一章做随堂测验，即时判分
5. 内容维护：编辑 `.sources/` 素材后跑构建脚本，再 `npm run validate` 确认数据完整

## 常见问题

**Q：公式显示成 LaTeX 源码？**
A：KaTeX 未加载成功，检查 `npm install` 是否完整；构建后访问 `npm run preview` 验证。

**Q：ECharts 图不显示？**
A：浏览器需支持 Canvas；检查控制台是否有 echarts 相关报错。

**Q：新增章节后页面没变化？**
A：改完 `.sources/` 要重新跑内容构建脚本生成 `src/content/` 数据，再重新构建前端。

**Q：测验判分不对？**
A：题库在课程数据里，检查答案配置；`npm run validate` 可校验题库结构。

**Q：部署到子路径？**
A：修改 `vite.config.js` 的 `base` 为你的子路径，重新 `npm run build`。

## 设计思路

- **内容数据化**：课程写成结构化数据而非散落页面，新增章节不改代码
- **交互优先**：抽象的经济模型用 ECharts 动起来，比文字描述直观
- **学练一体**：知识点与测验同页，学完即测，形成闭环

## 技术栈

Vue 3 · Vite 6 · vue-router 4 · KaTeX · ECharts · marked

## 许可证

MIT
