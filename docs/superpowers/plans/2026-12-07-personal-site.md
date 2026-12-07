# 个人网站（Vue3）实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 用 Vue3 构建一个纯前端、可长期维护的个人主页：GitHub 资料页式首页、关于/作品/项目详情/联系/工具/喜好页面，所有内容由数据文件驱动。

**Architecture:** Vite + Vue3 单页应用；`vue-router` 提供 7 个页面与 404；首页左侧 `ProfileCard`、右侧 `ProjectCard` 网格；全部样式手写（CSS 变量集中在 `src/assets/main.css`），不引入 UI 库；内容集中在 `src/data/`，组件只读数据。

**Tech Stack:** Vue 3.5、Vite 8、Vue Router 4、Vitest + @vue/test-utils + jsdom。不使用 Element Plus 与 Pinia。

**Spec:** `docs/superpowers/specs/2026-12-07-personal-site-design.md`

## Global Constraints

- 纯前端：无后端、无登录、无账号、无跨设备同步。
- 不引入 Element Plus、Pinia、图标库；图标使用内联 SVG。
- 所有可替换文案放在 `src/data/*.js`；组件不写死内容。
- 导航顺序固定：首页 / 关于 / 博客↗ / 作品 / 联系 / 工具 / 喜好；顶栏无 logo、无品牌字样；右侧「简介下载」。
- 博客为外链 CSDN，新标签页，`rel="noopener noreferrer"`。
- 不做贡献热力图、动态流、搜索、深色模式、评论、站内博客。
- 视觉令牌：背景 `#ffffff`；正文 `#111827`；次级文字 `#6b7280`；装饰色 `#9ca3af`（不用于文字）；分隔线 `#e5e7eb`；点缀色 `#2563eb`；悬停边框 `#93c5fd`；卡片圆角 `8px`；按钮圆角 `6px`；内容宽度 `1120px`；导航高 `56px`；左栏宽 `260px`；正文基准 `14px`；断点 `820px`。
- 文字对比度满足 WCAG AA；`#9ca3af` 只用于图标与装饰点。
- ≤820px：单栏；头像 `84px`；顶部「简介下载」隐藏，下载入口只在关于页底部。
- 首页展示前 4 个项目；`/works` 展示全部。
- 占位文案统一使用「（……占位）」，便于搜索替换。
- 路由使用 `createWebHistory`，切换后回到页面顶部；部署到无 SPA 回退的托管时需要 404 回退。
- 提交信息使用 `feat: 中文描述` / `test: 中文描述` 格式。

## Review Focus

以下五类情况规格没有逐条写测试，但最容易被真实数据打破，必须由对应任务的测试钉住：

1. 访问不存在的项目 slug（如 `/works/nope`）应显示 404，而不是空白页或报错。—— Task 6
2. 所有外链（CSDN、GitHub、工具）必须新标签页打开且带 `rel="noopener noreferrer"`。—— Task 3、Task 8
3. 头像为空字符串或图片加载失败时，应回退到首字母，不能出现破图。—— Task 4
4. 工具或喜好数据中出现空分组时，不应渲染空标题。—— Task 8
5. 项目详情的 `links.github` / `links.demo` 为空时，不应渲染空按钮。—— Task 6

---

## 文件结构

```
src/
  assets/main.css
  components/AppHeader.vue
  components/AppFooter.vue
  components/ProfileCard.vue
  components/ProjectCard.vue
  data/about.js
  data/contact.js
  data/interests.js
  data/profile.js
  data/projects.js
  data/tools.js
  router/index.js
  views/AboutView.vue
  views/ContactView.vue
  views/HomeView.vue
  views/InterestsView.vue
  views/NotFoundView.vue
  views/ProjectDetailView.vue
  views/ToolsView.vue
  views/WorksView.vue
  App.vue
  main.js
index.html
public/resume.pdf
scripts/make-placeholder-resume.mjs
tests/unit/*.spec.js
vitest.config.js
```

删除：`src/style.css`、`src/stores/index.js`。

---

### Task 1: 测试环境与数据层

**Files:**
- Create: `vitest.config.js`、`src/data/profile.js`、`src/data/projects.js`、`src/data/tools.js`、`src/data/interests.js`、`src/data/about.js`、`src/data/contact.js`、`tests/unit/data.spec.js`
- Modify: `package.json`

**Interfaces:**
- Produces: `profile`（对象）、`projects`（数组）、`getProjectBySlug(slug: string) -> project | undefined`、`toolGroups`（数组）、`interests`（数组）、`about`（对象）、`contact`（对象）。

- [ ] **Step 1: 安装测试依赖**

Run: `npm install -D vitest @vue/test-utils jsdom`

若 npm 报告与 Vite 8 的 peer 版本冲突，安装当前最新版 Vitest（它可能与项目 Vite 版本不同）；不要用 `--legacy-peer-deps` 绕过，也不要跳过测试。

- [ ] **Step 2: 添加测试脚本**

在 `package.json` 的 `scripts` 中加入：

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 3: 创建 `vitest.config.js`**

```js
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.spec.js'],
  },
})
```

- [ ] **Step 4: 写失败测试 `tests/unit/data.spec.js`**

```js
import { describe, it, expect } from 'vitest'
import { profile } from '../../src/data/profile.js'
import { projects, getProjectBySlug } from '../../src/data/projects.js'
import { toolGroups } from '../../src/data/tools.js'
import { interests } from '../../src/data/interests.js'
import { about } from '../../src/data/about.js'
import { contact } from '../../src/data/contact.js'

describe('数据层', () => {
  it('profile 包含必要字段', () => {
    expect(profile.name).toContain('占位')
    expect(profile.email).toContain('@')
    expect(profile.csdn).toMatch(/^https:\/\//)
    expect(profile.resumeUrl).toBe('/resume.pdf')
  })

  it('projects 有 4 条、slug 唯一且字段完整', () => {
    expect(projects).toHaveLength(4)
    expect(new Set(projects.map((p) => p.slug)).size).toBe(4)
    for (const p of projects) {
      expect(p).toMatchObject({
        slug: expect.any(String),
        name: expect.any(String),
        summary: expect.any(String),
        description: expect.any(String),
        language: expect.any(String),
        tags: expect.any(Array),
        links: expect.any(Object),
      })
    }
  })

  it('getProjectBySlug 能命中，也能返回 undefined', () => {
    expect(getProjectBySlug('ai-knowledge-base')?.name).toBe('AI 知识库问答')
    expect(getProjectBySlug('nope')).toBeUndefined()
  })

  it('工具条目都有 https 地址', () => {
    for (const group of toolGroups) {
      for (const item of group.items) {
        expect(item.url).toMatch(/^https:\/\//)
      }
    }
  })

  it('关于与联系内容可替换', () => {
    expect(about.intro.length).toBeGreaterThan(0)
    expect(about.skills.length).toBeGreaterThan(0)
    expect(about.now).toContain('占位')
    expect(contact.intro).toContain('占位')
    expect(contact.wechat).toContain('占位')
  })

  it('喜好按分组组织', () => {
    expect(interests.map((g) => g.group)).toEqual(['书', '电影', '音乐', '游戏'])
  })
})
```

- [ ] **Step 5: 运行测试确认失败**

Run: `npm test -- tests/unit/data.spec.js`
Expected: FAIL，提示无法解析 `src/data/*.js`。

- [ ] **Step 6: 实现数据文件**

`src/data/profile.js`：

```js
export const profile = {
  name: 'YOK（占位）',
  handle: 'yok',
  initials: 'YK',
  avatar: '',
  bio: '全栈开发 · AI 应用方向。写代码，也写字。这里放我的项目、常用工具和一些正在折腾的东西。',
  location: '城市占位',
  website: 'https://yok.dev',
  email: 'you@example.com',
  github: 'https://github.com/your-name',
  csdn: 'https://blog.csdn.net/your-id',
  resumeUrl: '/resume.pdf',
}
```

`src/data/projects.js`（四条项目，字段必须一致；`links` 占位为空字符串）：

```js
export const projects = [
  {
    slug: 'ai-knowledge-base',
    name: 'AI 知识库问答',
    summary: '基于 RAG 的文档问答应用，支持多格式上传、引用溯源与流式回答。',
    description: '（项目简介占位）',
    role: '（我负责的部分占位）',
    highlights: ['（技术要点占位）'],
    language: 'Vue3',
    languageColor: '#41b883',
    tags: ['FastAPI', 'RAG'],
    cover: '',
    year: '2026',
    links: { github: '', demo: '' },
  },
  {
    slug: 'fullstack-admin',
    name: '全栈管理后台',
    summary: '权限体系、图表看板与自动化报表，前后端一体的管理后台。',
    description: '（项目简介占位）',
    role: '（我负责的部分占位）',
    highlights: ['（技术要点占位）'],
    language: 'TypeScript',
    languageColor: '#3178c6',
    tags: ['Node.js', 'MySQL'],
    cover: '',
    year: '2026',
    links: { github: '', demo: '' },
  },
  {
    slug: 'dev-toolbox',
    name: '效率工具库',
    summary: '日常开发小工具集合：JSON 格式化、时间戳、编码转换等。',
    description: '（项目简介占位）',
    role: '（我负责的部分占位）',
    highlights: ['（技术要点占位）'],
    language: 'TypeScript',
    languageColor: '#3178c6',
    tags: ['Vite', 'Vue3'],
    cover: '',
    year: '2026',
    links: { github: '', demo: '' },
  },
  {
    slug: 'mini-agent',
    name: '轻量 AI Agent',
    summary: '练习用的 Agent 实验框架，聚焦工具调用与多步任务编排。',
    description: '（项目简介占位）',
    role: '（我负责的部分占位）',
    highlights: ['（技术要点占位）'],
    language: 'Python',
    languageColor: '#3572A5',
    tags: ['LLM', 'Tool Use'],
    cover: '',
    year: '2026',
    links: { github: '', demo: '' },
  },
]

export function getProjectBySlug(slug) {
  return projects.find((p) => p.slug === slug)
}
```

`src/data/tools.js`：四个分组（开发 / AI / 学习 / 设计），每项 `{ name, desc, url }`，URL 使用真实且稳定的站点，例如 GitHub、MDN、VS Code、Claude、CSDN、阮一峰、Figma。

`src/data/interests.js`：按「书 / 电影 / 音乐 / 游戏」四组，每组放一条「（……占位）」条目。

`src/data/about.js` 与 `src/data/contact.js`：按设计文档 §8.5、§8.6 的结构实现，文案使用占位。

- [ ] **Step 7: 再运行测试**

Run: `npm test -- tests/unit/data.spec.js`
Expected: PASS（6 个测试全部通过）。

- [ ] **Step 8: 提交**

```bash
git add package.json package-lock.json vitest.config.js src/data tests/unit/data.spec.js
git commit -m "feat: 添加站点数据层与测试环境"
```

---

### Task 2: 应用外壳、路由与 404

**Files:**
- Create: `src/router/index.js`、`src/assets/main.css`、`src/views/` 下 8 个视图、`tests/unit/app.spec.js`
- Modify: `src/App.vue`、`src/main.js`、`index.html`
- Delete: `src/style.css`、`src/stores/index.js`

**Interfaces:**
- Produces: `routes`（路由数组）、`createAppRouter(history?) -> Router`；各视图组件默认导出。
- 后续任务替换视图内部实现，但路径与组件名不变。

- [ ] **Step 1: 写失败测试 `tests/unit/app.spec.js`**

```js
import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import { routes, createAppRouter } from '../../src/router/index.js'
import App from '../../src/App.vue'
import NotFoundView from '../../src/views/NotFoundView.vue'

describe('应用外壳与路由', () => {
  it('路由表与设计一致', () => {
    expect(routes.map((r) => r.path)).toEqual([
      '/', '/about', '/works', '/works/:slug', '/contact', '/tools', '/interests', '/:pathMatch(.*)*',
    ])
  })

  it('未知路径进入 not-found', async () => {
    const router = createAppRouter(createMemoryHistory())
    await router.push('/does-not-exist')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('not-found')
  })

  it('App 渲染 main 地标', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })
    expect(wrapper.find('main').exists()).toBe(true)
  })

  it('404 页面有提示和返回首页链接', () => {
    const wrapper = mount(NotFoundView, { global: { stubs: { RouterLink: RouterLinkStub } } })
    expect(wrapper.text()).toContain('404')
    expect(wrapper.get('a').attributes('href')).toBe('/')
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/unit/app.spec.js`
Expected: FAIL，提示无法解析 `src/router/index.js`。

- [ ] **Step 3: 实现 `src/router/index.js`**

```js
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import AboutView from '../views/AboutView.vue'
import WorksView from '../views/WorksView.vue'
import ProjectDetailView from '../views/ProjectDetailView.vue'
import ContactView from '../views/ContactView.vue'
import ToolsView from '../views/ToolsView.vue'
import InterestsView from '../views/InterestsView.vue'
import NotFoundView from '../views/NotFoundView.vue'

export const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/about', name: 'about', component: AboutView },
  { path: '/works', name: 'works', component: WorksView },
  { path: '/works/:slug', name: 'project', component: ProjectDetailView, props: true },
  { path: '/contact', name: 'contact', component: ContactView },
  { path: '/tools', name: 'tools', component: ToolsView },
  { path: '/interests', name: 'interests', component: InterestsView },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
]

export function createAppRouter(history = createWebHistory()) {
  return createRouter({ history, routes, scrollBehavior: () => ({ top: 0 }) })
}
```

- [ ] **Step 4: 创建视图占位**

除 `NotFoundView` 外，7 个视图先用最小占位（如 `<template><section class="page"><h1>关于</h1></section></template>`），后续任务替换内部实现。`NotFoundView` 实现：

```vue
<template>
  <section class="page not-found">
    <h1>404</h1>
    <p>页面不存在或已被移动。</p>
    <RouterLink to="/">返回首页</RouterLink>
  </section>
</template>
```

- [ ] **Step 5: 实现 `src/assets/main.css`**

至少包含：

```css
:root {
  --bg: #ffffff;
  --text: #111827;
  --muted: #6b7280;
  --decorative: #9ca3af;
  --border: #e5e7eb;
  --soft: #f9fafb;
  --accent: #2563eb;
  --accent-soft: #93c5fd;
  --radius-card: 8px;
  --radius-button: 6px;
  --content: 1120px;
  --header-h: 56px;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  background: var(--bg);
  color: var(--text);
  font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;
}
a { color: inherit; text-decoration: none; }
.container { width: 100%; max-width: var(--content); margin: 0 auto; padding: 0 24px; }
.page { padding: 32px 0 48px; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition: none !important; animation: none !important; }
}
```

- [ ] **Step 6: 重写 `src/App.vue` 与 `src/main.js`**

`App.vue` 此时只保留 `<main class="page-main"><RouterView /></main>`，Task 3 再加入 header/footer。`main.js`：

```js
import { createApp } from 'vue'
import './assets/main.css'
import App from './App.vue'
import { createAppRouter } from './router/index.js'

createApp(App).use(createAppRouter()).mount('#app')
```

- [ ] **Step 7: 更新 `index.html` 并删除旧文件**

`index.html`：`<html lang="zh-CN">`，标题改为「YOK · 个人主页（占位）」，补一个占位 `meta name="description"`。删除 `src/style.css`、`src/stores/index.js`。

- [ ] **Step 8: 运行测试**

Run: `npm test -- tests/unit/app.spec.js`
Expected: PASS（4 个测试）。

- [ ] **Step 9: 提交**

```bash
git add src index.html vitest.config.js tests/unit/app.spec.js
git commit -m "feat: 搭建应用外壳、路由与 404 页面"
```

---

### Task 3: 顶部导航与页脚

**Files:**
- Create: `src/components/AppHeader.vue`、`src/components/AppFooter.vue`、`tests/unit/header-footer.spec.js`
- Modify: `src/App.vue`

**Interfaces:**
- `AppHeader` 无 props，内部读取 `profile`。
- `AppFooter` 无 props。
- 导航项顺序与 class：`.site-nav a`；下载链接 `.gh-download`。

- [ ] **Step 1: 写失败测试 `tests/unit/header-footer.spec.js`**

```js
import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import AppHeader from '../../src/components/AppHeader.vue'
import AppFooter from '../../src/components/AppFooter.vue'
import { routes } from '../../src/router/index.js'
import { profile } from '../../src/data/profile.js'

describe('顶部导航', () => {
  it('导航项顺序正确', () => {
    const wrapper = mount(AppHeader, { global: { stubs: { RouterLink: RouterLinkStub } } })
    const labels = wrapper.findAll('.site-nav a').map((a) => a.text().replace('↗', '').trim())
    expect(labels).toEqual(['首页', '关于', '博客', '作品', '联系', '工具', '喜好'])
  })

  it('博客外链新标签页打开', () => {
    const wrapper = mount(AppHeader, { global: { stubs: { RouterLink: RouterLinkStub } } })
    const blog = wrapper.findAll('.site-nav a').find((a) => a.text().includes('博客'))
    expect(blog.attributes('href')).toBe(profile.csdn)
    expect(blog.attributes('target')).toBe('_blank')
    expect(blog.attributes('rel')).toBe('noopener noreferrer')
  })

  it('简介下载指向 resume.pdf', () => {
    const wrapper = mount(AppHeader, { global: { stubs: { RouterLink: RouterLinkStub } } })
    const download = wrapper.get('.gh-download')
    expect(download.attributes('href')).toBe('/resume.pdf')
    expect(download.attributes('download')).toBeDefined()
  })

  it('当前路由带 aria-current', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/about')
    await router.isReady()
    const wrapper = mount(AppHeader, { global: { plugins: [router] } })
    expect(wrapper.get('a[href="/about"]').attributes('aria-current')).toBe('page')
  })
})

describe('页脚', () => {
  it('包含版权和三个链接', () => {
    const wrapper = mount(AppFooter)
    expect(wrapper.text()).toContain('2026')
    expect(wrapper.findAll('a')).toHaveLength(3)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/unit/header-footer.spec.js`
Expected: FAIL，组件不存在。

- [ ] **Step 3: 实现 `AppHeader.vue`**

结构：`<header class="site-header"><nav class="site-nav">…</nav><a class="gh-download" :href="profile.resumeUrl" download>…</a></header>`。导航数据：

```js
const nav = [
  { label: '首页', to: '/' },
  { label: '关于', to: '/about' },
  { label: '博客', href: profile.csdn, external: true },
  { label: '作品', to: '/works' },
  { label: '联系', to: '/contact' },
  { label: '工具', to: '/tools' },
  { label: '喜好', to: '/interests' },
]
```

内部项使用 `RouterLink`，外部项使用 `<a target="_blank" rel="noopener noreferrer">`。样式：白底、底部 1px 分隔线、高 56px、激活项底部 2px 蓝线（依赖 `RouterLink` 的 `router-link-active` / `aria-current`）。≤820px 导航换行，`.gh-download { display: none; }`。

- [ ] **Step 4: 实现 `AppFooter.vue`**

版权「© 2026 YOK」、GitHub / CSDN / 关于本站三个链接、右侧「用 Vue3 搭建」。外链带 `target="_blank" rel="noopener noreferrer"`。

- [ ] **Step 5: 更新 `src/App.vue`**

```vue
<script setup>
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'
</script>

<template>
  <div class="app-shell">
    <AppHeader />
    <main class="page-main"><RouterView /></main>
    <AppFooter />
  </div>
</template>
```

- [ ] **Step 6: 运行测试**

Run: `npm test -- tests/unit/header-footer.spec.js`
Expected: PASS（5 个测试）。

- [ ] **Step 7: 提交**

```bash
git add src/components/AppHeader.vue src/components/AppFooter.vue src/App.vue tests/unit/header-footer.spec.js
git commit -m "feat: 添加顶部导航与页脚"
```

---

### Task 4: 个人信息卡与项目卡片

**Files:**
- Create: `src/components/ProfileCard.vue`、`src/components/ProjectCard.vue`、`tests/unit/cards.spec.js`

**Interfaces:**
- `ProfileCard`：props `{ profile: Object, required }`；头像元素 `.avatar`（无图时为文本首字母）。
- `ProjectCard`：props `{ project: Object, required }`；根元素是 `RouterLink`，目标是 `/works/${project.slug}`。

- [ ] **Step 1: 写失败测试 `tests/unit/cards.spec.js`**

```js
import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import ProfileCard from '../../src/components/ProfileCard.vue'
import ProjectCard from '../../src/components/ProjectCard.vue'
import { projects } from '../../src/data/projects.js'

const fixture = {
  name: 'YOK（占位）', handle: 'yok', initials: 'YK', avatar: '',
  bio: '简介占位', location: '城市占位', website: 'https://yok.dev',
  email: 'you@example.com', csdn: 'https://blog.csdn.net/your-id',
}

describe('个人信息卡', () => {
  it('渲染姓名、简介与元信息', () => {
    const wrapper = mount(ProfileCard, { props: { profile: fixture } })
    expect(wrapper.text()).toContain('YOK（占位）')
    expect(wrapper.text()).toContain('简介占位')
    expect(wrapper.text()).toContain('城市占位')
    expect(wrapper.get('a[href="mailto:you@example.com"]').exists()).toBe(true)
    expect(wrapper.get(`a[href="${fixture.csdn}"]`).attributes('target')).toBe('_blank')
  })

  it('无头像时回退到首字母', () => {
    const wrapper = mount(ProfileCard, { props: { profile: fixture } })
    expect(wrapper.get('.avatar').text()).toBe('YK')
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('图片加载失败时回退到首字母', async () => {
    const wrapper = mount(ProfileCard, { props: { profile: { ...fixture, avatar: '/broken.png' } } })
    await wrapper.get('img').trigger('error')
    expect(wrapper.get('.avatar').text()).toBe('YK')
  })
})

describe('项目卡片', () => {
  it('渲染名称、短名、简介、语言与标签', () => {
    const wrapper = mount(ProjectCard, {
      props: { project: projects[0] },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })
    expect(wrapper.text()).toContain('AI 知识库问答')
    expect(wrapper.text()).toContain('ai-knowledge-base')
    expect(wrapper.text()).toContain('Vue3')
    expect(wrapper.text()).toContain('FastAPI')
  })

  it('链接到项目详情路由', () => {
    const wrapper = mount(ProjectCard, {
      props: { project: projects[0] },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })
    expect(wrapper.getComponent(RouterLinkStub).props('to')).toBe('/works/ai-knowledge-base')
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/unit/cards.spec.js`
Expected: FAIL，组件不存在。

- [ ] **Step 3: 实现 `ProfileCard.vue`**

头像逻辑：`const imgFailed = ref(false)`；`<img v-if="profile.avatar && !imgFailed" :src="profile.avatar" alt="" @error="imgFailed = true">`，否则渲染 `<span class="avatar">{{ profile.initials }}</span>`。元信息四行：城市、网站、邮箱（`mailto:`）、CSDN（外链）。底部「联系我」跳 `/contact`。

- [ ] **Step 4: 实现 `ProjectCard.vue`**

`<RouterLink class="repo" :to="\`/works/${project.slug}\`">` 内依次渲染：名称 + 短名、简介、语言圆点（`project.languageColor`）+ 标签。悬停上浮与箭头纯 CSS；不渲染星标与「公开」标记。

- [ ] **Step 5: 运行测试**

Run: `npm test -- tests/unit/cards.spec.js`
Expected: PASS（5 个测试）。

- [ ] **Step 6: 提交**

```bash
git add src/components/ProfileCard.vue src/components/ProjectCard.vue tests/unit/cards.spec.js
git commit -m "feat: 添加个人信息卡与项目卡片"
```

---

### Task 5: 首页

**Files:**
- Modify: `src/views/HomeView.vue`
- Create: `tests/unit/home.spec.js`

**Interfaces:**
- `HomeView` 无 props；内部使用 `profile`、`projects`、`ProfileCard`、`ProjectCard`。

- [ ] **Step 1: 写失败测试 `tests/unit/home.spec.js`**

```js
import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import HomeView from '../../src/views/HomeView.vue'
import ProfileCard from '../../src/components/ProfileCard.vue'
import ProjectCard from '../../src/components/ProjectCard.vue'
import { projects } from '../../src/data/projects.js'

it('渲染个人信息与前四个项目', () => {
  const wrapper = mount(HomeView, { global: { stubs: { RouterLink: RouterLinkStub } } })
  expect(wrapper.findComponent(ProfileCard).exists()).toBe(true)
  expect(wrapper.findAllComponents(ProjectCard)).toHaveLength(Math.min(4, projects.length))
  expect(wrapper.get('a[href="/works"]').text()).toContain('查看全部')
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/unit/home.spec.js`
Expected: FAIL，首页仍是占位。

- [ ] **Step 3: 实现 `HomeView.vue`**

双栏布局：左 `<ProfileCard :profile="profile" />`，右「项目」标题 + `<RouterLink to="/works">查看全部 →</RouterLink>` + 卡片网格（前 4 条）。桌面 `grid-template-columns: 260px minmax(0, 1fr)`、间距 40px；≤820px 单栏。

- [ ] **Step 4: 运行测试**

Run: `npm test -- tests/unit/home.spec.js`
Expected: PASS。

- [ ] **Step 5: 提交**

```bash
git add src/views/HomeView.vue tests/unit/home.spec.js
git commit -m "feat: 实现 GitHub 资料页式首页"
```

---

### Task 6: 作品列表与项目详情

**Files:**
- Modify: `src/views/WorksView.vue`、`src/views/ProjectDetailView.vue`
- Create: `tests/unit/works-detail.spec.js`

**Interfaces:**
- `WorksView` 无 props，列出全部 `projects`。
- `ProjectDetailView` props `{ slug: String, required }`（路由 `props: true`）；用 `getProjectBySlug(slug)` 查询。

- [ ] **Step 1: 写失败测试 `tests/unit/works-detail.spec.js`**

```js
import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import WorksView from '../../src/views/WorksView.vue'
import ProjectDetailView from '../../src/views/ProjectDetailView.vue'
import ProjectCard from '../../src/components/ProjectCard.vue'
import { projects } from '../../src/data/projects.js'

const stubs = { RouterLink: RouterLinkStub }

describe('作品列表', () => {
  it('列出全部项目', () => {
    const wrapper = mount(WorksView, { global: { stubs } })
    expect(wrapper.findAllComponents(ProjectCard)).toHaveLength(projects.length)
  })
})

describe('项目详情', () => {
  it('渲染项目内容', () => {
    const wrapper = mount(ProjectDetailView, { props: { slug: 'ai-knowledge-base' }, global: { stubs } })
    expect(wrapper.text()).toContain('AI 知识库问答')
    expect(wrapper.text()).toContain('Vue3')
    expect(wrapper.text()).toContain('FastAPI')
  })

  it('未知 slug 显示 404', () => {
    const wrapper = mount(ProjectDetailView, { props: { slug: 'nope' }, global: { stubs } })
    expect(wrapper.text()).toContain('404')
  })

  it('空外链不渲染按钮', () => {
    const wrapper = mount(ProjectDetailView, { props: { slug: 'ai-knowledge-base' }, global: { stubs } })
    expect(wrapper.findAll('a[target="_blank"]')).toHaveLength(0)
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/unit/works-detail.spec.js`
Expected: FAIL，页面仍是占位。

- [ ] **Step 3: 实现 `WorksView.vue`**

标题「作品」+ 一句说明 + 全部项目卡片网格（2 列 / ≤820px 1 列）。

- [ ] **Step 4: 实现 `ProjectDetailView.vue`**

`const project = computed(() => getProjectBySlug(props.slug))`。无项目时渲染 `<NotFoundView />`。有项目时渲染：返回作品链接、「名称 + 短名 + 年份」、简介、技术标签、封面占位块（`project.cover` 为空时显示浅灰占位）、「项目简介」「我做了什么」「技术要点」三段、以及条件外链：

```vue
<a v-if="project.links.github" :href="project.links.github" target="_blank" rel="noopener noreferrer">GitHub</a>
<a v-if="project.links.demo" :href="project.links.demo" target="_blank" rel="noopener noreferrer">在线演示</a>
```

- [ ] **Step 5: 运行测试**

Run: `npm test -- tests/unit/works-detail.spec.js`
Expected: PASS（4 个测试）。

- [ ] **Step 6: 提交**

```bash
git add src/views/WorksView.vue src/views/ProjectDetailView.vue tests/unit/works-detail.spec.js
git commit -m "feat: 添加作品列表与项目详情页"
```

---

### Task 7: 关于与联系页

**Files:**
- Modify: `src/views/AboutView.vue`、`src/views/ContactView.vue`
- Create: `tests/unit/about-contact.spec.js`

**Interfaces:**
- 两个视图无 props；分别读取 `about`、`contact`、`profile`。

- [ ] **Step 1: 写失败测试 `tests/unit/about-contact.spec.js`**

```js
import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import AboutView from '../../src/views/AboutView.vue'
import ContactView from '../../src/views/ContactView.vue'
import { about } from '../../src/data/about.js'
import { profile } from '../../src/data/profile.js'

afterEach(() => vi.useRealTimers())

describe('关于页', () => {
  it('渲染简介、技能与现在', () => {
    const wrapper = mount(AboutView)
    expect(wrapper.text()).toContain(about.now)
    expect(wrapper.text()).toContain(about.skills[0].group)
    expect(wrapper.text()).toContain(about.timeline[0].title)
  })

  it('提供简介下载入口', () => {
    const wrapper = mount(AboutView)
    expect(wrapper.get('a[download]').attributes('href')).toBe('/resume.pdf')
  })
})

describe('联系页', () => {
  it('渲染联系方式', () => {
    const wrapper = mount(ContactView)
    expect(wrapper.get(`a[href="mailto:${profile.email}"]`).exists()).toBe(true)
    expect(wrapper.get(`a[href="${profile.github}"]`).attributes('target')).toBe('_blank')
  })

  it('复制邮箱后短暂显示已复制', async () => {
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    vi.useFakeTimers()
    const wrapper = mount(ContactView)
    await wrapper.get('.copy-email').trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith(profile.email)
    expect(wrapper.get('.copy-email').text()).toContain('已复制')
    vi.advanceTimersByTime(2000)
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.copy-email').text()).toContain('复制邮箱')
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/unit/about-contact.spec.js`
Expected: FAIL，页面仍是占位。

- [ ] **Step 3: 实现 `AboutView.vue`**

渲染 `about.intro` 段落、`about.skills` 分组标签、`about.timeline` 时间线、`about.now`；页尾 `<a :href="profile.resumeUrl" download>简介下载</a>`。

- [ ] **Step 4: 实现 `ContactView.vue`**

渲染 `contact.intro`、邮箱复制按钮 `.copy-email`（点击 `navigator.clipboard.writeText(profile.email)`，文案 2 秒内显示「已复制」后恢复「复制邮箱」）、GitHub / CSDN 外链、`contact.wechat` 占位。

- [ ] **Step 5: 运行测试**

Run: `npm test -- tests/unit/about-contact.spec.js`
Expected: PASS（4 个测试）。

- [ ] **Step 6: 提交**

```bash
git add src/views/AboutView.vue src/views/ContactView.vue tests/unit/about-contact.spec.js
git commit -m "feat: 添加关于页与联系页"
```

---

### Task 8: 工具页与喜好页

**Files:**
- Modify: `src/views/ToolsView.vue`、`src/views/InterestsView.vue`
- Create: `tests/unit/tools-interests.spec.js`

**Interfaces:**
- `ToolsView`：props `{ groups: Array, default: () => toolGroups }`。
- `InterestsView`：props `{ groups: Array, default: () => interests }`。

- [ ] **Step 1: 写失败测试 `tests/unit/tools-interests.spec.js`**

```js
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ToolsView from '../../src/views/ToolsView.vue'
import InterestsView from '../../src/views/InterestsView.vue'
import { toolGroups } from '../../src/data/tools.js'

describe('工具页', () => {
  it('渲染分组与外链，外链安全属性正确', () => {
    const wrapper = mount(ToolsView)
    expect(wrapper.text()).toContain(toolGroups[0].name)
    const links = wrapper.findAll('a[target="_blank"]')
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link.attributes('rel')).toBe('noopener noreferrer')
    }
  })

  it('跳过空分组', () => {
    const wrapper = mount(ToolsView, {
      props: {
        groups: [
          { name: '空分组', items: [] },
          { name: '有内容', items: [{ name: 'A', desc: '说明', url: 'https://a.dev' }] },
        ],
      },
    })
    expect(wrapper.text()).not.toContain('空分组')
    expect(wrapper.text()).toContain('有内容')
  })
})

describe('喜好页', () => {
  it('渲染分组，跳过空分组', () => {
    const wrapper = mount(InterestsView, {
      props: {
        groups: [
          { group: '空', items: [] },
          { group: '书', items: [{ title: '书名', note: '一句话' }] },
        ],
      },
    })
    expect(wrapper.text()).not.toContain('空')
    expect(wrapper.text()).toContain('书名')
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npm test -- tests/unit/tools-interests.spec.js`
Expected: FAIL，页面仍是占位。

- [ ] **Step 3: 实现 `ToolsView.vue`**

`const visibleGroups = computed(() => props.groups.filter((g) => g.items.length > 0))`；每组标题 + 条目卡片（名称、说明、外链图标），整条为 `<a target="_blank" rel="noopener noreferrer">`。

- [ ] **Step 4: 实现 `InterestsView.vue`**

同样过滤空分组，渲染「组名 + 条目（标题、一句话）」，纯静态展示。

- [ ] **Step 5: 运行测试**

Run: `npm test -- tests/unit/tools-interests.spec.js`
Expected: PASS（3 个测试）。

- [ ] **Step 6: 提交**

```bash
git add src/views/ToolsView.vue src/views/InterestsView.vue tests/unit/tools-interests.spec.js
git commit -m "feat: 添加工具页与喜好页"
```

---

### Task 9: 占位简历、全量测试与构建验收

**Files:**
- Create: `scripts/make-placeholder-resume.mjs`、`public/resume.pdf`
- 可能微调：各组件样式（不改变结构与接口）

**Interfaces:**
- `public/resume.pdf` 可被浏览器打开；`/resume.pdf` 返回 200。

- [ ] **Step 1: 创建占位 PDF 生成脚本**

`scripts/make-placeholder-resume.mjs`：

```js
import { mkdirSync, writeFileSync } from 'node:fs'

const content = 'BT /F1 24 Tf 72 720 Td (Resume Placeholder) Tj ET'
const objects = [
  '<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
]

let pdf = '%PDF-1.4\n'
const offsets = [0]
objects.forEach((obj, i) => {
  offsets.push(pdf.length)
  pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`
})
const xref = pdf.length
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
for (let i = 1; i <= objects.length; i += 1) {
  pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`

mkdirSync('public', { recursive: true })
writeFileSync('public/resume.pdf', pdf)
```

- [ ] **Step 2: 生成并检查占位 PDF**

Run: `node scripts/make-placeholder-resume.mjs`
Run: `head -c 8 public/resume.pdf`
Expected: 输出 `%PDF-1.4`。

- [ ] **Step 3: 运行全部测试**

Run: `npm test`
Expected: 全部测试通过（data 6 + app 4 + header/footer 5 + cards 5 + home 1 + works/detail 4 + about/contact 4 + tools/interests 3 = 32）。

- [ ] **Step 4: 构建**

Run: `npm run build`
Expected: 构建成功，无报错。

- [ ] **Step 5: 手动验收**

Run: `npm run dev`，在浏览器逐项检查：

- `/`：左栏头像与信息、右侧 4 张项目卡片；卡片悬停上浮、点击进入详情；
- `/about`：简介、技能、时间线、现在；页尾下载可用；
- `/works`：全部 4 个项目；点击进入 `/works/ai-knowledge-base`；
- `/works/not-real`：显示 404；
- `/contact`：复制邮箱显示「已复制」并在 2 秒后恢复；
- `/tools`、`/interests`：分组与条目正常，外链新标签页打开；
- 顶部导航：顺序正确，当前页有蓝色激活线；博客新标签页打开 CSDN；「简介下载」可下载；
- 宽度 375px / 768px / 1280px：≤820px 单栏、导航换行、下载按钮隐藏；
- 键盘 Tab：能到达导航、卡片、按钮，焦点可见；
- 控制台无报错。

- [ ] **Step 6: 提交**

```bash
git add public/resume.pdf scripts/make-placeholder-resume.mjs
git commit -m "feat: 添加占位简历与构建验收"
```
