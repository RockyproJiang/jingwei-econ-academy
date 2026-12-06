<script setup>
/* 例题卡：考点内联展开与下方「例题精讲」共用同一组件，保证两处内容完全一致 */
import { renderRich } from '../utils/markdown.js'

const props = defineProps({
  ex: { type: Object, required: true },
  no: { type: Number, default: 0 },          // K 编号（1-based）；嵌套场景可省
  kp: { type: Object, default: null },        // 所属考点（用于回跳 chip）
  anchor: { type: String, default: '' },      // 底部区锚点 kxN
  label: { type: String, default: '例题' },   // 卡片类型标签（嵌套相似题写「相似」）
  getRef: { type: Function, default: null },  // refLink：步骤依据跳回来源课
})
defineEmits(['goto-kp'])

const normSteps = (steps) => (steps || []).map((s) => (typeof s === 'string' ? { t: s } : s))
const pad = (n) => String(n).padStart(2, '0')
const short = (text) => String(text || '').replace(/\{[^}]*\}/g, '').slice(0, 18)
function refTo(s) {
  if (!props.getRef || !s.ref) return null
  return props.getRef(s.ref, s.t + ' ' + (s.d || ''))
}
</script>

<template>
  <div class="ex-body" :class="{ 'ex-inline': !anchor }" :data-anchor="anchor || undefined">
    <div class="ex-head">
      <span v-if="no" class="ex-head-no mono">K{{ pad(no) }}</span>
      <span class="ex-head-kind">{{ label }}</span>
      <button v-if="kp" type="button" class="ex-kp-ref" :title="kp.text" @click="$emit('goto-kp', kp.i)">
        考点 {{ pad(kp.i + 1) }} · {{ short(kp.text) }}
      </button>
    </div>
    <div class="ex-q" v-html="renderRich(ex.question)"></div>
    <ol class="ex-steps">
      <li v-for="(s, si) in normSteps(ex.steps)" :key="si">
        <div class="ex-t" v-html="renderRich(s.t)"></div>
        <div v-if="s.d || s.ref" class="ex-why">
          <span class="why-tag mono">依据</span>
          <span class="why-text" v-html="renderRich(s.d || '')"></span>
          <RouterLink v-if="refTo(s)" :to="refTo(s)" class="ex-ref">看方法 →</RouterLink>
        </div>
      </li>
    </ol>
    <div v-if="ex.answer" class="ex-ans"><span class="ex-label">答</span><span v-html="renderRich(ex.answer)"></span></div>
  </div>
</template>

<style scoped>
/* 与 SubjectView 原始示例样式同源；内联场景去掉卡片左缘粗线 */
.ex-body {
  border: 1px solid var(--line); border-left: 3px solid var(--green);
  border-radius: 4px 12px 12px 4px; overflow: hidden; background: var(--card);
}
.ex-inline { margin-top: 10px; border-left-width: 2px; }
.ex-head {
  display: flex; align-items: baseline; gap: 6px;
  padding: 9px 20px;
  background: linear-gradient(90deg, rgba(110,139,94,.13), transparent 75%);
  border-bottom: 1px dashed var(--line-2);
}
.ex-head-no { font-size: 13px; font-weight: 700; color: var(--green); }
.ex-head-kind {
  flex: none; font-size: 9.5px; font-weight: 700; letter-spacing: .08em;
  color: #fff; background: var(--green); border-radius: 4px; padding: 1px 6px;
  transform: translateY(-1px);
}
.ex-kp-ref {
  border: 1px dashed rgba(62,92,118,.4); background: var(--primary-tint); color: var(--primary);
  font-size: 11px; line-height: 1.5; padding: 2px 10px; border-radius: 99px;
  max-width: 60%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  transition: all .15s ease; cursor: pointer; font-family: inherit;
}
.ex-kp-ref:hover { background: var(--primary); color: #fff; border-color: var(--primary); }
.ex-body > .ex-q { padding: 16px 22px 0; }
.ex-q { font-size: 14.2px; color: var(--ink); line-height: 1.9; }
.ex-body > .ex-steps { padding: 8px 22px 0; margin: 0; }
.ex-steps { margin: 4px 0 2px 0; font-size: 13.6px; color: var(--ink-2); line-height: 1.95; counter-reset: step; list-style: none; }
.ex-steps li { position: relative; padding-left: 28px; margin-bottom: 6px; }
.ex-steps li::before {
  counter-increment: step; content: counter(step);
  position: absolute; left: 2px; top: 3px;
  font-size: 11px; color: var(--ink-3); font-family: var(--mono);
}
.ex-t { display: block; }
.ex-why {
  display: flex; gap: 7px; align-items: flex-start;
  margin-top: 6px; padding: 6px 11px;
  background: rgba(176,141,62,.09);
  border-left: 2px solid var(--gold);
  border-radius: 0 8px 8px 0;
  font-size: 12.3px; color: var(--ink-2); line-height: 1.85;
}
.why-tag {
  flex: none; font-size: 10px; font-weight: 700; color: var(--gold);
  border: 1px solid var(--gold); border-radius: 4px; padding: 0 5px; margin-top: 3px;
}
.why-text { flex: 1; min-width: 0; }
.why-text :deep(strong) { color: var(--primary); }
.ex-ref {
  display: inline-flex; align-items: center; gap: 4px;
  margin: 7px 0 0 28px; font-size: 11.5px; color: var(--primary-2);
  text-decoration: none; border-bottom: 1px dashed var(--primary-2); padding-bottom: 1px;
}
.ex-ref:hover { color: var(--accent); border-bottom-color: var(--accent); }
.ex-body > .ex-ans { padding: 14px 22px 18px; margin-top: 10px; border-top: 1px dashed var(--line-2); }
.ex-ans { font-size: 13.8px; color: var(--green); font-weight: 600; line-height: 1.9; }
.ex-ans :deep(strong) { color: var(--green); }
.ex-body > .ex-ans .ex-label { margin-right: 6px; }
.ex-label { font-size: 10px; letter-spacing: .1em; font-weight: 700; color: var(--ink-3); }
.ex-q :deep(strong), .ex-steps :deep(strong) { color: var(--primary); }
@media (max-width: 640px) {
  .ex-body > .ex-q { padding: 14px 16px 0; }
  .ex-body > .ex-steps { padding: 8px 16px 0; }
  .ex-body > .ex-ans { padding: 12px 16px 14px; }
  .ex-head { padding: 8px 14px; }
  .ex-steps li { padding-left: 24px; }
}
</style>
