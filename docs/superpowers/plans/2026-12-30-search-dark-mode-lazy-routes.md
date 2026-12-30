# 搜索补全、暗色模式与路由懒加载实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 首页快捷搜索纳入动态与日志；站点支持跟随系统并手动切换的暗色模式；路由页面改为按需加载。

**Architecture:** 三个互不依赖的小改动，按任务依次提交：搜索在 `HomeView.vue` 的 `searchItems` 中追加两类数据来源；暗色模式由 `src/composables/useTheme.js` 管理模块级状态（与 `useMusicPlayer.js` 同风格），顶栏按钮切换、`main.css` 增加 `[data-theme='dark']` 变量块、`index.html` 内联脚本防闪烁；路由在 `router/index.js` 中把 `HomeView` 以外的页面改成动态 `import()`。

**Tech Stack:** Vue 3.5、Vite 8、Vue Router 4、Vitest + @vue/test-utils + jsdom

**Spec:** `docs/superpowers/specs/2026-12-30-search-dark-mode-lazy-routes-design.md`

## Global Constraints

- 纯前端静态站，无后端；主题偏好只存 `localStorage`，键名 `yok-theme`，值 `'light'` / `'dark'`。
- 不恢复 OG/Twitter 标签、`sitemap.xml`、`robots.txt`。
- 不改动 `src/data/moments.js`、`src/data/updates.js` 等数据文件结构。
- 首页搜索的现有交互（↑/↓、Enter、Esc、`/` 聚焦、高亮、最多 8 条）保持不变。
- 全部测试保持通过；jsdom 没有 `matchMedia`，主题模块必须对缺失做兜底，测试中按需 mock。
- 样式全部走 CSS 变量；组件样式里不再新增浅色硬编码。

## Review Focus

- `localStorage` 被禁用或抛错（隐私模式）：主题初始化回退到系统主题，点击切换不抛错 → 任务 3 测试覆盖。
- 环境没有 `matchMedia`（旧浏览器 / jsdom）：主题初始化不报错、默认浅色 → 任务 3 测试覆盖。
- `localStorage` 中存了非法值（如 `'blue'`）：忽略并跟随系统 → 任务 3 测试覆盖。
- 动态缺少 `title` 或正文为空：搜索仍以日期为标题命中，`excerpt` 不报错 → 任务 1 测试覆盖。
- 手动选择主题后系统主题变化：不覆盖手动选择 → 任务 3 测试覆盖。

---

### Task 1: 首页搜索纳入动态与日志

**Files:**
- Modify: `src/views/HomeView.vue`（脚本导入约 1-21 行、`searchItems` 35-99 行、`typeTones` 102 行、样式 `.result-type.page` 560-564 行附近）
- Test: `tests/unit/home.spec.js`

**Interfaces:**
- Consumes: `getSortedMoments()`、`getMomentParagraphs(moment)`（`src/data/moments.js`）；`sortedUpdates`（`src/data/updates.js`，已导入）
- Produces: 搜索结果条目新增 `type: '动态'`（to 为 `/moments/<slug>` 字符串）与 `type: '日志'`（to 为 `'/updates'` 字符串），`typeTones` 新增 `动态: 'moment'`、`日志: 'update'`

- [ ] **Step 1: 写失败测试**

在 `tests/unit/home.spec.js` 顶部补充导入与辅助函数，并在 `describe('首页快捷搜索', ...)` 内新增两个用例：

```js
import { moments } from '../../src/data/moments.js'

function withMoments(list, fn) {
  const original = moments.splice(0, moments.length, ...list)
  const restore = () => moments.splice(0, moments.length, ...original)
  try {
    const result = fn()
    if (result && typeof result.then === 'function') return result.finally(restore)
    restore()
    return result
  } catch (error) {
    restore()
    throw error
  }
}
```

```js
it('按关键词搜索动态并跳转详情页', () =>
  withMoments(
    [
      { slug: 'search-moment', title: '搜索用动态', date: '2026.12.30', text: ['正文里提到了考场。'] },
      { slug: 'no-title', date: '2026.12.29', text: [] },
    ],
    async () => {
      const wrapper = mount(HomeView, { global: { stubs } })
      const input = wrapper.get('.search-input')
      await input.trigger('focus')

      await input.setValue('搜索用动态')
      let link = wrapper
        .findAllComponents(RouterLinkStub)
        .find((item) => item.props('to') === '/moments/search-moment')
      expect(link).toBeTruthy()
      expect(link.text()).toContain('动态')

      await input.setValue('考场')
      link = wrapper
        .findAllComponents(RouterLinkStub)
        .find((item) => item.props('to') === '/moments/search-moment')
      expect(link).toBeTruthy()

      await input.setValue('2026.12.29')
      link = wrapper
        .findAllComponents(RouterLinkStub)
        .find((item) => item.props('to') === '/moments/no-title')
      expect(link).toBeTruthy()
      expect(link.text()).toContain('2026.12.29')
    },
  ))

it('按关键词搜索日志并跳转日志页', async () => {
  const wrapper = mount(HomeView, { global: { stubs } })
  const input = wrapper.get('.search-input')
  await input.trigger('focus')
  await input.setValue(updates[0].title)
  const result = wrapper
    .findAll('.search-result')
    .find((item) => item.find('.result-type.update').exists())
  expect(result).toBeTruthy()
  expect(result.text()).toContain(updates[0].title)
  expect(result.findComponent(RouterLinkStub).props('to')).toBe('/updates')
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run tests/unit/home.spec.js`
Expected: 两个新用例 FAIL（找不到 `/moments/search-moment` 链接、找不到 `.result-type.update`）

- [ ] **Step 3: 实现**

在 `src/views/HomeView.vue`：

1. 脚本顶部新增导入：`import { getMomentParagraphs, getSortedMoments } from '../data/moments.js'`
2. 新增辅助函数（位于 `featuredSkills` 附近）：

```js
function momentExcerpt(moment) {
  const text = getMomentParagraphs(moment).join(' ').replace(/\s+/g, ' ').trim()
  return text.length > 90 ? `${text.slice(0, 90)}…` : text
}
```

3. 在 `searchItems` 的 `posts` 循环之后、`pageEntries` 循环之前追加两类条目：

```js
  for (const moment of getSortedMoments()) {
    items.push({
      key: `moment-${moment.slug}`,
      type: '动态',
      title: moment.title || moment.date,
      subtitle: `${moment.date} · ${momentExcerpt(moment)}`,
      keywords: [moment.title, moment.date, moment.slug, ...getMomentParagraphs(moment)]
        .filter(Boolean)
        .join(' ')
        .toLowerCase(),
      to: `/moments/${moment.slug}`,
      external: false,
    })
  }

  for (const update of sortedUpdates) {
    items.push({
      key: `update-${update.date}-${update.title}`,
      type: '日志',
      title: update.title,
      subtitle: `${update.date} · ${update.desc}`,
      keywords: `${update.date} ${update.tag} ${update.title} ${update.desc}`.toLowerCase(),
      to: '/updates',
      external: false,
    })
  }
```

4. `typeTones` 改为：

```js
const typeTones = { 项目: 'project', 站点: 'site', 文章: 'post', 页面: 'page', 动态: 'moment', 日志: 'update' }
```

5. 样式：删除 `.result-type.page` 规则（页面入口回到默认中性灰），新增：

```css
.result-type.moment {
  color: var(--done-fg);
  background: var(--done-subtle);
  border-color: var(--done-muted);
}

.result-type.update {
  color: var(--attention-fg);
  background: var(--attention-subtle);
  border-color: var(--attention-muted);
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npx vitest run tests/unit/home.spec.js`
Expected: 全部 PASS

- [ ] **Step 5: 提交**

```bash
git add src/views/HomeView.vue tests/unit/home.spec.js
git commit -m "feat: 首页快捷搜索纳入动态与日志"
```

---

### Task 2: 路由页面按需加载

**Files:**
- Modify: `src/router/index.js:1-14`（导入区）、`:16-119`（`routes` 数组）
- Test: `tests/unit/app.spec.js`

**Interfaces:**
- Consumes: 无
- Produces: `routes` 中除 `home` 外的 `component` 均为 `() => import(...)` 函数；`route.name` 与 `route.path` 不变

- [ ] **Step 1: 写失败测试**

在 `tests/unit/app.spec.js` 的 `describe('应用外壳与路由', ...)` 内新增：

```js
it('首页以外的页面按需加载', () => {
  expect(typeof routes.find((route) => route.name === 'home').component).not.toBe('function')
  for (const name of ['about', 'moments', 'moment', 'updates', 'works', 'project', 'contact', 'sites', 'interests', 'not-found']) {
    expect(typeof routes.find((route) => route.name === name).component).toBe('function')
  }
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run tests/unit/app.spec.js`
Expected: 新用例 FAIL（非首页页面的 component 仍是对象）

- [ ] **Step 3: 实现**

`src/router/index.js` 顶部只保留 `import HomeView from '../views/HomeView.vue'`，删除其余 10 个视图的静态导入；`routes` 中对应页面改为内联动态导入，例如：

```js
component: () => import('../views/AboutView.vue')
```

逐项对应：`about`→AboutView、`moments`→MomentsView、`moment`→MomentDetailView、`updates`→UpdatesView、`works`→WorksView、`project`→ProjectDetailView、`contact`→ContactView、`sites`→SitesView、`interests`→InterestsView、`not-found`→NotFoundView。其余字段（`props`、`alias`、`meta`）保持不变。

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test`
Expected: 全部 PASS（重点：`app.spec.js` 的标题/描述切换用例、`works-detail.spec.js`、`mini-player.spec.js` 依赖 `router.push` + `isReady()` 的用例）

- [ ] **Step 5: 验证构建产物已拆分**

Run: `npm run build && ls dist/assets`
Expected: 构建成功，`dist/assets` 中出现按页面命名的独立 JS chunk（如 `AboutView-*.js`、`InterestsView-*.js`），不再只有一个入口 chunk

- [ ] **Step 6: 提交**

```bash
git add src/router/index.js tests/unit/app.spec.js
git commit -m "perf: 路由页面改为按需加载"
```

---

### Task 3: 主题状态管理 `useTheme`

**Files:**
- Create: `src/composables/useTheme.js`
- Test: `tests/unit/theme.spec.js`

**Interfaces:**
- Consumes: 无
- Produces:
  - `useTheme()` 返回 `{ theme: Ref<'light' | 'dark'>, isDark: ComputedRef<boolean>, toggleTheme: () => void, setTheme: (next: 'light' | 'dark') => void }`
  - `localStorage` 键名 `'yok-theme'`，合法值 `'light'` / `'dark'`
  - `THEME_COLORS = { light: '#1296db', dark: '#0d1117' }`，用于同步 `<meta name="theme-color">`
  - 模块加载时即应用主题并挂载系统主题监听

- [ ] **Step 1: 写失败测试**

创建 `tests/unit/theme.spec.js`：

```js
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

function mockSystemDark(initial) {
  const listeners = []
  const mql = {
    matches: initial,
    media: '(prefers-color-scheme: dark)',
    addEventListener: (type, callback) => {
      if (type === 'change') listeners.push(callback)
    },
    removeEventListener: () => {},
  }
  window.matchMedia = vi.fn(() => mql)
  return {
    setMatches(next) {
      mql.matches = next
      listeners.forEach((callback) => callback({ matches: next }))
    },
  }
}

beforeEach(() => {
  vi.resetModules()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.head.innerHTML = ''
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('主题状态', () => {
  it('没有保存偏好时跟随系统主题并响应系统切换', async () => {
    const system = mockSystemDark(true)
    const { useTheme } = await import('../../src/composables/useTheme.js')
    const { theme } = useTheme()
    expect(theme.value).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    system.setMatches(false)
    expect(theme.value).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('手动切换后写入 localStorage 并更新 data-theme 与 theme-color', async () => {
    document.head.innerHTML = '<meta name="theme-color" content="#1296db" />'
    mockSystemDark(false)
    const { useTheme } = await import('../../src/composables/useTheme.js')
    const { theme, isDark, toggleTheme } = useTheme()
    expect(theme.value).toBe('light')
    expect(isDark.value).toBe(false)
    toggleTheme()
    expect(theme.value).toBe('dark')
    expect(isDark.value).toBe(true)
    expect(localStorage.getItem('yok-theme')).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.querySelector('meta[name="theme-color"]').getAttribute('content')).toBe('#0d1117')
  })

  it('已保存的偏好优先于系统，且之后系统变化不再覆盖', async () => {
    localStorage.setItem('yok-theme', 'dark')
    const system = mockSystemDark(false)
    const { useTheme } = await import('../../src/composables/useTheme.js')
    const { theme } = useTheme()
    expect(theme.value).toBe('dark')
    system.setMatches(true)
    system.setMatches(false)
    expect(theme.value).toBe('dark')
  })

  it('忽略 localStorage 中的非法值并跟随系统', async () => {
    localStorage.setItem('yok-theme', 'blue')
    mockSystemDark(true)
    const { useTheme } = await import('../../src/composables/useTheme.js')
    expect(useTheme().theme.value).toBe('dark')
  })

  it('localStorage 不可用时回退系统主题且切换仍生效', async () => {
    mockSystemDark(false)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    const { useTheme } = await import('../../src/composables/useTheme.js')
    const { theme, toggleTheme } = useTheme()
    expect(theme.value).toBe('light')
    expect(() => toggleTheme()).not.toThrow()
    expect(theme.value).toBe('dark')
  })

  it('没有 matchMedia 时默认浅色', async () => {
    const original = window.matchMedia
    window.matchMedia = undefined
    try {
      const { useTheme } = await import('../../src/composables/useTheme.js')
      expect(useTheme().theme.value).toBe('light')
    } finally {
      window.matchMedia = original
    }
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run tests/unit/theme.spec.js`
Expected: FAIL（模块不存在）

- [ ] **Step 3: 实现 `src/composables/useTheme.js`**

模块级状态，结构参照 `useMusicPlayer.js`：

- 常量：`STORAGE_KEY = 'yok-theme'`、`THEME_COLORS = { light: '#1296db', dark: '#0d1117' }`
- `readStored()`：`localStorage.getItem(STORAGE_KEY)`，仅 `'light'` / `'dark'` 返回，否则 `null`；`try/catch` 包裹，抛错返回 `null`
- `readSystem()`：`window.matchMedia` 不存在时返回 `'light'`；否则按 `(prefers-color-scheme: dark)` 返回 `'dark'` / `'light'`
- `const theme = ref(readStored() || readSystem())`
- `applyTheme(next)`：设置 `theme.value`、`document.documentElement.dataset.theme = next`、若存在 `<meta name="theme-color">` 则把 `content` 设为 `THEME_COLORS[next]`
- `setTheme(next)`：只接受 `'light'` / `'dark'`；调用 `applyTheme(next)` 并 `try { localStorage.setItem(STORAGE_KEY, next) } catch {}`
- `toggleTheme()`：`setTheme(theme.value === 'dark' ? 'light' : 'dark')`
- `isDark = computed(() => theme.value === 'dark')`
- 模块加载时：`applyTheme(theme.value)`；若 `window.matchMedia` 可用，监听 `(prefers-color-scheme: dark)` 的 `change` 事件，回调中**仅当 `readStored()` 为空**时 `applyTheme(event.matches ? 'dark' : 'light')`（兼容 `addEventListener` 与旧版 `addListener`）
- 导出 `useTheme()` 返回 `{ theme, isDark, toggleTheme, setTheme }`

- [ ] **Step 4: 运行测试确认通过**

Run: `npx vitest run tests/unit/theme.spec.js`
Expected: 6 项全部 PASS

- [ ] **Step 5: 提交**

```bash
git add src/composables/useTheme.js tests/unit/theme.spec.js
git commit -m "feat: 新增主题状态管理 useTheme"
```

---

### Task 4: 顶栏主题切换按钮

**Files:**
- Modify: `src/components/AppHeader.vue`（脚本约 1-14 行、模板 17-41 行、样式 102-155 行）
- Test: `tests/unit/header-footer.spec.js`

**Interfaces:**
- Consumes: `useTheme()`（任务 3）→ `{ isDark, toggleTheme }`
- Produces: `.theme-toggle` 按钮，`aria-label` 为 `切换到深色模式` / `切换到浅色模式`

- [ ] **Step 1: 写失败测试**

在 `tests/unit/header-footer.spec.js` 的 `describe('顶部导航', ...)` 内新增：

```js
it('主题按钮切换深浅色并更新无障碍标签', async () => {
  const wrapper = mount(AppHeader, { global: { stubs: { RouterLink: RouterLinkStub } } })
  const button = wrapper.get('.theme-toggle')
  expect(button.attributes('aria-label')).toMatch(/切换到(深色|浅色)模式/)
  const before = button.attributes('aria-label')
  await button.trigger('click')
  expect(button.attributes('aria-label')).not.toBe(before)
  expect(document.documentElement.dataset.theme).toMatch(/^(light|dark)$/)
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run tests/unit/header-footer.spec.js`
Expected: 新用例 FAIL（找不到 `.theme-toggle`）

- [ ] **Step 3: 实现**

`src/components/AppHeader.vue`：

1. 脚本区导入 `import { useTheme } from '../composables/useTheme.js'`，并解构 `const { isDark, toggleTheme } = useTheme()`
2. 模板中放在 `<a class="gh-download" ...>` 之前：

```html
<button
  type="button"
  class="theme-toggle"
  :aria-label="isDark ? '切换到浅色模式' : '切换到深色模式'"
  :title="isDark ? '切换到浅色模式' : '切换到深色模式'"
  @click="toggleTheme"
>
  <!-- isDark 时渲染太阳图标，否则渲染月亮图标：16×16 内联 SVG，aria-hidden="true"，fill="currentColor" -->
</button>
```

3. 样式：
   - `.gh-download` 去掉 `margin-left: auto;`，改由 `.theme-toggle` 承担
   - 新增 `.theme-toggle`：`margin-left: auto; display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; padding: 0; color: var(--muted); background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius-button); cursor: pointer; transition: color 0.12s, background 0.12s, border-color 0.12s;`
   - `.theme-toggle:hover`：`color: var(--accent-fg); background: var(--accent-subtle); border-color: var(--accent-muted);`
   - ≤820px 媒体查询保持 `.gh-download { display: none; }`，主题按钮不隐藏

- [ ] **Step 4: 运行测试确认通过**

Run: `npx vitest run tests/unit/header-footer.spec.js tests/unit/accessibility.spec.js tests/unit/app.spec.js`
Expected: 全部 PASS

- [ ] **Step 5: 提交**

```bash
git add src/components/AppHeader.vue tests/unit/header-footer.spec.js
git commit -m "feat: 顶栏新增暗色模式切换按钮"
```

---

### Task 5: 深色主题变量与硬编码颜色收敛

**Files:**
- Modify: `src/assets/main.css`（`:root`、`body`、`::selection`）
- Modify: `src/components/ProfileCard.vue:122`、`src/components/ProjectCard.vue:48`、`src/components/MiniPlayer.vue:397`、`src/views/AboutView.vue:349,384`、`src/views/ContactView.vue:494,770`、`src/views/HomeView.vue:379,678`、`src/views/InterestsView.vue:365`、`src/views/NotFoundView.vue:34`、`src/views/ProjectDetailView.vue:409,513`、`src/views/WorksView.vue:190`
- Test: `tests/unit/theme.spec.js`（追加用例）

**Interfaces:**
- Consumes: 无
- Produces: 新增变量 `--tint-bg`、`--tint-strong`、`--bg-glass`、`--glow-accent`、`--glow-purple`、`--selection-bg`（`:root` 为浅色值，`[data-theme='dark']` 为深色值）；浅色下与原值一致，视觉零变化

- [ ] **Step 1: 写失败测试**

在 `tests/unit/theme.spec.js` 顶部补充 `import { readFileSync, readdirSync } from 'node:fs'`、`import { extname, join } from 'node:path'`，并追加：

```js
function collectVueFiles(dir) {
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...collectVueFiles(path))
    else if (extname(entry.name) === '.vue') out.push(path)
  }
  return out
}

describe('深色主题样式', () => {
  it('main.css 提供深色主题变量块', () => {
    const css = readFileSync('src/assets/main.css', 'utf8')
    expect(css).toMatch(/\[data-theme='dark'\]\s*\{/)
    expect(css).toMatch(/\[data-theme='dark'\]\s*\{[^}]*color-scheme:\s*dark/)
    expect(css).toMatch(/\[data-theme='dark'\]\s*\{[^}]*--canvas:/)
    expect(css).toMatch(/\[data-theme='dark'\]\s*\{[^}]*--header-bg:/)
  })

  it('组件样式中不再残留浅色硬编码底色', () => {
    const legacy = ['#f0f9fe', '#f5fbfe', '#f7fbfe', '#f4fafe', '#ddf1fb', '#d8eefb', '#0b4f75']
    const offenders = []
    for (const file of collectVueFiles('src')) {
      const source = readFileSync(file, 'utf8').toLowerCase()
      for (const color of legacy) {
        if (source.includes(color)) offenders.push(`${file}: ${color}`)
      }
    }
    expect(offenders).toEqual([])
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run tests/unit/theme.spec.js`
Expected: 两个新用例 FAIL

- [ ] **Step 3: 实现 `src/assets/main.css`**

1. `:root` 增加 `color-scheme: light;` 及新变量：

```css
  --tint-bg: #f5fbfe;
  --tint-strong: #d8eefb;
  --bg-glass: rgba(255, 255, 255, 0.94);
  --glow-accent: rgba(18, 150, 219, 0.1);
  --glow-purple: rgba(130, 80, 223, 0.06);
  --selection-bg: rgba(18, 150, 219, 0.22);
```

2. `body` 背景的两个径向渐变分别改用 `var(--glow-accent)`、`var(--glow-purple)`；`::selection` 的 `background` 改用 `var(--selection-bg)`（`color` 仍为 `var(--text)`）。

3. 在 `:root { ... }` 之后新增深色变量块（GitHub Primer Dark 风格）：

```css
[data-theme='dark'] {
  color-scheme: dark;
  --bg: #161b22;
  --canvas: #0d1117;
  --soft: #21262d;
  --text: #e6edf3;
  --text-secondary: #c9d1d9;
  --muted: #9198a1;
  --decorative: #6e7681;
  --border: #30363d;
  --border-muted: #21262d;
  --line-strong: #484f58;

  --accent: #2f81f7;
  --accent-emphasis: #1f6feb;
  --accent-fg: #58a6ff;
  --accent-soft: #2f5f8a;
  --accent-muted: #234a6e;
  --accent-subtle: #13293d;
  --accent-ring: rgba(56, 139, 253, 0.3);

  --success-fg: #3fb950;
  --success-subtle: #12261e;
  --success-muted: #1f4d2c;
  --attention-fg: #d29922;
  --attention-subtle: #2e2410;
  --attention-muted: #5a4415;
  --done-fg: #a371f7;
  --done-subtle: #241a3a;
  --done-muted: #432d6b;
  --danger-fg: #f85149;
  --danger-subtle: #2e1518;
  --danger-muted: #5c2227;

  --header-bg: rgba(13, 17, 23, 0.86);
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.4);
  --shadow-md: 0 3px 8px rgba(0, 0, 0, 0.5), 0 1px 2px rgba(0, 0, 0, 0.3);

  --tint-bg: #12212e;
  --tint-strong: #1c3a52;
  --bg-glass: rgba(22, 27, 34, 0.94);
  --glow-accent: rgba(47, 129, 247, 0.14);
  --glow-purple: rgba(130, 80, 223, 0.1);
  --selection-bg: rgba(56, 139, 253, 0.4);
}
```

- [ ] **Step 4: 替换组件中的硬编码颜色**

| 文件 | 替换 |
| --- | --- |
| `src/components/ProfileCard.vue` | `#d8eefb` → `var(--tint-strong)` |
| `src/components/ProjectCard.vue` | `#f4fafe` → `var(--tint-bg)` |
| `src/components/MiniPlayer.vue` | `background: rgba(255, 255, 255, 0.94);` → `background: var(--bg-glass);` |
| `src/views/AboutView.vue` | `#f5fbfe` → `var(--tint-bg)`；`#ddf1fb` → `var(--tint-strong)`；`.now-card p` 的 `color: #0b4f75` → `color: var(--accent-fg)` |
| `src/views/ContactView.vue` | `#f5fbfe`、`#f7fbfe` → `var(--tint-bg)` |
| `src/views/HomeView.vue` | `#f0f9fe`、`#f5fbfe` → `var(--tint-bg)` |
| `src/views/InterestsView.vue` | `#f5fbfe` → `var(--tint-bg)` |
| `src/views/NotFoundView.vue` | `#f5fbfe` → `var(--tint-bg)` |
| `src/views/ProjectDetailView.vue` | `#d8eefb` → `var(--tint-strong)`；`#f7fbfe` → `var(--tint-bg)` |
| `src/views/WorksView.vue` | `#f4fafe` → `var(--tint-bg)` |

深色遮罩类（灯箱 `rgba(...) 0.82`、图片上的 `#ffffff` 文字、按钮白字等）保持不变。

- [ ] **Step 5: 运行测试确认通过**

Run: `npm test`
Expected: 全部 PASS

- [ ] **Step 6: 提交**

```bash
git add src/assets/main.css src/components/ProfileCard.vue src/components/ProjectCard.vue src/components/MiniPlayer.vue src/views tests/unit/theme.spec.js
git commit -m "feat: 新增深色主题变量并收敛硬编码颜色"
```

---

### Task 6: `index.html` 首屏前预设主题

**Files:**
- Modify: `index.html`
- Test: `tests/unit/theme.spec.js`（追加用例）

**Interfaces:**
- Consumes: `localStorage` 键 `yok-theme`（任务 3）
- Produces: 渲染前设置 `document.documentElement.dataset.theme`；`<meta name="color-scheme" content="light dark" />`

- [ ] **Step 1: 写失败测试**

在 `tests/unit/theme.spec.js` 的 `describe('深色主题样式', ...)` 内追加：

```js
it('index.html 在渲染前设置主题并声明 color-scheme', () => {
  const html = readFileSync('index.html', 'utf8')
  expect(html).toContain('content="light dark"')
  expect(html).toContain('yok-theme')
  expect(html.indexOf('yok-theme')).toBeLessThan(html.indexOf('<div id="app">'))
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run tests/unit/theme.spec.js`
Expected: 新用例 FAIL

- [ ] **Step 3: 实现 `index.html`**

1. `<meta name="color-scheme" content="light" />` 改为 `<meta name="color-scheme" content="light dark" />`
2. 在 `<meta name="theme-color" ...>` 之后、`</head>` 之前插入同步内联脚本：

```html
    <script>
      (function () {
        try {
          var stored = localStorage.getItem('yok-theme')
          var theme =
            stored === 'light' || stored === 'dark'
              ? stored
              : window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
                ? 'dark'
                : 'light'
          document.documentElement.dataset.theme = theme
        } catch (error) {}
      })()
    </script>
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npm test`
Expected: 全部 PASS

- [ ] **Step 5: 提交**

```bash
git add index.html tests/unit/theme.spec.js
git commit -m "feat: 首屏渲染前预设主题避免闪烁"
```

---

### Task 7: 更新 README

**Files:**
- Modify: `README.md`（「主要功能」约 33-41 行、「测试」约 167-173 行）

**Interfaces:**
- Consumes: 无
- Produces: 无

- [ ] **Step 1: 更新「主要功能」**

- 「首页快捷搜索」条目改为：「本地检索项目、站点、文章、页面、动态与日志，支持 `↑ / ↓` 选择、`Enter` 打开、`Esc` 清空、`/` 快速聚焦。」
- 新增一条：「**暗色模式**：默认跟随系统深浅色，顶栏右侧按钮可手动切换（浅色 / 深色）并记住选择。」

- [ ] **Step 2: 更新「测试」段落**

Run: `npm test`，查看输出的实际测试总数，把 README 中「当前共 N 项单元测试」的 N 改成实际数量，并在覆盖列表里补上「主题切换、深色变量、搜索动态与日志、路由按需加载」。

- [ ] **Step 3: 最终验证**

Run: `npm test && npm run build`
Expected: 全部 PASS，构建成功

- [ ] **Step 4: 提交**

```bash
git add README.md
git commit -m "docs: 更新 README 功能与测试说明"
```
