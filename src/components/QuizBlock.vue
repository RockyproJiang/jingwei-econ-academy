<script setup>
/** 随堂测验：单题判分、解析展开、答错自动进错题本（localStorage）
 *  标题条与正文其它区块统一（SectionHead），由父级传入区块编号。 */
import { ref, computed, watch } from 'vue'
import { progress } from '../utils/progress.js'
import { renderRich } from '../utils/markdown.js'
import SectionHead from './SectionHead.vue'

const props = defineProps({
  lessonId: { type: String, required: true },
  quiz: { type: Array, required: true },
  num: { type: String, default: '07' },
})

/* key 用于错题本定位：lessonId + 题干前缀 */
const keyOf = (i) => props.lessonId + ':' + props.quiz[i].q.slice(0, 12)

/* 难度启发式：1 易（概念/判断/记忆）· 2 中（计算/应用）· 3 难（证明/综合），按易→难展示 */
function diffOf(q) {
  const t = (q && q.q) || ''
  if (/证明|试证|推导/.test(t)) return 3
  if (/求|计算|解|化简|判断.*并|比较大小|讨论/.test(t) || (t.includes('$') && /求|计算|=.test|lim|int|frac/.test(t))) return 2
  return 1
}
const DIFF_LABEL = { 1: '易', 2: '中', 3: '难' }
const sortedQuiz = computed(() =>
  props.quiz.map((q, i) => ({ q, i })).sort((a, b) => (diffOf(a.q) - diffOf(b.q)) || (a.i - b.i))
)

const picked = ref(props.quiz.map(() => -1))
const submitted = ref(props.quiz.map(() => false))

watch(() => props.lessonId, () => {
  picked.value = props.quiz.map(() => -1)
  submitted.value = props.quiz.map(() => false)
})

const score = computed(() => {
  let n = 0
  props.quiz.forEach((q, i) => { if (picked.value[i] === q.answer) n++ })
  return n
})

function submit(i) {
  submitted.value[i] = true
  const k = keyOf(i)
  if (picked.value[i] === props.quiz[i].answer) progress.removeWrong(k)
  else progress.addWrong(k)
}
</script>

<template>
  <div class="quiz">
    <SectionHead :num="num" icon="✅" title="随堂测验"
      sub="由易到难 · 答错自动进错题本" tone="primary" />
    <div v-for="(item, si) in sortedQuiz" :key="item.i" class="q-box">
      <div class="q-text">
        <span class="mono q-no">Q{{ si + 1 }}</span>
        <span class="q-diff" :class="'d' + diffOf(item.q)">{{ DIFF_LABEL[diffOf(item.q)] }}</span>
        <span class="q-body" v-html="renderRich(item.q.q)"></span>
      </div>
      <div class="q-opts">
        <button v-for="(opt, j) in item.q.options" :key="j" class="q-opt"
          :class="{
            picked: picked[item.i] === j,
            right: submitted[item.i] && j === item.q.answer,
            wrong: submitted[item.i] && picked[item.i] === j && j !== item.q.answer,
          }"
          :disabled="submitted[item.i]"
          @click="picked[item.i] = j">
          <span class="opt-letter mono">{{ 'ABCD'[j] }}</span><span class="opt-body" v-html="renderRich(opt)"></span>
        </button>
      </div>
      <div class="q-actions">
        <button v-if="!submitted[item.i]" class="q-btn" :disabled="picked[item.i] < 0" @click="submit(item.i)">提交答案</button>
        <template v-else>
          <span class="q-result" :class="picked[item.i] === item.q.answer ? 'ok' : 'bad'">
            {{ picked[item.i] === item.q.answer ? '✓ 答对了' : `✗ 答错了（正确答案：${'ABCD'[item.q.answer]}）` }}
          </span>
          <button v-if="picked[item.i] !== item.q.answer" class="q-retry" @click="submitted[item.i] = false; picked[item.i] = -1; progress.removeWrong(keyOf(item.i))">重做</button>
        </template>
      </div>
      <div v-if="submitted[item.i] && item.q.explain" class="q-explain"><span class="q-explain-tag">解析</span><span class="q-explain-body" v-html="renderRich(item.q.explain)"></span></div>
    </div>
    <div class="q-score mono">
      本节得分：{{ score }} / {{ quiz.length }}　·　错题自动汇入错题本（首页查看）
    </div>
  </div>
</template>

<style scoped>
.quiz { margin: 0; }
.q-box { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 13px 15px; margin-bottom: 12px; }
.q-text { font-size: 14px; color: var(--ink); line-height: 1.7; display: flex; gap: 8px; align-items: flex-start; }
.q-body { flex: 1; min-width: 0; }
.q-body :deep(p) { margin: 0; }
.q-body :deep(.katex), .opt-body :deep(.katex), .q-explain-body :deep(.katex) { font-size: 1.02em; }
.q-no { color: var(--accent); font-weight: 700; margin-right: 6px; flex: none; margin-top: 2px; }
.q-diff { flex: none; font-size: 10px; font-weight: 700; border-radius: 4px; padding: 1px 7px; margin-top: 2px; margin-right: 6px; }
.q-diff.d1 { color: var(--green); background: var(--green-tint); border: 1px solid var(--green); }
.q-diff.d2 { color: #8a6d2a; background: rgba(176,141,62,.12); border: 1px solid var(--gold); }
.q-diff.d3 { color: var(--accent); background: var(--accent-tint); border: 1px solid var(--accent); }
.q-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 10px; }
.q-opt {
  display: flex; align-items: flex-start; gap: 8px; text-align: left;
  border: 1px solid var(--line); border-radius: 8px; background: var(--card);
  padding: 8px 12px; font-size: 13px; color: var(--ink-2); line-height: 1.6;
  transition: all .15s ease;
}
.q-opt:hover:not(:disabled) { border-color: var(--primary-2); background: var(--primary-tint); }
.q-opt.picked { border-color: var(--primary); background: var(--primary-tint); }
.q-opt.right { border-color: var(--green); background: var(--green-tint); color: var(--ink); }
.q-opt.wrong { border-color: var(--accent); background: var(--accent-tint); }
.opt-letter { font-weight: 700; color: var(--primary); flex: none; margin-top: 1px; }
.opt-body { flex: 1; min-width: 0; }
.opt-body :deep(p) { margin: 0; }
.q-actions { display: flex; align-items: center; gap: 12px; margin-top: 10px; }
.q-btn { border: 0; border-radius: 7px; background: var(--primary); color: #fff; padding: 6px 16px; font-size: 12.5px; }
.q-btn:disabled { opacity: .45; }
.q-result { font-size: 13px; font-weight: 600; }
.q-result.ok { color: var(--green); }
.q-result.bad { color: var(--accent); }
.q-retry { background: none; border: 1px solid var(--line-2); border-radius: 6px; padding: 3px 10px; font-size: 12px; color: var(--ink-2); }
.q-explain { margin-top: 8px; font-size: 12.5px; color: var(--ink-2); background: var(--bg); border-left: 3px solid var(--gold); padding: 7px 12px; border-radius: 0 8px 8px 0; line-height: 1.8; display: flex; gap: 8px; align-items: flex-start; }
.q-explain-tag { flex: none; font-size: 10px; font-weight: 700; color: var(--gold); border: 1px solid var(--gold); border-radius: 4px; padding: 0 5px; margin-top: 3px; }
.q-explain-body { flex: 1; min-width: 0; }
.q-explain-body :deep(p) { margin: 0; }
.q-explain-body :deep(strong) { color: var(--primary); }
.q-score { margin-top: 4px; font-size: 12px; color: var(--ink-3); }

.quiz :deep(.sh) { margin-bottom: 14px; }
.q-box:focus-within { border-color: var(--primary-2); }

@media (max-width: 700px) { .q-opts { grid-template-columns: 1fr; } }
</style>
