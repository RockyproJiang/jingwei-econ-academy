/**
 * 期末冲刺 · 逐题卡匹配工具
 *
 * 每张题卡需要两样东西：
 *   ① 本题考点：跳到「对应章节」的考点条目（而不是停在冲刺课里）；
 *   ② 相似例题：从同章正课/习题课里挑一道方法最接近的，作为嵌套卡片。
 * 两者都靠 bigram 相似度打分，避免手工维护 60+ 条映射。
 */

/** 归一化：保留中文、字母、数字；LaTeX 命令去掉反斜杠只留字母（\lim → lim） */
function norm(s) {
  return String(s || '')
    .replace(/\\[a-zA-Z]+/g, (m) => m.slice(1))
    .replace(/[^\u4e00-\u9fa5A-Za-z0-9]/g, '')
    .toLowerCase()
}

const cache = new Map()
function grams(s) {
  const n = norm(s)
  if (!n) return new Set()
  if (cache.has(n)) return cache.get(n)
  const set = new Set()
  for (let i = 0; i < n.length - 1; i++) set.add(n.slice(i, i + 2))
  cache.set(n, set)
  return set
}

/** 余弦式重合度：|A∩B| / sqrt(|A||B|) */
export function cos(a, b) {
  const A = grams(a)
  const B = grams(b)
  if (!A.size || !B.size) return 0
  let hit = 0
  for (const g of A) if (B.has(g)) hit++
  return hit / Math.sqrt(A.size * B.size)
}

/** 包含度：|A∩B| / min(|A|,|B|)——短文本（考点「刀法」那句）被题干覆盖得越全越高 */
export function cont(a, b) {
  const A = grams(a)
  const B = grams(b)
  if (!A.size || !B.size) return 0
  let hit = 0
  for (const g of A) if (B.has(g)) hit++
  return hit / Math.min(A.size, B.size)
}

/** 题干 + 步骤 + 答案拼成提示文本 */
export const exText = (ex) =>
  [ex.question, ...(ex.steps || []).map((s) => (typeof s === 'string' ? s : `${s.t || ''} ${s.d || ''}`)), ex.answer]
    .filter(Boolean)
    .join(' ')

/** 考点第一分句：方法名那半句最有辨识度（“等价替换只在乘除因子里做…”） */
const head = (t) => String(t).split(/[；;]/)[0]

const CN = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8 }

/**
 * 推断一道期末题属于第几章：
 * ① 题干前缀「复习题（一·…）」最直接；② 冲刺课标题「第N章 · …」；
 * ③ 都不行时按题型关键词分类（B2 的冲刺课按题型组织，必须靠这一步）。
 */
export function inferChapterNo(subjectId, lessonTitle, question) {
  const tag = /[（(]([一二三四五六七八]?)·/.exec(question || '')
  if (tag && CN[tag[1]]) return CN[tag[1]]
  const t = /第([一二三四五六七八])章/.exec(lessonTitle || '')
  if (t && CN[t[1]]) return CN[t[1]]
  const s = String(question || '')
  if (subjectId === 'calb1') {
    if (/中值|罗尔|拉格朗日|柯西|单调|极值|凹凸|拐点|渐近线/.test(s)) return 3
    if (/导数|微分|可导|隐函数|参数方程|幂指|链式/.test(s)) return 2
    if (/积分|原函数|凑微分|分部积分/.test(s)) return 4
    return 1
  }
  if (/级数|幂级|收敛域|敛散|阿贝尔|\\sum/.test(s)) return 8
  if (/上限|\\int_|定积分|牛顿|莱布尼茨|换元|分部积分|旋转体|面积/.test(s)) return 6
  if (/微分方程|通解|特征方程|特征根|齐次|可分离|可降阶|一阶线性|常系数/.test(s)) return 5
  return 7
}

/**
 * 挑「本题考点」：优先在推断出的那一章里选，池子为空再退回全学科。
 * 排序 = 0.5×包含度 + 0.8×余弦：既看方法名是否被题干覆盖，也看整体语义。
 */
export function rankKps(pool, ex, limit = 2) {
  const hint = exText(ex)
  if (!hint.trim() || !pool.length) return []
  return pool
    .map((k) => ({ ...k, _hc: cont(hint, head(k.text)), _fc: cos(hint, k.text) }))
    .sort((a, b) => (b._hc * 0.5 + b._fc * 0.8) - (a._hc * 0.5 + a._fc * 0.8))
    .slice(0, limit)
}

/** 挑相似例题：候选先限定同章，步骤里标了来源课（ref）的同课例题加权 */
export function findSimilar(candidates, ex, opts = {}) {
  const { excludeLessonId = '', boostLessonIds = [], min = 0.1 } = opts
  const hint = exText(ex)
  if (!hint.trim()) return null
  let best = null
  let bestScore = 0
  for (const c of candidates) {
    if (c.lessonId === excludeLessonId) continue
    let s = cos(hint, exText(c.ex))
    if (boostLessonIds.includes(c.lessonId)) s *= 1.25
    if (s > bestScore) { bestScore = s; best = c }
  }
  if (!best || bestScore < min) return null
  return { ...best, score: bestScore }
}
