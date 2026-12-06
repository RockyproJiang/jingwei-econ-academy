/**
 * Markdown + LaTeX 渲染
 * marked 渲染 Markdown，KaTeX 渲染 $…$ 行内与 $$…$$ 块级公式。
 */
import { marked } from 'marked'
import katex from 'katex'

marked.use({ gfm: true })

/** KaTeX 渲染（出错时降级为代码块，绝不抛异常中断页面） */
export function renderTex(tex, displayMode = false) {
  try {
    return katex.renderToString(tex, { displayMode, throwOnError: false })
  } catch {
    return `<code>${tex}</code>`
  }
}

/** 先抽取公式段（避免 marked 吞掉 $ 符号），渲染 markdown，再回填公式 */
export function renderRich(md) {
  if (!md) return ''
  // 兼容 {strong}…{/strong} 标记（与内容生成约定一致），转换为 <strong>
  const normalized = String(md).replace(/\{strong\}([\s\S]*?)\{\/strong\}/g, ' **$1** ')
  const store = []
  const stash = (tex, display) => {
    const token = `%%TEX${store.length}%%`
    store.push(renderTex(tex, display))
    return token
  }
  const text = (normalized || '')
    // $$…$$ 块级（允许跨行）
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => stash(tex.trim(), true))
    // $…$ 行内（不匹配被 $$ 占位后的残留）
    .replace(/\$([^$\n]+?)\$/g, (_, tex) => stash(tex.trim(), false))

  const html = marked.parse(text)
  return html.replace(/%%TEX(\d+)%%/g, (_, i) => store[+i])
}
