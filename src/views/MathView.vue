<script setup>
/** 数学聚合页：高数B1 / 高数B2 / 线代 三门入口。
 *  每门展示三段式结构（讲解→习题→大作业冲刺）、章节直达与冲刺入口。 */
import { MATH_SUBJECTS, subjectStats, allLessons } from '../data/index.js'
import { progress } from '../utils/progress.js'

const stats = MATH_SUBJECTS.map((s, i) => ({
  s,
  st: subjectStats(s),
  pg: progress.stats(s),
  chapters: s.chapters.map((c) => ({ title: c.title, type: c.type || 'normal', first: c.lessons[0]?.id })),
  sprint: s.chapters.filter((c) => c.type === 'review')[0]?.lessons[0]?.id,
  no: String(i + 1).padStart(2, '0'),
}))

const typeBadge = { lecture: '讲解', drills: '习题', review: '冲刺' }
function gotoFirst(id) {
  return { path: `/subject/${id}`, query: {} }
}
</script>

<template>
  <div class="wrap mathpage">
    <header class="mp-hero">
      <div class="eyebrow mono">MATH SPRINT · 数学冲刺</div>
      <h1 class="mp-title">三门数学，<em>三段式</em>冲刺。</h1>
      <p class="mp-desc">
        每门学科按 <b>讲解</b>（方法+例题，会用看懂）→ <b>习题</b>（章节评测，选择题集中讲练）→
        <b>大作业/复习冲刺</b>（期末考点浓缩）三段推进；右上角随时可跳「复习冲刺」。
      </p>
    </header>

    <div class="mp-list">
      <RouterLink v-for="x in stats" :key="x.s.id" :to="gotoFirst(x.s.id).path" class="mp-card card"
        :style="{ '--sc': x.s.color }">
        <div class="mp-top">
          <span class="mp-mono" aria-hidden="true">{{ x.s.icon }}</span>
          <div class="mp-names">
            <h2>{{ x.s.name }}</h2>
            <p class="mp-tagline">{{ x.s.tagline }}</p>
            <p class="mp-book">{{ x.s.book }}</p>
          </div>
          <span class="mp-no mono" aria-hidden="true">{{ x.no }}</span>
        </div>

        <div class="mp-badges">
          <span class="badge"><b class="mono">{{ x.st.chapters }}</b> 板块</span>
          <span class="badge"><b class="mono">{{ x.st.lessons }}</b> 课</span>
          <span class="badge"><b class="mono">{{ x.st.examples }}</b> 例题</span>
          <span class="badge"><b class="mono">{{ x.st.formulas }}</b> 公式</span>
          <span class="badge"><b class="mono">{{ x.st.quiz }}</b> 测验</span>
        </div>

        <div class="mp-chapters">
          <span v-for="(c, i) in x.chapters" :key="i" class="mp-ch"
            :class="'t-' + c.type" :title="c.title">
            <i v-if="typeBadge[c.type]" class="mp-ch-badge">{{ typeBadge[c.type] }}</i>{{ c.title }}
          </span>
        </div>

        <div class="mp-foot">
          <div class="mp-progress">
            <div class="bar"><i :style="{ width: x.pg.pct + '%' }"></i></div>
            <span class="mono">已读 {{ x.pg.read }}/{{ x.pg.total }} · {{ x.pg.pct }}%</span>
          </div>
          <div class="mp-links">
            <RouterLink v-if="x.sprint" :to="`/subject/${x.s.id}?l=${x.sprint}`" class="mc-sprint"
              @click.stop>🎯 复习冲刺</RouterLink>
            <span class="mp-go">进入学科 <em aria-hidden="true">→</em></span>
          </div>
        </div>
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.mono { font-family: var(--mono); }
.mathpage { padding-bottom: 40px; }

/* 左右内边距由 .wrap 提供，这里只加纵向间距 */
.mp-hero { padding-top: 46px; padding-bottom: 30px; }
.eyebrow { font-size: 11px; letter-spacing: .2em; color: var(--accent); }
.mp-title {
  font-family: var(--serif); font-size: clamp(28px, 4vw, 42px);
  color: var(--ink); line-height: 1.3; margin-top: 12px; letter-spacing: -.02em;
}
.mp-title em { font-style: normal; color: var(--primary); position: relative; white-space: nowrap; }
.mp-title em::after {
  content: ''; position: absolute; left: 0; right: 0; bottom: 2px; height: 7px;
  background: var(--accent-tint); z-index: -1; border-radius: 3px;
}
.mp-desc { margin-top: 14px; max-width: 62ch; color: var(--ink-2); font-size: 14.5px; line-height: 2; }
.mp-desc b { color: var(--accent); font-weight: 600; }

.mp-list { display: flex; flex-direction: column; gap: 16px; }
.mp-card {
  --sc: var(--primary);
  display: flex; flex-direction: column; gap: 12px;
  padding: 22px 26px 18px; text-decoration: none; color: inherit;
  border-left: 4px solid var(--sc);
  transition: transform .18s ease, box-shadow .18s ease;
}
.mp-card:hover { transform: translateX(4px); box-shadow: 0 10px 26px rgba(46,44,38,.13); }
.mp-top { display: flex; align-items: center; gap: 14px; }
.mp-mono {
  width: 52px; height: 52px; flex: none; display: grid; place-items: center;
  font-size: 25px; color: var(--sc);
  background: color-mix(in srgb, var(--sc) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--sc) 35%, transparent); border-radius: 12px;
}
.mp-names { flex: 1; min-width: 0; }
.mp-names h2 { font-family: var(--serif); font-size: 23px; color: var(--ink); }
.mp-tagline { font-size: 13px; color: var(--sc); font-weight: 600; margin-top: 2px; }
.mp-book { font-size: 11.5px; color: var(--ink-3); margin-top: 3px; }
.mp-no { font-size: 26px; font-weight: 700; color: var(--sc); opacity: .22; }

.mp-badges { display: flex; flex-wrap: wrap; gap: 7px; }
.badge { font-size: 11px; color: var(--ink-2); background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: 3px 9px; }
.badge b { color: var(--sc); font-size: 12.5px; margin-right: 2px; }

.mp-chapters { display: flex; flex-wrap: wrap; gap: 7px; }
.mp-ch {
  display: inline-flex; align-items: center; gap: 6px;
  font-size: 12px; color: var(--ink-2);
  background: var(--bg); border: 1px solid var(--line);
  border-radius: 8px; padding: 4px 11px; max-width: 100%;
}
.mp-ch-badge {
  font-style: normal; flex: none; font-size: 10px; font-weight: 700;
  border-radius: 4px; padding: 1px 6px; color: #fff;
  background: var(--primary-2);
}
.mp-ch.t-review { border-color: rgba(196,105,63,.4); background: var(--accent-tint); color: var(--accent); font-weight: 600; }
.mp-ch.t-review .mp-ch-badge { background: var(--accent); }
.mp-ch.t-drills .mp-ch-badge { background: var(--gold); }

.mp-foot {
  display: flex; align-items: center; justify-content: space-between; gap: 14px;
  margin-top: 2px; padding-top: 12px; border-top: 1px dashed var(--line);
}
.mp-progress { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.mp-progress .bar { height: 6px; background: var(--bg-2); border-radius: 5px; overflow: hidden; }
.mp-progress .bar i { display: block; height: 100%; background: var(--sc); border-radius: 5px; transition: width .4s ease; }
.mp-progress span { font-size: 10.5px; color: var(--ink-3); }
.mp-links { display: flex; align-items: center; gap: 12px; }
.mc-sprint {
  flex: none; font-size: 12px; font-weight: 700; color: var(--accent);
  border: 1px solid var(--accent); border-radius: 20px; padding: 3px 12px;
  background: var(--accent-tint); text-decoration: none; white-space: nowrap;
}
.mc-sprint:hover { color: #fff; background: var(--accent); }
.mp-go { font-size: 13px; font-weight: 700; color: var(--sc); white-space: nowrap; }
.mp-go em { font-style: normal; display: inline-block; transition: transform .16s ease; }
.mp-card:hover .mp-go em { transform: translateX(3px); }

.mp-card:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }

@media (max-width: 720px) {
  .mp-hero { padding-top: 34px; padding-bottom: 22px; }
  .mp-foot { flex-direction: column; align-items: stretch; }
  .mp-links { justify-content: space-between; }
}
</style>
