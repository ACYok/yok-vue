import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { extname, join } from 'node:path'

function collectFiles(dir) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...collectFiles(path))
    else if (['.vue', '.css'].includes(extname(entry.name))) out.push(path)
  }
  return out
}

const files = collectFiles('src')

function styleContents(file) {
  const source = readFileSync(file, 'utf8')
  if (file.endsWith('.css')) return [source]
  return [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1])
}

function styleRules(css) {
  const rules = []
  const re = /([^{}]+)\{([^{}]*)\}/g
  let match
  while ((match = re.exec(css))) rules.push([match[1], match[2]])
  return rules
}

describe('可访问性约束', () => {
  it('不把装饰色用于非图标文字', () => {
    const offenders = []
    for (const file of files) {
      for (const css of styleContents(file)) {
        for (const [selector, body] of styleRules(css)) {
          if (/(?:^|[;\s])color:\s*var\(--decorative\)/.test(body) && !selector.includes('svg')) {
            offenders.push(`${file}: ${selector.trim()}`)
          }
        }
      }
    }
    expect(offenders).toEqual([])
  })

  it('外链向读屏器说明新标签页打开', () => {
    const offenders = []
    for (const file of files.filter((item) => item.endsWith('.vue'))) {
      const source = readFileSync(file, 'utf8')
      const anchors = source.match(/<a\b[^>]*target="_blank"[^>]*>/g) || []
      for (const anchor of anchors) {
        if (!/aria-label=/.test(anchor)) offenders.push(`${file}: ${anchor.slice(0, 80)}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('移动端导航与复制按钮达到 32px 触控高度', () => {
    const header = readFileSync('src/components/AppHeader.vue', 'utf8')
    expect(header).toMatch(/\.site-nav a\s*\{[^}]*min-height:\s*32px/)
    const contact = readFileSync('src/views/ContactView.vue', 'utf8')
    expect(contact).toMatch(/\.copy-email\s*\{[^}]*min-height:\s*32px/)
  })
})
