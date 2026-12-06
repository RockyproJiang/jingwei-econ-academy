<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { SUBJECTS, MATH_SUBJECTS } from './data/index.js'

const route = useRoute()

/* 导航全部由数据注册表生成：新增科目只需在 src/data/index.js 的 REGISTRY 里加一行，
   导航、首页分组、统计会自动跟上，这里不需要改任何代码。 */
const otherSubjects = SUBJECTS.filter((s) => s.kind !== 'math')
const isSubject = (id) => route.path.startsWith('/subject/' + id)
const mathActive = computed(
  () => route.path === '/math' || MATH_SUBJECTS.some((s) => route.path.startsWith('/subject/' + s.id))
)
</script>

<template>
  <header class="site-head">
    <div class="wrap head-inner">
      <RouterLink to="/" class="brand">
        <span class="mark">经</span>
        <span class="brand-text">
          <strong>经纬学堂</strong>
          <em>FINAL EXAM SPRINT STUDY</em>
        </span>
      </RouterLink>

      <nav class="nav">
        <RouterLink to="/" class="nav-link" :class="{ active: route.path === '/' }">总览</RouterLink>

        <RouterLink to="/math" class="nav-link" :class="{ active: mathActive }">数学</RouterLink>

        <RouterLink v-for="s in otherSubjects" :key="s.id" :to="`/subject/${s.id}`" class="nav-link"
          :class="{ active: isSubject(s.id) }">
          {{ s.short }}
        </RouterLink>
      </nav>
    </div>
  </header>

  <main class="site-main">
    <RouterView v-slot="{ Component, route: r }">
      <div :key="r.path" class="route-fade">
        <component :is="Component" />
      </div>
    </RouterView>
  </main>

  <footer class="site-foot">
    <div class="wrap">
      <span>经纬学堂 · 期末备考工具（{{ SUBJECTS.map(s => s.name).join(' / ') }}）</span>
      <span class="mono">笔记与划重点仅供学习参考 · 进度保存在本机</span>
    </div>
    <div class="foot-beian">
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">京ICP备2026078608号</a>
      <span class="foot-sep">&middot;</span>
      <a href="https://beian.mps.gov.cn/#/query/webSearch?code=11010502064463" target="_blank" rel="noopener noreferrer"><img src="/beian-icon.png" alt="" class="foot-beian-icon" style="display:inline-block;width:20px;height:20px;max-width:none;flex:0 0 auto;vertical-align:middle;margin-right:4px" />京公网安备11010502064463号</a>
    </div>
  </footer>
</template>

<style scoped>
.site-head {
  position: sticky; top: 0; z-index: 50;
  background: rgba(245, 242, 234, 0.92);
  backdrop-filter: blur(10px) saturate(1.15);
  border-bottom: 1px solid var(--line);
}
.head-inner { height: 62px; display: flex; align-items: center; gap: 26px; min-width: 0; }
.brand { display: flex; align-items: center; gap: 10px; color: var(--primary); text-decoration: none; flex: none; }
.mark {
  width: 34px; height: 34px; display: grid; place-items: center;
  background: var(--primary); color: #fff;
  font-family: var(--serif); font-size: 17px; border-radius: 8px;
}
.brand-text { display: flex; flex-direction: column; line-height: 1.2; }
.brand-text strong { font-family: var(--serif); font-size: 16.5px; letter-spacing: .05em; }
.brand-text em { font-style: normal; font-size: 8.5px; letter-spacing: .14em; color: var(--ink-3); }

.nav { display: flex; gap: 2px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none; }
.nav::-webkit-scrollbar { display: none; }
.nav-link {
  position: relative;
  padding: 8px 14px; font-size: 14px; color: var(--ink-2);
  border-radius: 8px; text-decoration: none; white-space: nowrap;
  transition: color .15s ease, background .15s ease;
}
.nav-link:hover { color: var(--primary); background: var(--primary-tint); }
.nav-link.active { color: var(--primary); font-weight: 700; background: var(--primary-tint); }
.nav-link.active::after {
  content: ''; position: absolute; left: 14px; right: 14px; bottom: 2px;
  height: 2px; border-radius: 2px; background: var(--accent);
}

.site-main { flex: 1; }

.site-foot {
  margin-top: 72px; border-top: 1px solid var(--line); background: var(--bg-2);
  padding: 22px 0;
}
.site-foot .wrap {
  display: flex; justify-content: space-between; gap: 14px; flex-wrap: wrap;
  font-size: 12px; color: var(--ink-3);
}
.mono { font-family: var(--mono); }

/* 窄屏：品牌副标题让位给导航，链接收紧，整排仍可横向滚动 */
@media (max-width: 640px) {
  .head-inner { gap: 12px; }
  .brand-text em { display: none; }
  .nav { gap: 0; }
  .nav-link { padding: 7px 9px; font-size: 13px; }
  .nav-link.active::after { left: 9px; right: 9px; }
}

.site-foot .foot-beian {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center;
  gap: 6px 10px; margin-top: 12px; padding-top: 14px;
  border-top: 1px solid var(--line); font-size: 12px; line-height: 1.7;
}
.site-foot .foot-beian > a {
  display: inline-flex; align-items: center; white-space: nowrap;
  color: var(--ink-3); text-decoration: none;
  border-bottom: 1px solid transparent; transition: border-color .2s, color .2s;
}
.site-foot .foot-beian > a:hover { color: var(--primary); border-bottom-color: currentColor; }
.site-foot .foot-beian img {
  display: inline-block; width: 20px; height: 20px; max-width: none;
  flex: 0 0 auto; vertical-align: middle; margin-right: 4px;
}
.foot-sep { opacity: .55; }
</style>
