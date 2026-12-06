/**
 * 学习进度与错题本（localStorage 持久化）
 * 进度按「章级阅读单元」记（key 来自 chapters.js），旧版按 lessonId 记的数据仍兼容。
 */
import { chapterUnits } from '../data/chapters.js'

const KEY = 'econ_study_progress_v1'

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || {}
    return { read: raw.read || [], wrong: raw.wrong || [], last: raw.last || {}, lastAt: raw.lastAt || {} }
  } catch { return { read: [], wrong: [], last: {}, lastAt: {} } }
}

let state = load()

function save() {
  localStorage.setItem(KEY, JSON.stringify(state))
}

/* 版本戳：用于首页「最近在读」排序。旧数据没有 lastAt 也不报错。 */
export const progress = {
  isRead(lessonId) { return state.read.includes(lessonId) },
  markRead(lessonId) {
    if (!state.read.includes(lessonId)) { state.read.push(lessonId); save() }
  },
  setLast(subjectId, lessonId) {
    state.last[subjectId] = lessonId
    if (!state.lastAt) state.lastAt = {}
    state.lastAt[subjectId] = Date.now()
    save()
  },
  getLast(subjectId) { return state.last[subjectId] || '' },
  lastAt(subjectId) { return (state.lastAt || {})[subjectId] || 0 },
  /* 最近在读的学科 id 列表（新的在前），首页/导航用 */
  recentSubjects() {
    const at = state.lastAt || {}
    return Object.keys(at).sort((a, b) => at[b] - at[a])
  },
  lastAtText(subjectId) {
    const t = (state.lastAt || {})[subjectId]
    if (!t) return ''
    const d = new Date(t)
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  },
  isWrong(quizKey) { return state.wrong.includes(quizKey) },
  addWrong(quizKey) {
    if (!state.wrong.includes(quizKey)) { state.wrong.push(quizKey); save() }
  },
  removeWrong(quizKey) {
    state.wrong = state.wrong.filter((k) => k !== quizKey); save()
  },
  /* 全部错题 key（"lessonId:题干前缀"），首页错题本用 */
  allWrong() { return [...state.wrong] },
  /* 清空错题本（不动阅读进度） */
  clearWrong() { state.wrong = []; save() },
  reset() { state = { read: [], wrong: [], last: {}, lastAt: {} }; save() },
  stats(subject) {
    /* 进度以「章」为单位（阅读单元 key），旧数据里的 lessonId 也仍算数 */
    const unitKeys = chapterUnits(subject).map((u) => u.key)
    const lessonIds = new Set(subject.chapters.flatMap((c) => c.lessons.map((l) => l.id)))
    const total = unitKeys.length || lessonIds.size
    const readKeys = new Set(state.read.filter((k) => unitKeys.includes(k)))
    const readLessons = state.read.filter((k) => lessonIds.has(k)).length
    const read = Math.min(total, readKeys.size || readLessons)
    return { total, read, pct: total ? Math.round((read / total) * 100) : 0, unitKeys }
  },
  wrongCount(subject) {
    /* 测验 key 的前缀是「章单元 key」（QuizBlock 传的是 unit.key），
       旧版数据里也有按 lessonId 记的，两种前缀都认。 */
    const unitKeys = new Set(chapterUnits(subject).map((u) => u.key))
    const lessonIds = new Set(subject.chapters.flatMap((c) => c.lessons.map((l) => l.id)))
    return state.wrong.filter((k) => {
      const cut = k.indexOf(':')
      const head = cut > 0 ? k.slice(0, cut) : k
      return unitKeys.has(head) || lessonIds.has(head)
    }).length
  },
}
