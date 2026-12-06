<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { SUBJECTS, MATH_SUBJECTS, ECON_SUBJECTS, subjectStats, getSubject } from '../data/index.js'
import { UNIT_OWNER, unitsOf } from '../data/chapters.js'
import { progress } from '../utils/progress.js'

const router = useRouter()

/* 首页直接铺开两栏：数学 + 经管。
   分组与数量全部来自数据注册表，新增科目自动出现在对应组，不需要改这里。 */
const groups = [
  { key: 'math', label: '数学', note: '方法与计算题', subs: MATH_SUBJECTS },
  { key: 'econ', label: '经管', note: '概念与论述题', subs: ECON_SUBJECTS },
].filter((g) => g.subs.length)

/* ---------- 全站汇总（hero 上的那排数字） ---------- */
const totals = computed(() => {
  const t = {
    subjects: SUBJECTS.length, chapters: 0, lessons: 0,
    keyPoints: 0, formulas: 0, examples: 0, quiz: 0,
  }
  for (const s of SUBJECTS) {
    const st = subjectStats(s)
    t.chapters += st.chapters
    t.lessons += st.lessons
    t.keyPoints += st.keyPoints
    t.formulas += st.formulas
    t.examples += st.examples
    t.quiz += st.quiz
  }
  return t
})

const heroStats = computed(() => [
  { k: '学科', v: totals.value.subjects },
  { k: '板块', v: totals.value.chapters },
  { k: '课', v: totals.value.lessons },
  { k: '考点', v: totals.value.keyPoints },
  { k: '公式', v: totals.value.formulas },
  { k: '例题/习题', v: totals.value.examples },
  { k: '测验题', v: totals.value.quiz },
])

/* ---------- 课程索引：错题 key -> 出处课 ---------- */
const lessonIndex = (() => {
  const out = []
  for (const s of SUBJECTS) {
    for (const c of s.chapters) {
      for (const l of c.lessons) out.push({ id: l.id, title: l.title, subjectId: s.id, subject: s, chapter: c.title })
    }
  }
  /* 长的 id 先匹配，避免 a / a2 这类前缀误命中 */
  return out.sort((a, b) => b.id.length - a.id.length)
})()

/* ---------- 继续学习：最近打开过的学科（新的在前） ---------- */
const recent = computed(() =>
  progress
    .recentSubjects()
    .map((id) => getSubject(id))
    .filter(Boolean)
    .slice(0, 3)
    .map((s) => {
      const uk = progress.getLast(s.id)
      const u = uk ? UNIT_OWNER[uk]?.unit : null
      return { s, unit: u, at: progress.lastAtText(s.id) }
    }),
)

/* ---------- 错题本 ---------- */
const wrongTick = ref(0)
/* 错题 key 的格式是 `单元key:题干`。
   注意：站内「一章」的身份是 unit.key（测验与已读进度都写这个），
   而不是 lesson.id —— 所以先按 lesson 前缀精确命中，再退回 UNIT_OWNER
   按单元查，最后才当成无法归类的条目，尽量避免首页出现「未归类」。 */
const lessonById = new Map(lessonIndex.map((l) => [l.id, l]))
function locateWrong(key) {
  const hit = lessonIndex.find((l) => key.startsWith(l.id + ':'))
  if (hit) return hit
  const cut = key.indexOf(':')
  if (cut <= 0) return null
  const head = key.slice(0, cut)
  const own = UNIT_OWNER[head]
  if (own?.unit) {
    const s = getSubject(own.subjectId)
    return { id: head, title: own.unit.title, subjectId: own.subjectId, subject: s, chapter: own.unit.title }
  }
  return lessonById.get(head) || null
}
const wrongEntries = computed(() => {
  wrongTick.value /* 依赖：清空后重算 */
  return progress.allWrong().map((key) => {
    const lesson = locateWrong(key)
    const cut = key.indexOf(':')
    const stem = cut > 0 ? key.slice(cut + 1) : key
    return { key, lesson, stem }
  })
})
const wrongCountOf = (s) => wrongEntries.value.filter((e) => e.lesson?.subjectId === s.id).length
function clearWrong() {
  if (!wrongEntries.value.length) return
  progress.clearWrong()
  wrongTick.value++
}

/* ---------- 跳转 ---------- */
const pctOf = (s) => progress.stats(s).pct
const readOf = (s) => progress.stats(s)
const go = (s) => router.push(`/subject/${s.id}`)

function continueTo(s) {
  const uk = progress.getLast(s.id)
  router.push({ path: `/subject/${s.id}`, query: uk ? { c: uk } : {} })
}

/* 冲刺入口：找到该课的复习/期末章，再定位它所在的单元 */
function sprintOf(s) {
  const ch = s.chapters.find((c) => c.type === 'review' || c.type === 'final')
  const lid = ch?.lessons?.[0]?.id
  if (!lid) return ''
  const u = unitsOf(s).find((x) => x.lessons.some((l) => l.id === lid))
  return u ? u.key : ''
}
const sprintQuery = (s) => {
  const k = sprintOf(s)
  return { path: `/subject/${s.id}`, query: k ? { c: k } : {} }
}
</script>

<template>
  <div class="wrap home">
    <!-- ---------- 首图：全站体量 + 入口 ---------- -->
    <header class="hero">
      <div class="hero-main">
        <div class="hero-eyebrow mono">FIN · 期末冲刺总览</div>
        <h1 class="hero-title">把这一学期的重点，收在一处</h1>
        <p class="hero-sub">
          每章按「<b>考点</b> → <b>公式</b> → <b>例题</b> → <b>测验</b>」四段排好：
          先背能直接得分的东西，再看例题怎么用，最后用真题自测。
        </p>
        <div class="hero-actions">
          <RouterLink class="btn btn-primary" to="/math">数学总览 ↗</RouterLink>
          <button v-if="recent.length" class="btn" @click="continueTo(recent[0].s)">
            继续上次 · {{ recent[0].s.short }}
          </button>
        </div>
      </div>
      <ul class="hero-stats">
        <li v-for="st in heroStats" :key="st.k">
          <b class="mono">{{ st.v }}</b>
          <span>{{ st.k }}</span>
        </li>
      </ul>
    </header>

    <!-- ---------- 空状态：还没开始读时给一条明确路径 ---------- -->
    <section v-if="!recent.length && !wrongEntries.length" class="block">
      <h2 class="block-title">还没开始<span class="block-note mono">按这三步走，两小时能过完一门</span></h2>
      <ol class="start-steps">
        <li>
          <b class="ss-no mono">01</b>
          <div>
            <h3>先看「工具与考点」</h3>
            <p>每章第一块就是能直接得分的东西，标着<b>必背</b>的先背下来，简答与填空基本都从这里出。</p>
          </div>
        </li>
        <li>
          <b class="ss-no mono">02</b>
          <div>
            <h3>再看例题怎么用</h3>
            <p>考点下面直接挂着例题，每一步都写了「依据」；看不懂再展开「讲解」，不需要从头读课本。</p>
          </div>
        </li>
        <li>
          <b class="ss-no mono">03</b>
          <div>
            <h3>最后用测验自测</h3>
            <p>每章末尾的随堂测验会按难度从易到难排，答错的自动进<b>错题本</b>，回首页就能看到。</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- ---------- 继续学习 ---------- -->
    <section v-if="recent.length" class="block">
      <h2 class="block-title">继续学习<span class="block-note mono">上次打开的三门</span></h2>
      <div class="recent-grid">
        <button v-for="r in recent" :key="r.s.id" class="recent-card" @click="continueTo(r.s)">
          <span class="rc-icon" :style="{ color: r.s.color }">{{ r.s.icon }}</span>
          <span class="rc-body">
            <span class="rc-name">{{ r.s.name }}</span>
            <span class="rc-unit">{{ r.unit ? r.unit.title : '还没开始读' }}</span>
          </span>
          <span class="rc-side">
            <span class="rc-at mono">{{ r.at }}</span>
            <span class="rc-go mono">继续 →</span>
          </span>
        </button>
      </div>
    </section>

    <!-- ---------- 错题本 ---------- -->
    <section v-if="wrongEntries.length" class="block">
      <h2 class="block-title">
        错题本<span class="block-note mono">{{ wrongEntries.length }} 题待复习</span>
        <button class="clear-wrong" @click="clearWrong">清空</button>
      </h2>
      <div class="wrong-box">
        <div class="wrong-tags">
          <button v-for="s in SUBJECTS.filter((x) => wrongCountOf(x))" :key="s.id"
            class="wt" @click="go(s)">
            <span class="wt-icon" :style="{ color: s.color }">{{ s.icon }}</span>
            {{ s.short }} <b class="mono">{{ wrongCountOf(s) }}</b>
          </button>
        </div>
        <ul class="wrong-list">
          <li v-for="e in wrongEntries.slice(0, 6)" :key="e.key">
            <span class="wl-sub mono">{{ e.lesson?.subject?.short || '其他' }}</span>
            <span class="wl-title">{{ e.lesson?.title || '未归类' }}</span>
            <span class="wl-q mono">{{ e.stem }}</span>
          </li>
          <li v-if="wrongEntries.length > 6" class="wl-more">
            还有 {{ wrongEntries.length - 6 }} 题，进对应学科「随堂测验」重做即可消错
          </li>
        </ul>
      </div>
    </section>

    <!-- ---------- 学科分栏 ---------- -->
    <section v-for="g in groups" :key="g.key" class="block">
      <h2 class="block-title">
        {{ g.label }}<span class="block-note">{{ g.note }}</span>
        <span class="block-count mono">{{ g.subs.length }} 门</span>
      </h2>

      <div class="cards">
        <article v-for="s in g.subs" :key="s.id" class="c-card" tabindex="0"
          @click="go(s)" @keydown.enter="go(s)">
          <div class="cc-top">
            <span class="cc-icon" :style="{ color: s.color }">{{ s.icon }}</span>
            <div class="cc-names">
              <h3 class="cc-name">{{ s.name }}</h3>
              <div class="cc-meta">
                <span class="cc-major">{{ s.major }}</span>
                <span class="cc-dot">·</span>
                <span>{{ s.grade }}</span>
              </div>
            </div>
            <span class="cc-pct mono">{{ pctOf(s) }}%</span>
          </div>

          <p class="cc-tag">{{ s.tagline }}</p>

          <div class="cc-chips">
            <span class="cc-chip">考点 <b class="mono">{{ subjectStats(s).keyPoints }}</b></span>
            <span v-if="subjectStats(s).formulas" class="cc-chip">公式 <b class="mono">{{ subjectStats(s).formulas }}</b></span>
            <span v-if="subjectStats(s).examples" class="cc-chip">例题 <b class="mono">{{ subjectStats(s).examples }}</b></span>
          </div>

          <div class="cc-bar"><i :style="{ width: pctOf(s) + '%' }"></i></div>

          <div class="cc-foot">
            <span class="cc-stat mono">{{ readOf(s).read }} / {{ readOf(s).total }} 章</span>
            <RouterLink v-if="sprintOf(s)" class="cc-sprint" :to="sprintQuery(s)" @click.stop>
              🎯 冲刺复习
            </RouterLink>
            <span v-else class="cc-go mono">打开 →</span>
          </div>
        </article>
      </div>
    </section>

    <p class="home-foot">进度与错题只存在这台电脑的浏览器里，换设备不会同步。</p>
  </div>
</template>

<style scoped>
/* 注意：.wrap 自身带 24px 左右内边距，这里只加纵向间距，
   写成 padding: 30px 0 会把左右内边距清零，窄屏内容直接贴边。 */
.home { padding-top: 30px; padding-bottom: 30px; }

/* ---------- hero ---------- */
.hero {
  display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 26px; align-items: center;
  padding: 26px 30px; border-radius: 16px;
  border: 1px solid var(--line);
  background:
    radial-gradient(1100px 260px at 8% -30%, rgba(196,105,63,.13), transparent 62%),
    linear-gradient(135deg, var(--card), var(--bg-2));
  box-shadow: 0 3px 18px rgba(46,44,38,.06);
}
.hero-eyebrow {
  font-size: 10px; letter-spacing: .18em; color: var(--accent);
  text-transform: uppercase; margin-bottom: 10px;
}
.hero-title {
  font-family: var(--serif); font-size: 30px; line-height: 1.3;
  font-weight: 700; color: var(--ink); letter-spacing: .02em; margin: 0 0 10px;
}
.hero-sub { font-size: 13.5px; line-height: 1.9; color: var(--ink-2); margin: 0; max-width: 46em; }
.hero-sub b { color: var(--accent); font-weight: 700; }
.hero-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }
.btn {
  display: inline-flex; align-items: center; gap: 6px;
  font-family: inherit; font-size: 12.5px; line-height: 1;
  padding: 9px 16px; border-radius: 9px; text-decoration: none;
  border: 1px solid var(--line-2); background: var(--card); color: var(--primary);
  transition: all .16s ease;
}
.btn:hover { border-color: var(--primary); background: var(--primary-tint); transform: translateY(-1px); }
.btn-primary {
  border-color: var(--primary); background: linear-gradient(135deg, var(--primary), var(--primary-2));
  color: #fff; box-shadow: 0 4px 12px rgba(62,92,118,.22);
}
.btn-primary:hover { background: linear-gradient(135deg, var(--primary-2), var(--primary)); color: #fff; }

.hero-stats {
  list-style: none; display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 1px; background: var(--line); border: 1px solid var(--line);
  border-radius: 12px; overflow: hidden;
}
.hero-stats li {
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  padding: 12px 4px; background: var(--card);
}
.hero-stats li:first-child { grid-column: span 2; }
.hero-stats b { font-size: 21px; line-height: 1.2; color: var(--accent); font-weight: 700; }
.hero-stats span { font-size: 10.5px; color: var(--ink-3); letter-spacing: .04em; }

/* ---------- 区块 ---------- */
.block { margin-top: 30px; }
.block-title {
  display: flex; align-items: baseline; gap: 10px;
  font-family: var(--serif); font-size: 16px; font-weight: 700; color: var(--ink);
  margin: 0 0 13px; padding-bottom: 9px; border-bottom: 1px solid var(--line);
}
.block-note { font-family: var(--sans); font-size: 11px; font-weight: 400; color: var(--ink-3); }
.block-count { margin-left: auto; font-size: 11px; color: var(--ink-3); font-weight: 400; }
.clear-wrong {
  margin-left: auto; font-family: inherit; font-size: 11px; color: var(--ink-3);
  background: none; border: 1px dashed var(--line-2); border-radius: 7px; padding: 3px 10px;
}
.clear-wrong:hover { color: var(--accent); border-color: var(--accent); }

/* ---------- 继续学习 ---------- */
.recent-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(288px, 1fr)); }
.recent-card {
  display: flex; align-items: center; gap: 12px; text-align: left;
  font-family: inherit; cursor: pointer;
  border: 1px solid var(--line); border-left: 3px solid var(--primary-2);
  border-radius: 4px 12px 12px 4px; background: var(--card);
  padding: 13px 16px; transition: all .16s ease; min-width: 0;
}
.recent-card:hover { border-color: var(--primary); border-left-color: var(--accent); transform: translateY(-2px); box-shadow: 0 6px 16px rgba(62,92,118,.1); }
.rc-icon { font-size: 20px; flex: none; line-height: 1; }
.rc-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.rc-name { font-family: var(--serif); font-size: 14.5px; font-weight: 700; color: var(--ink); }
.rc-unit { font-size: 11.5px; color: var(--ink-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rc-side { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; flex: none; }
.rc-at { font-size: 10px; color: var(--ink-3); }
.rc-go { font-size: 10.5px; color: var(--accent); }

/* ---------- 错题本 ---------- */
.wrong-box { border: 1px solid var(--line); border-radius: 12px; background: var(--card); padding: 14px 16px; }
.wrong-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 11px; }
.wt {
  display: inline-flex; align-items: center; gap: 6px;
  font-family: inherit; font-size: 11.5px; color: var(--ink-2);
  border: 1px solid var(--line-2); border-radius: 20px; padding: 3px 11px; background: var(--bg);
}
.wt:hover { border-color: var(--accent); color: var(--accent); }
.wt-icon { font-size: 12px; }
.wt b { color: var(--accent); }
.wrong-list { list-style: none; display: flex; flex-direction: column; gap: 1px; }
.wrong-list li {
  display: flex; align-items: baseline; gap: 9px;
  font-size: 12.3px; color: var(--ink-2); padding: 6px 2px;
  border-top: 1px dashed var(--line);
  min-width: 0;
}
.wrong-list li:first-child { border-top: 0; }
.wl-sub { flex: none; font-size: 10px; color: var(--primary); background: var(--primary-tint); border-radius: 4px; padding: 1px 6px; }
.wl-title { flex: none; max-width: 42%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--ink); }
.wl-q { flex: 1; min-width: 0; color: var(--ink-3); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wl-more { color: var(--ink-3); font-size: 11px; border-top: 1px dashed var(--line); padding-top: 8px; }

/* ---------- 空状态三步走 ---------- */
.start-steps {
  list-style: none; display: grid; gap: 12px;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
}
.start-steps li {
  display: flex; gap: 12px; align-items: flex-start;
  padding: 15px 17px; border-radius: 12px;
  border: 1px solid var(--line); border-left: 3px solid var(--primary-2);
  border-radius: 4px 12px 12px 4px;
  background: linear-gradient(140deg, rgba(233,239,244,.55), var(--card) 70%);
}
.ss-no {
  flex: none; width: 26px; height: 26px; border-radius: 8px;
  display: grid; place-items: center;
  background: var(--primary); color: #fff;
  font-size: 10.5px; font-weight: 700;
}
.start-steps h3 {
  font-family: var(--serif); font-size: 14px; font-weight: 700;
  color: var(--ink); margin: 2px 0 5px;
}
.start-steps p { font-size: 12.3px; line-height: 1.8; color: var(--ink-2); margin: 0; }
.start-steps p b { color: var(--accent); font-weight: 700; }

/* ---------- 学科卡 ---------- */
.cards { display: grid; gap: 13px; grid-template-columns: repeat(auto-fill, minmax(296px, 1fr)); }
.c-card {
  display: flex; flex-direction: column; gap: 9px;
  padding: 16px 18px; border-radius: 12px; cursor: pointer;
  border: 1px solid var(--line); background: var(--card);
  transition: border-color .16s ease, transform .16s ease, box-shadow .16s ease;
  min-width: 0;
}
.c-card:hover {
  border-color: var(--primary); transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(62, 92, 118, .1);
}
.c-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.cc-top { display: flex; align-items: flex-start; gap: 11px; }
.cc-icon { font-size: 21px; line-height: 1.1; flex: none; }
.cc-names { min-width: 0; flex: 1; }
.cc-name {
  font-family: var(--serif); font-size: 17px; font-weight: 700;
  color: var(--ink); margin: 0 0 4px; letter-spacing: .03em;
}
.cc-meta { font-size: 11.5px; color: var(--ink-3); display: flex; gap: 5px; }
.cc-major { color: var(--primary); }
.cc-dot { opacity: .5; }
.cc-pct { flex: none; font-size: 12px; color: var(--accent); font-weight: 700; }

.cc-tag { font-size: 12.5px; color: var(--ink-2); margin: 0; line-height: 1.7; }

.cc-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.cc-chip {
  font-size: 10.5px; color: var(--ink-3);
  background: var(--bg); border: 1px solid var(--line);
  border-radius: 5px; padding: 1px 7px;
}
.cc-chip b { color: var(--primary); font-weight: 700; }

.cc-bar { height: 3px; background: var(--bg-2); border-radius: 2px; overflow: hidden; }
.cc-bar i { display: block; height: 100%; background: linear-gradient(90deg, var(--accent), #d8835c); border-radius: 2px; }

.cc-foot { display: flex; align-items: center; gap: 9px; }
.cc-stat { font-size: 10.5px; color: var(--ink-3); white-space: nowrap; }
.cc-sprint {
  margin-left: auto; font-size: 11px; color: var(--accent); text-decoration: none;
  border: 1px solid rgba(196,105,63,.4); border-radius: 6px; padding: 2px 9px; background: var(--accent-tint);
}
.cc-sprint:hover { background: var(--accent); color: #fff; }
.cc-go { margin-left: auto; font-size: 10.5px; color: var(--ink-3); }
.c-card:hover .cc-go { color: var(--primary); }

.home-foot { margin-top: 34px; text-align: center; font-size: 11px; color: var(--ink-3); }

@media (max-width: 900px) {
  .hero { grid-template-columns: 1fr; gap: 18px; padding: 22px 20px; }
  .hero-title { font-size: 24px; }
  .hero-stats { grid-template-columns: repeat(4, 1fr); }
  .hero-stats li:first-child { grid-column: span 2; }
  .wl-title { max-width: 50%; }
}
@media (max-width: 640px) {
  .home { padding-top: 18px; padding-bottom: 24px; }
  .hero { padding: 18px 15px; border-radius: 14px; }
  .hero-title { font-size: 21px; }
  .hero-stats b { font-size: 18px; }
  .recent-grid, .cards { grid-template-columns: 1fr; }
  .wrong-list li { flex-wrap: wrap; }
  .wl-title { max-width: 100%; }
}
</style>
