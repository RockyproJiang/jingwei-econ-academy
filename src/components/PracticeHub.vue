<script setup>
/**
 * 刷题助手（章节习题 / 期末全科刷题）—— 通用组件
 * ============================================================
 * 数据契约：只依赖 lesson.practice = { choice, terms, analysis, calculation, essay }，
 * 各题型字段（渲染器按此约定读取，别的学科按同一结构填数据即可直接复用）：
 *   choice      : { q, options[], answer(单选=下标；多选=下标数组), explain?, note?, key? }
 *   terms       : { term, def, explain?, note?, key? }
 *   analysis    : { q, answer, explain?, note?, key?, terms?: [{term,def}] }
 *   calculation : { q, steps[], answer, explain?, note?, key?, terms?: [{term,def}] }
 *   essay       : { q, answer, explain?, note?, key?, terms?: [{term,def}] }
 *
 * 交互约定（期末复习最看重这套节奏）：
 *   三种模式共用 —— 刷题 / 背答案 / 乱序刷题，逐题卡片 + 上一题 / 下一题 + 进度条。
 *   选择题 —— 逐题作答；**单选点击选项即判定并出解析**，多选保留「提交答案」；
 *              背答案模式整卷铺开，默认不显示解析。
 *   名词 / 分析 / 计算 / 论述 —— 每道题一张卡片，点「显示参考答案」展开答案区
 *              （含思考过程 / 默写答案开关与「我掌握了」标记）；背答案模式答案常开，
 *              最后一题给掌握汇总，可只重背未掌握的题。
 *
 * Props:
 *   sets       必填  题集数组 [{ unitKey, unitTitle, lessonId, practice }]
 *   num        可选  小节编号
 *   showFilter 可选  是否显示「刷题范围」筛选行，默认 true（单科整卷型学科可关掉）
 *   cat        可选  初始题型页签（默认「选择题」）
 *   mode       可选  初始模式（practice / recite / shuffle，默认 practice）
 *
 * 只依赖 lesson.practice，不碰 lesson.quiz / lesson.qa，避免同题两处重复。
 */
import { ref, computed, watch } from 'vue'
import { progress } from '../utils/progress.js'
import { renderRich } from '../utils/markdown.js'
import SectionHead from './SectionHead.vue'

const props = defineProps({
  sets: { type: Array, required: true },
  num: { type: String, default: '00' },
  showFilter: { type: Boolean, default: true },
  /* 可选初始状态（深链 / 冒烟用）：默认仍是「选择题 · 刷题」 */
  cat: { type: String, default: '' },
  mode: { type: String, default: '' },
})

const CATS = [
  { key: 'choice', label: '选择题', icon: '✅' },
  { key: 'terms', label: '名词解释', icon: '📖' },
  { key: 'analysis', label: '分析题', icon: '✍' },
  { key: 'calculation', label: '计算题', icon: '∑' },
  { key: 'essay', label: '论述题', icon: '🗣' },
]

/* ---------------- 题池：按当前页签与章节筛选摊平 ---------------- */
function poolOf(cat) {
  const src = filterKey.value === 'all'
    ? props.sets
    : props.sets.filter((s) => s.unitKey === filterKey.value)
  const out = []
  for (const s of src) {
    for (const it of s.practice[cat] || []) {
      out.push({ ...it, unitTitle: s.unitTitle, lessonId: s.lessonId })
    }
  }
  return out
}
function countOf(cat) {
  return props.sets.reduce((n, s) => n + (s.practice[cat]?.length || 0), 0)
}
const cats = computed(() =>
  CATS.map((c) => ({ ...c, count: countOf(c.key) })).filter((c) => c.count > 0),
)
const activeCat = ref(props.cat || 'choice')
watch(cats, (cs) => {
  if (!cs.some((c) => c.key === activeCat.value)) activeCat.value = cs[0]?.key || ''
}, { immediate: true })

/* 章节筛选：只有多章时才有意义（「全部刷题」= all） */
const filterKey = ref('all')
const multiSet = computed(() => props.sets.length > 1)
const filterChips = computed(() => [
  { key: 'all', label: '全部', count: props.sets.reduce((n, s) => n + totalOf(s.practice), 0) },
  ...props.sets.map((s) => ({ key: s.unitKey, label: shortTitle(s.unitTitle), count: totalOf(s.practice) })),
])
function totalOf(p) {
  return CATS.reduce((n, c) => n + (p[c.key]?.length || 0), 0)
}
function shortTitle(t) {
  return String(t || '').replace(/^第.+章\s*[·:：]?\s*/, '第').slice(0, 12)
}

/* ---------------- 选择题：背答案 / 刷题 / 乱序 ---------------- */
const cmode = ref(props.mode || 'practice')
const CMODES = [
  { key: 'practice', label: '刷题', hint: '逐题作答，单选点选即出结果' },
  { key: 'recite', label: '背答案', hint: '整卷铺开只看题和答案，解析按需展开' },
  { key: 'shuffle', label: '乱序刷题', hint: '打乱顺序再逐题作答' },
]
const choicePool = computed(() => poolOf('choice'))
const choiceOrder = ref([])
const choicePos = ref(0)
const choiceState = ref([]) // 与题池下标对齐：{ picked:number[], submitted, ok }

/* 单选 answer 是下标；多选 answer 是下标数组 */
function ansSet(q) {
  return Array.isArray(q.answer) ? [...q.answer].sort((a, b) => a - b) : [q.answer]
}
function isMulti(q) {
  return Array.isArray(q?.answer)
}
function sameAns(a, b) {
  const x = [...a].sort((p, q) => p - q)
  const y = [...b].sort((p, q) => p - q)
  return x.length === y.length && x.every((v, i) => v === y[i])
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function resetChoice() {
  const n = choicePool.value.length
  /* shuffle 返回新数组（不改入参），必须接住返回值，否则「乱序刷题」等于没洗 */
  let arr = [...Array(n).keys()]
  if (cmode.value === 'shuffle') arr = shuffle(arr)
  choiceOrder.value = arr
  choicePos.value = 0
  choiceState.value = Array.from({ length: n }, () => ({ picked: [], submitted: false, ok: false }))
}
watch([choicePool, cmode], resetChoice, { immediate: true })

const curChoice = computed(() =>
  choiceOrder.value.length ? choicePool.value[choiceOrder.value[choicePos.value]] : null,
)
const curPoolIdx = computed(() => choiceOrder.value[choicePos.value])
const curState = computed(() => choiceState.value[curPoolIdx.value] || { picked: [], submitted: false, ok: false })

const choiceScore = computed(() => choiceState.value.filter((s) => s.submitted && s.ok).length)
const choiceDoneCnt = computed(() => choiceState.value.filter((s) => s.submitted).length)
const choiceFinished = computed(() =>
  choiceOrder.value.length > 0 && choicePos.value === choiceOrder.value.length - 1 && curState.value.submitted,
)
const choiceRightCnt = computed(() => choiceState.value.filter((s) => s.ok).length)
const hasWrong = computed(() => choiceState.value.some((s) => s.submitted && !s.ok))

function qKey(item) {
  return `${item.lessonId}:${item.q}`
}
function pickChoice(j) {
  const i = curPoolIdx.value
  if (choiceState.value[i].submitted) return
  const st = choiceState.value[i]
  const q = curChoice.value
  if (isMulti(q)) {
    const picked = st.picked.includes(j)
      ? st.picked.filter((x) => x !== j)
      : [...st.picked, j].sort((a, b) => a - b)
    choiceState.value[i] = { ...st, picked }
    return
  }
  /* 单选：点击选项即提交并直接出结果 */
  choiceState.value[i] = { ...st, picked: [j] }
  submitChoice()
}
function submitChoice() {
  const i = curPoolIdx.value
  const st = choiceState.value[i]
  const q = curChoice.value
  if (!st.picked.length || st.submitted) return
  const ok = sameAns(st.picked, ansSet(q))
  choiceState.value[i] = { ...st, submitted: true, ok }
  if (ok) progress.removeWrong(qKey(q))
  else progress.addWrong(qKey(q))
}
function stepChoice(d) {
  const next = choicePos.value + d
  if (next < 0 || next >= choiceOrder.value.length) return
  choicePos.value = next
}
function redoWrong() {
  const bad = choiceOrder.value.filter((pi) => choiceState.value[pi] && !choiceState.value[pi].ok)
  bad.forEach((pi) => { choiceState.value[pi] = { picked: [], submitted: false, ok: false } })
  choiceOrder.value = [...bad]
  choicePos.value = 0
}
function restartChoice() {
  resetChoice()
}

/* 背答案模式工具条：解析默认收起，按题展开 */
const reciteKeyOnly = ref(false)
const reciteOpenMap = ref({})
const recitePool = computed(() =>
  reciteKeyOnly.value ? choicePool.value.filter((q) => q.key) : choicePool.value,
)
function toggleRecite(i) {
  const k = `r:${filterKey.value}:${i}`
  reciteOpenMap.value = { ...reciteOpenMap.value, [k]: !reciteOpenMap.value[k] }
}

/* ---------------- 名词 / 分析 / 计算 / 论述：与选择题同构的逐题三模式 ----------------
 * 刷题：逐题看题干，点开参考答案对照；背答案：答案常开快速过一遍；乱序背题：打乱顺序。
 * 每道题一张卡片，可展开查看答案，常驻上一题 / 下一题与进度。 */
const writtenPool = computed(() => poolOf(activeCat.value))
const writtenOrder = ref([]) // 显示顺序（乱序模式时打乱）
const writtenPos = ref(0)     // 当前做到第几题
const wOpen = ref(false)      // 当前卡片答案是否展开
const ideaMap = ref({})       // 「思考过程」开关（讲解 / 推导步骤）
const writeMap = ref({})      // 「默写答案」开关（先动笔再对照）
const draftMap = ref({})      // 默写内容
const knowMap = ref({})       // 「我掌握了」标记
const wk = (i) => `${activeCat.value}:${filterKey.value}:${i}`

/* 名词解释的「参考答案」是 def，其余题型是 answer */
function answerText(item) {
  return activeCat.value === 'terms' ? item.def : item.answer
}

/* 换题时按模式决定答案默认显隐：背答案常开，其余收起 */
function syncWOpen() { wOpen.value = cmode.value === 'recite' }

function resetWritten() {
  const n = writtenPool.value.length
  let arr = [...Array(n).keys()]
  if (cmode.value === 'shuffle') arr = shuffle(arr)
  writtenOrder.value = arr
  writtenPos.value = 0
  syncWOpen()
  /* 换组 / 换题型 / 换模式时清空当次草稿类状态（掌握标记保留） */
  ideaMap.value = {}; writeMap.value = {}; draftMap.value = {}
}
watch([writtenPool, cmode], resetWritten, { immediate: true })

const curWIdx = computed(() => (writtenOrder.value.length ? writtenOrder.value[writtenPos.value] : -1))
const curW = computed(() => (curWIdx.value >= 0 ? writtenPool.value[curWIdx.value] : null))
const knowCount = computed(() => writtenPool.value.filter((_, i) => knowMap.value[wk(i)]).length)
const unknownIdx = computed(() => writtenPool.value.map((_, i) => i).filter((i) => !knowMap.value[wk(i)]))
/* 最后一题且答案已展开 → 本轮结束，给汇总 */
const wFinished = computed(() =>
  writtenOrder.value.length > 0 && writtenPos.value === writtenOrder.value.length - 1 && wOpen.value,
)

function stepW(d) {
  const next = writtenPos.value + d
  if (next < 0 || next >= writtenOrder.value.length) return
  writtenPos.value = next
  syncWOpen()
}
function toggleWAnswer() { wOpen.value = !wOpen.value }
/* 只重做还没掌握的题 */
function redoUnknown() {
  if (!unknownIdx.value.length) return
  writtenOrder.value = [...unknownIdx.value]
  writtenPos.value = 0
  syncWOpen()
}
function restartWritten() { resetWritten() }

function toggleIdea(i) { const k = wk(i); ideaMap.value = { ...ideaMap.value, [k]: !ideaMap.value[k] } }
function toggleWrite(i) { const k = wk(i); writeMap.value = { ...writeMap.value, [k]: !writeMap.value[k] } }
function toggleKnow(i) { knowMap.value = { ...knowMap.value, [wk(i)]: !knowMap.value[wk(i)] } }
function setDraft(i, v) { draftMap.value = { ...draftMap.value, [wk(i)]: v } }

/* 答案里的换行渲染成段落，阅读更松 */
function paras(s) {
  return renderRich(String(s || '').replace(/\n{3,}/g, '\n\n').replace(/\n/g, '\n\n'))
}
</script>

<template>
  <div class="ph">
    <SectionHead :num="num" icon="✦" title="刷题助手"
      :sub="(multiSet && showFilter) ? '先选刷题范围，再点上方题型；写答题型点开即看参考答案，可另开「思考过程 / 默写答案」' : '点上方题型开刷；写答题型点开即看参考答案，可另开「思考过程 / 默写答案」'"
      tone="accent" />

    <!-- 刷题范围（多章且允许筛选时） -->
    <div v-if="multiSet && showFilter" class="ph-filters">
      <span class="ph-filters-label">刷题范围</span>
      <button v-for="c in filterChips" :key="c.key" type="button" class="ph-chip"
        :class="{ on: filterKey === c.key }" @click="filterKey = c.key">
        {{ c.label }}<span class="mono ph-chip-n">{{ c.count }}</span>
      </button>
    </div>

    <!-- 题型页签 -->
    <div class="ph-tabs" role="tablist">
      <button v-for="c in cats" :key="c.key" type="button" class="ph-tab" role="tab"
        :aria-selected="activeCat === c.key" :class="{ on: activeCat === c.key }" @click="activeCat = c.key">
        <span class="ph-tab-ico">{{ c.icon }}</span>
        <span>{{ c.label }}</span>
        <span class="ph-tab-n mono">{{ c.count }}</span>
      </button>
    </div>

    <!-- ============ 选择题 ============ -->
    <div v-if="activeCat === 'choice'" class="ph-choice">
      <div class="ph-modes">
        <button v-for="m in CMODES" :key="m.key" type="button" class="ph-mode"
          :class="{ on: cmode === m.key }" @click="cmode = m.key">
          <b>{{ m.label }}</b><small>{{ m.hint }}</small>
        </button>
        <button v-if="multiSet && showFilter" type="button" class="ph-mode ph-mode-all"
          :class="{ on: filterKey === 'all' }" @click="filterKey = 'all'">
          <b>全部刷题</b><small>把上方所有章节的选择题合到一起</small>
        </button>
      </div>

      <!-- 背答案：整卷铺开，只给题目与答案高亮；解析默认收起、按题展开 -->
      <div v-if="cmode === 'recite'" class="ph-recite">
        <div class="ph-bar-row">
          <span class="mono">共 {{ recitePool.length }} 题</span>
          <button type="button" class="ph-mini" :class="{ on: reciteKeyOnly }" @click="reciteKeyOnly = !reciteKeyOnly">
            ★ 只看重点
          </button>
        </div>
        <div v-if="!recitePool.length" class="ph-empty">没有标 ★ 重点的选择题。</div>
        <div v-for="(q, i) in recitePool" :key="i" class="ph-rcard">
          <div class="ph-rq">
            <span class="mono ph-no">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="ph-qtext" v-html="renderRich(q.q)"></span>
            <span v-if="q.key" class="ph-tag key">★ 重点</span>
          </div>
          <div class="ph-ropts">
            <div v-for="(opt, j) in q.options" :key="j" class="ph-ropt" :class="{ right: ansSet(q).includes(j) }">
              <span class="mono ph-letter">{{ 'ABCD'[j] }}</span>
              <span class="ph-opt-body" v-html="renderRich(opt)"></span>
              <span v-if="ansSet(q).includes(j)" class="ph-ans-tag">正确答案</span>
            </div>
          </div>
          <button v-if="q.explain || q.note" type="button" class="ph-linkbtn"
            @click="toggleRecite(i)">
            {{ reciteOpenMap['r:' + filterKey + ':' + i] ? '收起解析 ↑' : '展开解析 ↓' }}
          </button>
          <template v-if="reciteOpenMap['r:' + filterKey + ':' + i]">
            <div v-if="q.explain" class="ph-panel">
              <div class="ph-panel-head"><span class="ph-chip gold">解析</span></div>
              <div class="ph-panel-body" v-html="renderRich(q.explain)"></div>
            </div>
            <div v-if="q.note" class="ph-note"><b>速记</b><span>{{ q.note }}</span></div>
          </template>
        </div>
      </div>

      <!-- 刷题 / 乱序刷题：逐题作答，提交后才出解析 -->
      <div v-else class="ph-practice">
        <div v-if="!choicePool.length" class="ph-empty">这一组暂时没有选择题。</div>
        <template v-else>
          <div class="ph-progress">
            <div class="ph-progress-top">
              <span class="mono">第 {{ choicePos + 1 }} / {{ choiceOrder.length }} 题</span>
              <span class="ph-progress-meta">
                已答 <b class="mono">{{ choiceDoneCnt }}</b> · 答对 <b class="mono ok">{{ choiceScore }}</b>
                <template v-if="hasWrong"> · 待重练 <b class="mono bad">{{ choiceDoneCnt - choiceScore }}</b></template>
              </span>
            </div>
            <div class="ph-bar"><i :style="{ width: (choiceOrder.length ? ((choicePos + 1) / choiceOrder.length) * 100 : 0) + '%' }"></i></div>
          </div>

          <div v-if="curChoice" class="ph-card" :class="{ done: curState.submitted, wrong: curState.submitted && !curState.ok }">
            <div class="ph-qrow">
              <span class="mono ph-no">{{ String(choicePos + 1).padStart(2, '0') }}</span>
              <div class="ph-qmain">
                <div class="ph-qtext" v-html="renderRich(curChoice.q)"></div>
                <div class="ph-tags">
                  <span v-if="isMulti(curChoice)" class="ph-tag blue">多选</span>
                  <span v-if="curChoice.key" class="ph-tag key">★ 重点</span>
                  <span class="ph-tag src">{{ curChoice.unitTitle }}</span>
                </div>
              </div>
            </div>

            <div class="ph-opts">
              <button v-for="(opt, j) in curChoice.options" :key="j" type="button" class="ph-opt"
                :class="{
                  picked: curState.picked.includes(j),
                  right: curState.submitted && ansSet(curChoice).includes(j),
                  wrong: curState.submitted && curState.picked.includes(j) && !ansSet(curChoice).includes(j),
                }" :disabled="curState.submitted" @click="pickChoice(j)">
                <span class="mono ph-letter">{{ 'ABCD'[j] }}</span>
                <span class="ph-opt-body" v-html="renderRich(opt)"></span>
                <span v-if="curState.submitted && ansSet(curChoice).includes(j)" class="ph-mark ok">✓</span>
                <span v-else-if="curState.submitted && curState.picked.includes(j)" class="ph-mark bad">✗</span>
              </button>
            </div>

            <div class="ph-foot">
              <button v-if="!curState.submitted && isMulti(curChoice)" type="button" class="ph-btn"
                :disabled="!curState.picked.length" @click="submitChoice">提交答案</button>
              <span v-if="!curState.submitted" class="ph-tip">
                {{ isMulti(curChoice) ? '多选题：选齐全部正确项再提交；不提交也可以直接跳题' : '点击选项即判定并出解析；也可以直接跳题' }}
              </span>
              <span v-else class="ph-verdict" :class="curState.ok ? 'ok' : 'bad'">
                {{ curState.ok ? '✓ 答对了' : `✗ 答错了 · 正确答案 ${ansSet(curChoice).map((j) => 'ABCD'[j]).join('、')}` }}
              </span>
              <!-- 上一题 / 下一题始终在界面上，没作答也能跳 -->
              <div class="ph-nav">
                <button type="button" class="ph-ghost" :disabled="choicePos === 0" @click="stepChoice(-1)">← 上一题</button>
                <button type="button" class="ph-btn ph-btn-next" :disabled="choiceFinished" @click="stepChoice(1)">下一题 →</button>
              </div>
            </div>

            <div v-if="curState.submitted" class="ph-panel">
              <div class="ph-panel-head">
                <span class="ph-chip gold">解析</span>
                <span v-if="curChoice.key" class="ph-tag key">★ 重点</span>
              </div>
              <div class="ph-panel-body" v-html="renderRich(curChoice.explain)"></div>
              <div v-if="curChoice.note" class="ph-note"><b>速记</b><span>{{ curChoice.note }}</span></div>
            </div>
          </div>

          <div v-if="choiceFinished" class="ph-summary">
            <div class="ph-summary-title">本组刷完：答对 {{ choiceRightCnt }} / {{ choiceOrder.length }}</div>
            <div class="ph-summary-sub">
              答错的题已自动记入首页「错题本」；可以只重练错题，也可以从头再来。
            </div>
            <div class="ph-summary-btns">
              <button v-if="hasWrong" type="button" class="ph-btn" @click="redoWrong">只重练错题</button>
              <button type="button" class="ph-ghost" @click="restartChoice">重新刷这组</button>
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- ============ 名词解释 / 分析 / 计算 / 论述 ============ -->
    <div v-else class="ph-written">
      <div class="ph-modes">
        <button v-for="m in CMODES" :key="m.key" type="button" class="ph-mode"
          :class="{ on: cmode === m.key }" @click="cmode = m.key">
          <b>{{ m.label }}</b><small>{{ m.hint }}</small>
        </button>
        <button v-if="multiSet && showFilter" type="button" class="ph-mode ph-mode-all"
          :class="{ on: filterKey === 'all' }" @click="filterKey = 'all'">
          <b>全部刷题</b><small>把上方所有章节的写答题合到一起</small>
        </button>
      </div>

      <div v-if="!writtenPool.length" class="ph-empty">这一组暂时没有该题型的题目。</div>
      <template v-else>
        <div class="ph-progress">
          <div class="ph-progress-top">
            <span class="mono">第 {{ writtenPos + 1 }} / {{ writtenOrder.length }} 题</span>
            <span class="ph-progress-meta">
              <template v-if="knowCount">已掌握 <b class="mono ok">{{ knowCount }}</b></template>
              <template v-else>还没标记「我掌握了」</template>
            </span>
          </div>
          <div class="ph-bar"><i :style="{ width: (writtenOrder.length ? ((writtenPos + 1) / writtenOrder.length) * 100 : 0) + '%' }"></i></div>
        </div>

        <div v-if="curW" class="ph-card wcard" :class="{ open: wOpen }">
          <div class="ph-qrow">
            <span class="mono ph-no">{{ String(writtenPos + 1).padStart(2, '0') }}</span>
            <div class="ph-qmain">
              <!-- 名词解释的「题」就是术语本身，不再重复 -->
              <div v-if="activeCat !== 'terms'" class="ph-qtext" v-html="renderRich(curW.q)"></div>
              <div v-else class="ph-qtext ph-termq">{{ curW.term }}</div>
              <div class="ph-tags">
                <span v-if="curW.key" class="ph-tag key">★ 重点</span>
                <span class="ph-tag src">{{ curW.unitTitle }}</span>
                <span v-if="knowMap[wk(curWIdx)]" class="ph-tag know">✓ 掌握</span>
              </div>
            </div>
          </div>

          <!-- 参考答案区：可展开（背答案模式默认展开） -->
          <div v-if="wOpen" class="ph-wbody">
            <!-- 两个可选开关 + 掌握标记，同一行 -->
            <div class="ph-tools">
              <button type="button" class="ph-tool" :class="{ on: ideaMap[wk(curWIdx)] }" @click="toggleIdea(curWIdx)">
                💭 思考过程
              </button>
              <button type="button" class="ph-tool" :class="{ on: writeMap[wk(curWIdx)] }" @click="toggleWrite(curWIdx)">
                ✍️ 默写答案
              </button>
              <button type="button" class="ph-knowbtn" :class="{ on: knowMap[wk(curWIdx)] }" @click="toggleKnow(curWIdx)">
                {{ knowMap[wk(curWIdx)] ? '✓ 已掌握' : '我掌握了' }}
              </button>
              <span class="ph-tip">想看推导或先动笔，点左侧开关</span>
            </div>

            <!-- 思考过程（可选）：讲解 / 计算步骤 -->
            <div v-if="ideaMap[wk(curWIdx)]" class="ph-panel idea">
              <div class="ph-panel-head"><span class="ph-chip accent">思考过程</span></div>
              <template v-if="activeCat === 'calculation' && (curW.steps || []).length">
                <ol class="ph-steplist">
                  <li v-for="(s, si) in curW.steps" :key="si" v-html="renderRich(s)"></li>
                </ol>
              </template>
              <div v-if="curW.explain" class="ph-panel-body" v-html="renderRich(curW.explain)"></div>
              <div v-else class="ph-panel-body ph-tip">本题没有单独的思路讲解。</div>
            </div>

            <!-- 默写答案（可选）：先写再对照下面的参考答案 -->
            <div v-if="writeMap[wk(curWIdx)]" class="ph-writebox">
              <textarea class="ph-input" rows="4"
                :placeholder="activeCat === 'terms' ? '默写这个名词的定义…' : (activeCat === 'calculation' ? '在下面写出你的计算过程…' : '在下面写出你的答案…')"
                :value="draftMap[wk(curWIdx)] || ''" @input="setDraft(curWIdx, $event.target.value)"></textarea>
              <div class="ph-write-hint">写完后往下对照「参考答案」，或在「思考过程」里看推导。</div>
            </div>

            <!-- 参考答案（含速记与本题涉及的名词） -->
            <div class="ph-panel answer">
              <div class="ph-panel-head">
                <span class="ph-chip primary">参考答案</span>
                <span v-if="curW.key" class="ph-tag key">★ 重点</span>
              </div>
              <div class="ph-ans-text" v-html="paras(answerText(curW))"></div>
              <div v-if="curW.note" class="ph-note"><b>速记</b><span>{{ curW.note }}</span></div>
              <div v-if="curW.terms && curW.terms.length" class="ph-terms">
                <div class="ph-terms-title">本题涉及的名词（单独解释）</div>
                <div v-for="(t, ti) in curW.terms" :key="ti" class="ph-term">
                  <div class="ph-term-name">{{ t.term }}</div>
                  <div class="ph-term-def" v-html="renderRich(t.def)"></div>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="ph-foldhint">参考答案已收起 · 先自己回忆，再点下方「显示参考答案」对照</div>

          <div class="ph-foot">
            <button type="button" class="ph-btn" @click="toggleWAnswer">
              {{ wOpen ? '收起参考答案' : '显示参考答案' }}
            </button>
            <span class="ph-tip">{{ cmode === 'recite' ? '背答案：答案常开，快速过题' : '先回忆再点开对照；会了就点「我掌握了」' }}</span>
            <!-- 上一题 / 下一题始终在界面上，没看答案也能跳 -->
            <div class="ph-nav">
              <button type="button" class="ph-ghost" :disabled="writtenPos === 0" @click="stepW(-1)">← 上一题</button>
              <button v-if="writtenPos < writtenOrder.length - 1" type="button" class="ph-btn ph-btn-next" @click="stepW(1)">下一题 →</button>
              <button v-else type="button" class="ph-btn ph-btn-next" :disabled="wOpen" @click="wOpen = true">完成 ✓</button>
            </div>
          </div>
        </div>

        <div v-if="wFinished" class="ph-summary">
          <div class="ph-summary-title">本组过完：已掌握 {{ knowCount }} / {{ writtenPool.length }}</div>
          <div class="ph-summary-sub">没掌握的题可以只挑它们再背一遍，也可以从头重新过。</div>
          <div class="ph-summary-btns">
            <button v-if="unknownIdx.length" type="button" class="ph-btn" @click="redoUnknown">只背未掌握（{{ unknownIdx.length }}）</button>
            <button type="button" class="ph-ghost" @click="restartWritten">重新过这组</button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ph { margin: 0; }
.ph :deep(.sh) { margin-bottom: 14px; }

/* ---------- 刷题范围 ---------- */
.ph-filters { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; margin-bottom: 14px; }
.ph-filters-label { font-size: 11.5px; color: var(--ink-3); letter-spacing: .06em; }
.ph-chip {
  border: 1px solid var(--line-2); background: var(--card); color: var(--ink-2);
  border-radius: 99px; padding: 5px 13px; font-size: 12px;
  display: inline-flex; align-items: center; gap: 6px; transition: all .15s ease;
}
.ph-chip:hover { border-color: var(--primary-2); color: var(--primary); }
.ph-chip.on { background: var(--primary); border-color: var(--primary); color: #fff; }
.ph-chip-n { font-size: 10px; opacity: .8; }

/* ---------- 题型页签（分段控件，期末复习的主导航） ---------- */
.ph-tabs {
  display: flex; gap: 6px; padding: 5px; margin-bottom: 16px;
  background: var(--bg-2); border: 1px solid var(--line); border-radius: 15px;
  overflow-x: auto; scrollbar-width: thin;
}
.ph-tab {
  flex: 1 0 auto; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  border: 1px solid transparent; background: transparent; color: var(--ink-2);
  border-radius: 11px; padding: 11px 18px; font-size: 14.5px; font-weight: 700; white-space: nowrap;
  transition: all .16s ease;
}
.ph-tab:hover { color: var(--primary); background: var(--primary-tint); }
.ph-tab.on {
  background: var(--primary); border-color: var(--primary); color: #fff;
  box-shadow: 0 5px 14px rgba(62,92,118,.3);
}
.ph-tab-ico { font-size: 15px; }
.ph-tab-n { font-size: 10.5px; font-weight: 800; color: var(--primary-2); background: var(--card); border: 1px solid var(--line); border-radius: 99px; padding: 0 7px; }
.ph-tab.on .ph-tab-n { background: rgba(255,255,255,.22); border-color: rgba(255,255,255,.45); color: #fff; }

/* ---------- 模式选择 ---------- */
.ph-modes { display: flex; gap: 7px; flex-wrap: wrap; margin-bottom: 14px; }
.ph-mode {
  flex: 1 1 140px; border: 1px solid var(--line-2); background: var(--card); border-radius: 11px;
  padding: 9px 14px; text-align: left; display: flex; flex-direction: column; gap: 2px;
  transition: all .15s ease;
}
.ph-mode b { font-size: 13.5px; color: var(--ink); }
.ph-mode small { font-size: 11px; color: var(--ink-3); line-height: 1.5; }
.ph-mode:hover { border-color: var(--primary-2); transform: translateY(-1px); }
.ph-mode.on { background: var(--primary); border-color: var(--primary); box-shadow: 0 6px 16px rgba(62,92,118,.28); }
.ph-mode.on b, .ph-mode.on small { color: #fff; }
.ph-mode-all.on { background: var(--accent); border-color: var(--accent); }

/* ---------- 工具条 ---------- */
.ph-bar-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; font-size: 12px; color: var(--ink-3); }
.ph-mini {
  background: var(--card); border: 1px solid var(--line-2); border-radius: 8px;
  padding: 5px 12px; font-size: 12px; color: var(--ink-2); transition: all .15s ease;
}
.ph-mini:hover { border-color: var(--primary); color: var(--primary); }
.ph-mini.on { background: var(--accent-tint); border-color: var(--accent); color: var(--accent); font-weight: 600; }

/* ---------- 选择题卡片 ---------- */
.ph-progress { margin-bottom: 13px; }
.ph-progress-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; font-size: 12px; color: var(--ink-3); margin-bottom: 6px; flex-wrap: wrap; }
.ph-progress-meta b { font-weight: 700; }
.ph-progress-meta b.ok { color: var(--green); }
.ph-progress-meta b.bad { color: var(--accent); }
.ph-bar { height: 7px; border-radius: 5px; background: var(--bg-2); overflow: hidden; }
.ph-bar i { display: block; height: 100%; border-radius: 5px; background: linear-gradient(90deg, var(--primary), var(--accent)); transition: width .3s ease; }

.ph-card {
  border: 1px solid var(--line); border-left: 4px solid var(--accent);
  border-radius: 14px; background: var(--card);
  padding: 16px 18px 15px; box-shadow: var(--shadow);
}
.ph-card.done { border-left-color: var(--green); }
.ph-card.wrong { border-left-color: var(--accent); }
.ph-qrow { display: flex; gap: 10px; align-items: flex-start; }
.ph-qmain { flex: 1; min-width: 0; }
.ph-qtext { font-size: 14.5px; color: var(--ink); line-height: 1.85; font-weight: 600; }
.ph-qtext :deep(p) { margin: 0; }
.ph-no { flex: none; font-size: 11px; font-weight: 800; color: var(--accent); margin-top: 4px; letter-spacing: .04em; }
.ph-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 7px; }
.ph-tag { flex: none; font-size: 10px; font-weight: 700; border-radius: 5px; padding: 1px 7px; }
.ph-tag.key { color: var(--accent); background: var(--accent-tint); border: 1px solid rgba(196,105,63,.4); }
.ph-tag.src { color: var(--ink-3); background: var(--bg); border: 1px solid var(--line); }
.ph-tag.know { color: var(--green); background: var(--green-tint); border: 1px solid var(--green); }
.ph-tag.blue { color: var(--primary); background: var(--primary-tint); border: 1px solid rgba(96,165,250,.45); }

.ph-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 13px; }
.ph-opt {
  display: flex; gap: 9px; align-items: flex-start; text-align: left;
  border: 1.5px solid var(--line); border-radius: 11px; background: var(--card);
  padding: 10px 13px; font-size: 13.2px; color: var(--ink-2); line-height: 1.7; transition: all .15s ease;
}
.ph-opt:hover:not(:disabled) { border-color: var(--primary-2); background: var(--primary-tint); transform: translateY(-1px); }
.ph-opt.picked { border-color: var(--primary); background: var(--primary-tint); color: var(--ink); font-weight: 600; }
.ph-opt.right { border-color: var(--green); background: var(--green-tint); color: var(--ink); }
.ph-opt.wrong { border-color: var(--accent); background: var(--accent-tint); }
.ph-opt:disabled { cursor: default; }
.ph-letter {
  flex: none; width: 21px; height: 21px; border-radius: 50%;
  display: grid; place-items: center;
  font-size: 11px; font-weight: 800; color: var(--primary);
  background: var(--primary-tint); border: 1px solid rgba(62,92,118,.25);
}
.ph-opt.right .ph-letter { color: #fff; background: var(--green); border-color: var(--green); }
.ph-opt.wrong .ph-letter { color: #fff; background: var(--accent); border-color: var(--accent); }
.ph-opt-body { flex: 1; min-width: 0; }
.ph-mark { flex: none; font-size: 13px; font-weight: 800; }
.ph-mark.ok { color: var(--green); }
.ph-mark.bad { color: var(--accent); }

.ph-foot { margin-top: 14px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.ph-tip { font-size: 11.5px; color: var(--ink-3); line-height: 1.6; }
/* 上一题 / 下一题常驻右侧，未作答也可点击 */
.ph-nav { display: flex; gap: 8px; margin-left: auto; flex: none; }
.ph-btn-next { padding: 8px 16px; }

/* ---------- 按钮 ---------- */
.ph-btn {
  border: 0; border-radius: 9px; background: var(--primary); color: #fff;
  padding: 8px 20px; font-size: 13px; font-weight: 600; transition: all .15s ease;
  box-shadow: 0 3px 10px rgba(62,92,118,.22);
}
.ph-btn:hover:not(:disabled) { background: var(--primary-2); transform: translateY(-1px); }
.ph-btn:disabled { opacity: .4; box-shadow: none; }
.ph-ghost { background: none; border: 1px solid var(--line-2); border-radius: 9px; padding: 7px 15px; font-size: 12.5px; color: var(--ink-2); transition: all .15s ease; }
.ph-ghost:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }
.ph-ghost:disabled { opacity: .4; }
.ph-verdict { font-size: 13.5px; font-weight: 700; }
.ph-verdict.ok { color: var(--green); }
.ph-verdict.bad { color: var(--accent); }

/* ---------- 解析面板 ---------- */
.ph-panel {
  margin-top: 13px; border-radius: 11px; padding: 12px 15px;
  background: var(--bg); border: 1px solid var(--line);
  border-left: 4px solid var(--gold);
}
.ph-panel.answer { border-left-color: var(--primary); background: linear-gradient(135deg, var(--primary-tint), rgba(233,239,244,.25)); }
.ph-panel.idea { border-left-color: var(--accent); background: linear-gradient(135deg, var(--accent-tint), rgba(247,233,225,.3)); }
.ph-panel-head { display: flex; align-items: center; gap: 7px; margin-bottom: 8px; }
.ph-chip { flex: none; font-size: 10.5px; font-weight: 800; letter-spacing: .05em; border-radius: 5px; padding: 2px 8px; color: #fff; }
.ph-chip.gold { background: var(--gold); }
.ph-chip.accent { background: var(--accent); }
.ph-chip.blue { background: var(--primary-2); }
.ph-chip.primary { background: var(--primary); }
.ph-panel-body { font-size: 13px; color: var(--ink-2); line-height: 1.9; }
.ph-panel-body :deep(p) { margin: 0; }
.ph-panel-body :deep(strong) { color: var(--primary); }
.ph-note { margin-top: 9px; font-size: 12px; color: var(--ink-3); line-height: 1.75; display: flex; gap: 8px; align-items: flex-start; }
.ph-note b { flex: none; font-size: 10.5px; font-weight: 800; color: var(--gold); border: 1px solid var(--gold); border-radius: 4px; padding: 0 5px; margin-top: 2px; }
.ph-note span { flex: 1; min-width: 0; }

/* ---------- 背答案 ---------- */
.ph-rcard { border: 1px solid var(--line); border-radius: 13px; background: var(--card); padding: 14px 16px; margin-bottom: 12px; }
.ph-rq { display: flex; gap: 9px; align-items: flex-start; }
.ph-rq .ph-qtext { font-weight: 600; }
.ph-ropts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
.ph-ropt { display: flex; gap: 9px; align-items: flex-start; font-size: 13px; color: var(--ink-2); line-height: 1.7; border: 1.5px dashed var(--line-2); border-radius: 10px; padding: 8px 12px; }
.ph-ropt.right { border-style: solid; border-color: var(--green); background: var(--green-tint); color: var(--ink); font-weight: 600; }
.ph-ans-tag { flex: none; font-size: 10px; font-weight: 800; color: var(--green); margin-left: auto; }
.ph-linkbtn {
  margin-top: 10px; background: none; border: 0; padding: 0;
  font-size: 12px; font-weight: 700; color: var(--primary);
}
.ph-linkbtn:hover { text-decoration: underline; }

/* ---------- 完成汇总 ---------- */
.ph-summary { margin-top: 16px; border: 1px dashed var(--primary-2); background: var(--primary-tint); border-radius: 13px; padding: 15px 17px; }
.ph-summary-title { font-family: var(--serif); font-size: 16.5px; font-weight: 700; color: var(--primary); }
.ph-summary-sub { font-size: 12.3px; color: var(--ink-2); margin-top: 4px; line-height: 1.75; }
.ph-summary-btns { display: flex; gap: 9px; margin-top: 12px; flex-wrap: wrap; }

.ph-empty { color: var(--ink-3); font-size: 13px; padding: 22px; text-align: center; border: 1px dashed var(--line-2); border-radius: 12px; }

/* ---------- 写答类（逐题卡片，与选择题同构） ---------- */
.wcard.open { border-left-color: var(--primary); }
.ph-termq { font-size: 16.5px; }
.ph-foldhint {
  margin-top: 12px; font-size: 12px; color: var(--ink-3);
  border: 1px dashed var(--line-2); border-radius: 9px; padding: 8px 12px;
}
.ph-wbody { padding: 0 16px 16px 40px; }
/* 题干（可能含表格）可横向滚动，避免撑破卡片 */
.ph-wbody, .ph-qmain { overflow-x: auto; }

/* 题干 / 解析 / 答案里的表格：细边框、表头浅底、数字等宽；窄屏缩字号与内距 */
.ph-qtext table, .ph-panel-body table, .ph-ans-text table {
  width: 100%; border-collapse: collapse; margin: 8px 0 12px;
  font-size: 12.5px; font-variant-numeric: tabular-nums;
}
.ph-qtext th, .ph-qtext td,
.ph-panel-body th, .ph-panel-body td,
.ph-ans-text th, .ph-ans-text td {
  border: 1px solid var(--line-2); padding: 6px 9px; text-align: left; line-height: 1.7;
}
.ph-qtext th, .ph-panel-body th, .ph-ans-text th { background: var(--bg-2); font-weight: 700; white-space: nowrap; }
@media (max-width: 700px) {
  .ph-qtext table, .ph-panel-body table, .ph-ans-text table { font-size: 11.5px; }
  .ph-qtext th, .ph-qtext td,
  .ph-panel-body th, .ph-panel-body td,
  .ph-ans-text th, .ph-ans-text td { padding: 4px 6px; }
}
.ph-input { width: 100%; border: 1.5px solid var(--line-2); border-radius: 10px; background: #fff; padding: 10px 13px; font-family: inherit; font-size: 13.2px; color: var(--ink); line-height: 1.8; resize: vertical; transition: border-color .15s ease, box-shadow .15s ease; }
.ph-input:focus { border-color: var(--primary); outline: none; box-shadow: var(--ring); }

/* 思考过程 / 默写答案 / 我掌握了：同一行 */
.ph-tools { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 2px 0 11px; }
.ph-tool {
  border: 1px solid var(--line-2); background: var(--card); color: var(--ink-2);
  border-radius: 9px; padding: 7px 14px; font-size: 12.5px; font-weight: 600;
  transition: all .15s ease;
}
.ph-tool:hover { border-color: var(--accent); color: var(--accent); }
.ph-tool.on { background: var(--accent-tint); border-color: var(--accent); color: var(--accent); }

/* 默写框 */
.ph-writebox { margin: 0 0 12px; }
.ph-write-hint { margin-top: 6px; font-size: 11px; color: var(--ink-3); line-height: 1.6; }

.ph-knowbtn {
  margin-left: auto;
  border: 1px dashed var(--line-2); background: none; color: var(--ink-3);
  border-radius: 99px; padding: 5px 14px; font-size: 12px; transition: all .15s ease;
}
.ph-knowbtn:hover { border-color: var(--green); color: var(--green); }
.ph-knowbtn.on { border: 1px solid var(--green); background: var(--green-tint); color: var(--green); font-weight: 700; }

/* 计算步骤：圆形序号 */
.ph-steps { margin: 4px 0 12px; padding: 12px 15px; border-radius: 11px; background: var(--bg); border: 1px solid var(--line); }
.ph-steplist { list-style: none; margin: 0; padding: 0; counter-reset: st; }
.ph-steplist li { counter-increment: st; position: relative; padding-left: 32px; margin: 8px 0; font-size: 13.2px; color: var(--ink-2); line-height: 1.9; }
.ph-steplist li::before {
  content: counter(st); position: absolute; left: 0; top: 3px;
  width: 20px; height: 20px; border-radius: 50%;
  display: grid; place-items: center;
  font-size: 10.5px; font-weight: 800; color: #fff; background: var(--primary-2);
}
.ph-steplist :deep(p) { margin: 0; }
.ph-steplist :deep(strong) { color: var(--primary); }

/* 参考答案排版：长文（简答/论述）层级清晰 */
.ph-ans-text { font-size: 13.4px; color: var(--ink); line-height: 1.95; }
.ph-ans-text :deep(p) { margin: 0 0 9px; text-indent: 0; }
.ph-ans-text :deep(p:last-child) { margin-bottom: 0; }
.ph-ans-text :deep(strong) { color: var(--primary); }
.ph-ans-text :deep(ol), .ph-ans-text :deep(ul) { margin: 4px 0 10px; padding-left: 22px; }
.ph-ans-text :deep(li) { margin: 4px 0; }
.ph-ans-text :deep(blockquote) { margin: 8px 0; padding: 7px 13px; border-left: 3px solid var(--accent); background: var(--accent-tint); border-radius: 0 8px 8px 0; color: var(--ink-2); }

/* 本题涉及的名词 */
.ph-terms { margin-top: 13px; border: 1px dashed rgba(62,92,118,.35); background: var(--primary-tint); border-radius: 11px; padding: 12px 14px; }
.ph-terms-title { font-size: 11px; font-weight: 800; letter-spacing: .06em; color: var(--primary-2); margin-bottom: 9px; }
.ph-term { display: flex; gap: 10px; align-items: flex-start; padding: 7px 0; border-top: 1px dashed rgba(62,92,118,.2); }
.ph-term:first-of-type { border-top: 0; padding-top: 0; }
.ph-term-name { flex: none; font-size: 12.5px; font-weight: 700; color: var(--primary); background: var(--card); border: 1px solid rgba(62,92,118,.25); border-radius: 6px; padding: 2px 9px; max-width: 38%; }
.ph-term-def { flex: 1; min-width: 0; font-size: 12.8px; color: var(--ink-2); line-height: 1.85; }
.ph-term-def :deep(p) { margin: 0; }
.ph-term-def :deep(strong) { color: var(--primary); }

/* ---------- 手机端 ---------- */
@media (max-width: 700px) {
  .ph-ropts, .ph-opts { grid-template-columns: 1fr; }
  .ph-wbody { padding-left: 16px; }
  .ph-modes { flex-direction: column; }
  .ph-mode { flex: none; }
  .ph-tabs { flex-wrap: nowrap; }
  .ph-doc-name { max-width: 52vw; }
  .ph-foot { align-items: flex-start; }
  .ph-nav { margin-left: 0; width: 100%; }
  .ph-nav .ph-ghost, .ph-nav .ph-btn { flex: 1; }
  .ph-card, .ph-rcard, .ph-summary, .ph-steps { padding-left: 14px; padding-right: 14px; }
}
</style>
