<script setup>
/** 专有名词表：全学科汇总，按章节分组，支持搜索 */
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { getSubject } from '../data/index.js'
import { renderRich } from '../utils/markdown.js'

const route = useRoute()
const subject = computed(() => getSubject(route.params.id))
const kw = ref('')

const groups = computed(() => {
  const out = []
  for (const c of subject.value.chapters) {
    const rows = []
    for (const l of c.lessons) {
      for (const t of l.terms || []) {
        if (kw.value && !(t.term.includes(kw.value) || t.def.includes(kw.value))) continue
        rows.push({ ...t, lesson: l.title, lessonId: l.id })
      }
    }
    if (rows.length) out.push({ chapter: c.title, rows })
  }
  return out
})
const total = computed(() => groups.value.reduce((s, g) => s + g.rows.length, 0))
</script>

<template>
  <div class="wrap gpage">
    <header class="ghead">
      <RouterLink :to="`/subject/${subject.id}`" class="back">← 返回 {{ subject.name }}</RouterLink>
      <h1 class="gtitle">📖 {{ subject.name }} · 专有名词表</h1>
      <p class="gsub">全 {{ total }} 条名词 · 考试名词解释题的复习清单</p>
      <input v-model="kw" class="gsearch" placeholder="搜索名词或释义…" />
    </header>

    <section v-for="g in groups" :key="g.chapter" class="ggroup card">
      <h2 class="gg-title">{{ g.chapter }}</h2>
      <div v-for="(t, i) in g.rows" :key="i" class="grow">
        <div class="g-term">
          <b>{{ t.term }}</b>
          <RouterLink :to="{ path: `/subject/${subject.id}`, query: { l: t.lessonId } }" class="g-lesson">{{ t.lesson }} ↗</RouterLink>
        </div>
        <div class="g-def" v-html="renderRich(t.def)"></div>
      </div>
    </section>
    <div v-if="!groups.length" class="card gempty">内容生成中…</div>
  </div>
</template>

<style scoped>
/* 左右内边距由 .wrap 提供，这里只加纵向间距 */
.gpage { padding-top: 26px; padding-bottom: 40px; }
.back { font-size: 13px; color: var(--primary-2); text-decoration: none; }
.gtitle { font-family: var(--serif); font-size: 26px; margin-top: 10px; }
.gsub { color: var(--ink-3); font-size: 12.5px; margin: 6px 0 16px; }
.gsearch {
  width: 320px; max-width: 100%; border: 1px solid var(--line-2); border-radius: 8px;
  padding: 8px 14px; font-size: 13.5px; background: var(--card);
}
.gsearch:focus { outline: none; border-color: var(--primary); }

.ggroup { padding: 18px 22px; margin-bottom: 16px; }
.gg-title { font-family: var(--serif); font-size: 16px; color: var(--primary); margin-bottom: 6px; }
.grow { padding: 10px 0; border-bottom: 1px dashed var(--line); }
.grow:last-child { border-bottom: 0; }
.g-term { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.g-term b { font-size: 14.5px; color: var(--ink); }
.g-lesson { font-size: 11px; color: var(--primary-2); text-decoration: none; }
.g-def { margin-top: 4px; font-size: 13.5px; color: var(--ink-2); line-height: 1.9; }
.gempty { padding: 50px; text-align: center; color: var(--ink-3); }

@media (max-width: 640px) {
  .gpage { padding-top: 18px; }
  .gtitle { font-size: 21px; }
  .ggroup { padding: 14px 16px; margin-bottom: 12px; }
  .grow { padding: 8px 0; }
}
</style>
