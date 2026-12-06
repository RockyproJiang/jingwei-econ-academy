<script setup>
/** 公式手册：全学科公式汇总，按章节分组，KaTeX 渲染，支持搜索 */
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { getSubject } from '../data/index.js'
import { renderTex, renderRich } from '../utils/markdown.js'

const route = useRoute()
const subject = computed(() => getSubject(route.params.id))
const kw = ref('')

const groups = computed(() => {
  const out = []
  for (const c of subject.value.chapters) {
    const rows = []
    for (const l of c.lessons) {
      for (const f of l.formulas || []) {
        if (kw.value && !(f.name.includes(kw.value) || (f.note || '').includes(kw.value) || f.tex.includes(kw.value) || l.title.includes(kw.value))) continue
        rows.push({ ...f, lesson: l.title, lessonId: l.id })
      }
    }
    if (rows.length) out.push({ chapter: c.title, rows })
  }
  return out
})

const total = computed(() => groups.value.reduce((s, g) => s + g.rows.length, 0))
</script>

<template>
  <div class="wrap fpage">
    <header class="fhead">
      <RouterLink :to="`/subject/${subject.id}`" class="back">← 返回 {{ subject.name }}</RouterLink>
      <h1 class="ftitle">📐 {{ subject.name }} · 公式手册</h1>
      <p class="fsub">全 {{ total }} 条公式 · KaTeX 渲染 · 点击条目可跳回原知识点</p>
      <input v-model="kw" class="fsearch" placeholder="搜索公式 / 章节 / 关键词…" />
    </header>

    <section v-for="g in groups" :key="g.chapter" class="fgroup card">
      <h2 class="fg-title">{{ g.chapter }}</h2>
      <div v-for="(f, i) in g.rows" :key="i" class="frow">
        <div class="f-meta">
          <RouterLink :to="{ path: `/subject/${subject.id}`, query: { l: f.lessonId } }" class="f-lesson">{{ f.lesson }} ↗</RouterLink>
          <div class="f-name">{{ f.name }}</div>
          <div v-if="f.note" class="f-note" v-html="renderRich(f.note)"></div>
        </div>
        <div class="f-tex" v-html="renderTex(f.tex, true)"></div>
      </div>
    </section>
    <div v-if="!groups.length" class="card fempty">内容生成中…</div>
  </div>
</template>

<style scoped>
/* 左右内边距由 .wrap 提供，这里只加纵向间距 */
.fpage { padding-top: 26px; padding-bottom: 40px; }
.back { font-size: 13px; color: var(--primary-2); text-decoration: none; }
.ftitle { font-family: var(--serif); font-size: 26px; margin-top: 10px; }
.fsub { color: var(--ink-3); font-size: 12.5px; margin: 6px 0 16px; }
.fsearch {
  width: 320px; max-width: 100%; border: 1px solid var(--line-2); border-radius: 8px;
  padding: 8px 14px; font-size: 13.5px; background: var(--card);
}
.fsearch:focus { outline: none; border-color: var(--primary); }

.fgroup { padding: 18px 22px; margin-bottom: 16px; }
.fg-title { font-family: var(--serif); font-size: 16px; color: var(--primary); margin-bottom: 8px; }
.frow {
  display: grid; grid-template-columns: 1fr 1fr; gap: 18px; align-items: center;
  padding: 12px 0; border-bottom: 1px dashed var(--line);
}
.frow:last-child { border-bottom: 0; }
.f-lesson { font-size: 11.5px; color: var(--primary-2); text-decoration: none; }
.f-name { font-size: 13.5px; font-weight: 700; color: var(--ink); margin-top: 3px; }
.f-note { font-size: 12px; color: var(--ink-3); margin-top: 4px; line-height: 1.7; }
.f-tex { overflow-x: auto; font-size: 15px; }
.fempty { padding: 50px; text-align: center; color: var(--ink-3); }

@media (max-width: 760px) { .frow { grid-template-columns: 1fr; } }
</style>
