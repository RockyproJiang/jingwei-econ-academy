import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import HomeView from './views/HomeView.vue'
import MathView from './views/MathView.vue'
import SubjectView from './views/SubjectView.vue'
import FormulasView from './views/FormulasView.vue'
import GlossaryView from './views/GlossaryView.vue'
import './styles.css'

/* hash 路由：纯前端项目，任何静态托管直接可用 */
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: '首页' } },
    { path: '/math', name: 'math', component: MathView, meta: { title: '数学' } },
    { path: '/subject/:id', name: 'subject', component: SubjectView, meta: { title: '学科' } },
    { path: '/subject/:id/formulas', name: 'formulas', component: FormulasView, meta: { title: '公式手册' } },
    { path: '/subject/:id/glossary', name: 'glossary', component: GlossaryView, meta: { title: '名词表' } },
  ],
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · 经纬学堂` : '经纬学堂'
})

createApp(App).use(router).mount('#app')
