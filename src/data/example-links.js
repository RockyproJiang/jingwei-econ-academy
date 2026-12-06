/**
 * 经管四科的「例题 → 知识点」对应关系。
 *
 * 为什么要做：用户要求例题必须紧跟对应的知识点出现，而不是全部堆到页尾。
 * 做法：用二元组（中文无分词）集合重叠度，把每道例题匹配到最贴合的知识点。
 * 阈值 0.2，低于阈值就不硬凑——宁可放到「补充例题」，也不乱贴。
 */

const STOP = /[^\u4e00-\u9fa5A-Za-z0-9]/g

function clean(s) {
  return String(s || '')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(STOP, '')
}

function bigrams(s) {
  const t = clean(s)
  const out = new Set()
  for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2))
  return out
}

function stepText(steps) {
  return (steps || [])
    .map((s) => (typeof s === 'string' ? s : s && s.t ? s.t : ''))
    .join(' ')
}

function kpText(k) {
  if (typeof k === 'string') return k.replace(/^★+\s*/, '')
  if (k && typeof k === 'object') return String(k.t || k.text || '')
  return ''
}

const THRESHOLD = 0.2

/**
 * @param {object} lesson
 * @returns {{ map: Object<number, number[]>, leftover: number[] }}
 *   map: 知识点下标 → 例题下标数组（按原顺序）
 *   leftover: 没能匹配上的例题下标
 */
export function linkExamples(lesson) {
  const examples = lesson?.examples || []
  const kps = (lesson?.keyPoints || []).map(kpText)
  const map = {}
  const leftover = []

  if (!examples.length || !kps.length) {
    return { map, leftover: examples.map((_, i) => i) }
  }

  const kpBags = kps.map((k) => bigrams(k))

  examples.forEach((ex, ei) => {
    const bag = bigrams(ex.question + ' ' + stepText(ex.steps) + ' ' + (ex.answer || ''))
    let best = -1
    let bestScore = 0
    kpBags.forEach((kb, ki) => {
      let hit = 0
      for (const t of bag) if (kb.has(t)) hit++
      const score = hit / Math.max(6, kb.size)
      if (score > bestScore) { bestScore = score; best = ki }
    })
    if (best >= 0 && bestScore >= THRESHOLD) {
      ;(map[best] ||= []).push(ei)
    } else {
      leftover.push(ei)
    }
  })

  return { map, leftover }
}
