/**
 * 链接升级：把数据文件里的站内跳转 [text](#/subject/X?l=LESSON)
 * 升级为 [text](#/subject/X?l=LESSON&a=ANCHOR)，锚点指向具体条目：
 *   kpN=划重点第N条 / fmN=公式卡第N张 / termN=名词第N条 / qaN=备考卡第N张 / exN=例题第N道
 * 匹配策略：用链接文字与目标 lesson 的条目名做包含匹配，标题精确匹配则跳到页首。
 * 用法：node scripts/upgrade-links.mjs [file1.js file2.js ...]（缺省处理数学类数据文件）
 */
import fs from 'node:fs'
import path from 'node:path'
import url from 'node:url'
import { SUBJECTS, allLessons } from '../src/data/index.js'

const DIR = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../src/data/')
const DEFAULT_FILES = [
  'calb1-review.js', 'calb1-chapters.js', 'calb2-review.js', 'calb2-chapters.js',
  'linear-part1.js', 'linear-part2.js',
]
const files = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_FILES

const L = {}
for (const s of SUBJECTS) for (const l of allLessons(s)) L[l.id] = { ...l, subjectId: s.id }

const norm = (t) => String(t).replace(/[\s→\-·•★☆]/g, '').toLowerCase()

function bestAnchor(lesson, text) {
  const q = norm(text)
  if (!q) return null
  if (q === norm(lesson.title)) return null // 整课标题 → 页首
  const fis = (lesson.formulas || []).findIndex((f) => q.includes(norm(f.name)))
  if (fis >= 0) return 'fm' + (fis + 1)
  const tis = (lesson.terms || []).findIndex((t) => q.includes(norm(t.term)))
  if (tis >= 0) return 'term' + (tis + 1)
  const ais = (lesson.qa || []).findIndex((x) => norm(x.q).includes(q) || q.includes(norm(x.q)))
  if (ais >= 0) return 'qa' + (ais + 1)
  const exs = lesson.examples?.length ? lesson.examples : (lesson.example ? [lesson.example] : [])
  const eis = exs.findIndex((e) => norm(e.question || '').includes(q))
  if (eis >= 0) return 'ex' + (eis + 1)
  if (q.length >= 6) {
    const kis = (lesson.keyPoints || []).findIndex((k) => norm(k).includes(q))
    if (kis >= 0) return 'kp' + (kis + 1)
  }
  return null
}

let total = 0, upgraded = 0, dangling = 0
for (const f of files) {
  const p = path.join(DIR, f)
  if (!fs.existsSync(p)) { console.log('skip(不存在):', f); continue }
  let src = fs.readFileSync(p, 'utf8')
  src = src.replace(/\[([^\]]+)\]\(#\/subject\/([a-z0-9]+)\?l=([a-z0-9-]+)\)/g, (m, text, sid, lid) => {
    total++
    const lesson = L[lid]
    if (!lesson) { dangling++; console.log(`✗ 悬空链接 ${f}: ${lid}`); return m }
    const a = bestAnchor(lesson, text)
    if (!a) return m
    upgraded++
    return `[${text}](#/subject/${sid}?l=${lid}&a=${a})`
  })
  fs.writeFileSync(p, src)
  console.log('done:', f)
}
console.log(`\nlinks: ${total} | upgraded: ${upgraded} | dangling: ${dangling}`)
process.exit(dangling ? 1 : 0)
