<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { profile } from '../data/profile.js'
import { projects } from '../data/projects.js'
import { toolGroups } from '../data/tools.js'
import { about } from '../data/about.js'
import { posts } from '../data/posts.js'
import { sortedUpdates } from '../data/updates.js'
import ProfileCard from '../components/ProfileCard.vue'
import ProjectCard from '../components/ProjectCard.vue'
import UpdateList from '../components/UpdateList.vue'

const featured = projects.slice(0, 4)
const recentUpdates = sortedUpdates.slice(0, 3)
const featuredTools = toolGroups.flatMap((group) => group.items).slice(0, 4)
const featuredSkills = about.skills
  .flatMap((group, column) => group.items.map((item, row) => ({ item, row, column })))
  .sort((a, b) => a.row - b.row || a.column - b.column)
  .slice(0, 6)
  .map((entry) => entry.item)

const pageEntries = [
  { title: '首页', subtitle: '回到首页', path: '/' },
  { title: '关于', subtitle: '个人简介、技能、经历与奖项', path: '/about' },
  { title: '作品', subtitle: '全部项目与作品列表', path: '/works' },
  { title: '联系', subtitle: '邮箱、电话 / 微信与社交链接', path: '/contact' },
  { title: '工具', subtitle: '常用网站与工具导航', path: '/tools' },
  { title: '喜好', subtitle: '音乐播放器、游戏与动漫', path: '/interests' },
  { title: '动态', subtitle: '站点与项目更新日志', path: '/updates' },
  { title: '博客', subtitle: 'CSDN 技术文章', url: profile.csdn, external: true },
]

const searchItems = computed(() => {
  const items = []

  for (const project of projects) {
    items.push({
      key: `project-${project.slug}`,
      type: '项目',
      title: project.name,
      subtitle: `${project.category} · ${project.summary}`,
      keywords: [
        project.name,
        project.slug,
        project.category,
        project.summary,
        ...(project.tags || []),
        ...(project.languages || []).map((language) => language.name),
      ]
        .join(' ')
        .toLowerCase(),
      to: { path: `/works/${project.slug}`, query: { from: '/' } },
      external: false,
    })
  }

  for (const group of toolGroups) {
    for (const item of group.items) {
      items.push({
        key: `tool-${group.name}-${item.name}`,
        type: '工具',
        title: item.name,
        subtitle: `${group.name} · ${item.desc}`,
        keywords: `${item.name} ${item.desc} ${group.name}`.toLowerCase(),
        url: item.url,
        external: true,
      })
    }
  }

  for (const post of posts) {
    items.push({
      key: `post-${post.title}`,
      type: '文章',
      title: post.title,
      subtitle: post.date,
      keywords: `${post.title} ${post.date}`.toLowerCase(),
      url: post.url,
      external: true,
    })
  }

  for (const page of pageEntries) {
    items.push({
      key: `page-${page.title}`,
      type: '页面',
      title: page.title,
      subtitle: page.subtitle,
      keywords: `${page.title} ${page.subtitle}`.toLowerCase(),
      ...(page.external
        ? { url: page.url, external: true }
        : { to: { path: page.path }, external: false }),
    })
  }

  return items
})

const query = ref('')
const activeIndex = ref(0)
const searchFocused = ref(false)
const searchRoot = ref(null)
const searchInput = ref(null)

const normalizedQuery = computed(() => query.value.trim().toLowerCase())
const results = computed(() => {
  const keyword = normalizedQuery.value
  if (!keyword) return []
  const tokens = keyword.split(/\s+/).filter(Boolean)
  return searchItems.value
    .filter((item) => tokens.every((token) => item.keywords.includes(token)))
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase().includes(keyword)) -
        Number(a.title.toLowerCase().includes(keyword)),
    )
    .slice(0, 8)
})
const showResults = computed(
  () => searchFocused.value && normalizedQuery.value.length > 0,
)

watch(normalizedQuery, () => {
  activeIndex.value = 0
})

function resultAttrs(item) {
  if (item.external) {
    return {
      href: item.url,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `${item.title}（在新标签页打开）`,
    }
  }
  return { to: item.to }
}

function moveActive(step) {
  const length = results.value.length
  if (!length) return
  activeIndex.value = (activeIndex.value + step + length) % length
}

function openActive() {
  const links = searchRoot.value?.querySelectorAll('.search-result')
  links?.[activeIndex.value]?.click()
}

function clearSearch() {
  query.value = ''
  activeIndex.value = 0
  searchFocused.value = false
}

function onResultClick() {
  query.value = ''
  activeIndex.value = 0
  searchFocused.value = false
}

function onDocumentPointerDown(event) {
  if (searchRoot.value && !searchRoot.value.contains(event.target)) {
    searchFocused.value = false
  }
}

function onGlobalKeydown(event) {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return
  const target = event.target
  const tag = target?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return
  event.preventDefault()
  searchInput.value?.focus()
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  window.addEventListener('keydown', onGlobalKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <div class="container home-layout">
    <aside class="home-side">
      <ProfileCard :profile="profile" />
      <div class="side-skills">
        <h2>技能</h2>
        <ul class="skill-line">
          <li v-for="item in featuredSkills" :key="item">{{ item }}</li>
        </ul>
      </div>
    </aside>

    <div class="home-main">
      <section ref="searchRoot" class="home-search" aria-label="快捷搜索">
        <div class="search-box">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" />
          </svg>
          <input
            ref="searchInput"
            v-model="query"
            class="search-input"
            type="search"
            placeholder="搜索项目、工具、文章或页面…"
            aria-label="快捷搜索"
            role="combobox"
            aria-autocomplete="list"
            :aria-expanded="showResults"
            aria-controls="home-search-results"
            autocomplete="off"
            @focus="searchFocused = true"
            @keydown.down.prevent="moveActive(1)"
            @keydown.up.prevent="moveActive(-1)"
            @keydown.enter.prevent="openActive"
            @keydown.esc.prevent="clearSearch"
          />
          <kbd v-if="!query" class="search-kbd" aria-hidden="true">/</kbd>
        </div>

        <div
          v-if="showResults"
          id="home-search-results"
          class="search-panel"
          role="listbox"
          aria-label="搜索结果"
        >
          <p v-if="!results.length" class="search-empty">
            没有找到与“{{ query.trim() }}”相关的内容
          </p>
          <template v-else>
            <ul class="search-results">
              <li v-for="(item, index) in results" :key="item.key" role="presentation">
                <component
                  :is="item.external ? 'a' : RouterLink"
                  class="search-result"
                  :class="{ active: index === activeIndex }"
                  role="option"
                  :aria-selected="index === activeIndex"
                  v-bind="resultAttrs(item)"
                  @mouseenter="activeIndex = index"
                  @click="onResultClick"
                >
                  <span class="result-type">{{ item.type }}</span>
                  <span class="result-main">
                    <span class="result-title">{{ item.title }}</span>
                    <span class="result-sub">{{ item.subtitle }}</span>
                  </span>
                </component>
              </li>
            </ul>
            <p class="search-hint">↑ ↓ 选择 · Enter 打开 · Esc 清空</p>
          </template>
        </div>
      </section>

      <section class="home-projects">
        <div class="section-head">
          <div class="section-title">
            <span class="section-index" aria-hidden="true">01</span>
            <h2>项目</h2>
          </div>
          <RouterLink to="/works">查看全部</RouterLink>
        </div>
        <p class="section-sub">点击卡片进入项目详情</p>
        <div class="project-grid">
          <ProjectCard
            v-for="project in featured"
            :key="project.slug"
            :project="project"
            from="/"
          />
          <RouterLink
            v-if="featured.length % 2 === 1"
            class="project-more"
            to="/works"
          >
            <span class="more-kicker">ALL WORKS</span>
            <span class="more-title">查看全部作品</span>
            <span class="more-meta">共 {{ projects.length }} 个项目</span>
          </RouterLink>
        </div>
      </section>

      <section class="home-tools">
        <div class="section-head">
          <div class="section-title">
            <span class="section-index" aria-hidden="true">02</span>
            <h2>常用工具</h2>
          </div>
          <RouterLink to="/tools">全部工具</RouterLink>
        </div>
        <p class="section-sub">每天会打开的几个站点</p>
        <div class="tool-row">
          <a
            v-for="item in featuredTools"
            :key="item.name"
            class="home-tool"
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`${item.name}（在新标签页打开）`"
          >
            <span class="tool-name">{{ item.name }}</span>
            <span class="tool-desc">{{ item.desc }}</span>
          </a>
        </div>
      </section>

      <section class="home-posts">
        <div class="section-head">
          <div class="section-title">
            <span class="section-index" aria-hidden="true">03</span>
            <h2>最近在写</h2>
          </div>
          <a
            :href="profile.csdn"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="CSDN 主页（在新标签页打开）"
          >CSDN 主页</a>
        </div>
        <ul class="post-list">
          <li v-for="post in posts" :key="post.title + post.date">
            <a
              :href="post.url"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`${post.title}（在新标签页打开）`"
            >
              <span class="post-title">{{ post.title }}</span>
              <span class="post-date">{{ post.date }}</span>
            </a>
          </li>
        </ul>
      </section>

      <section class="home-updates">
        <div class="section-head">
          <div class="section-title">
            <span class="section-index" aria-hidden="true">04</span>
            <h2>最近动态</h2>
          </div>
          <RouterLink to="/updates">查看全部</RouterLink>
        </div>
        <UpdateList :items="recentUpdates" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.home-layout {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 48px;
  padding-top: 40px;
  padding-bottom: 80px;
}

.home-side {
  position: sticky;
  top: calc(var(--header-h) + 20px);
  align-self: start;
  padding: 24px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.side-skills {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}

.side-skills h2 {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
}

.skill-line {
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.9;
  color: #4b5563;
}

.skill-line li:not(:last-child)::after {
  content: "/";
  margin: 0 7px;
  color: var(--line-strong);
}

.home-main {
  min-width: 0;
}

.home-search {
  position: relative;
  margin-bottom: 28px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 46px;
  padding: 0 14px;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s, box-shadow 0.14s;
}

.search-box:focus-within {
  border-color: var(--accent-soft);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.08);
}

.search-box svg {
  flex: none;
}

.search-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  font: inherit;
  font-size: 14px;
  color: var(--text);
  background: transparent;
  border: 0;
  outline: none;
}

.search-input::placeholder {
  color: var(--muted);
}

.search-input::-webkit-search-cancel-button {
  display: none;
}

.search-kbd {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 22px;
  padding: 0 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 4px;
}

.search-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  left: 0;
  z-index: 20;
  overflow: hidden;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
}

.search-results {
  max-height: 360px;
  margin: 0;
  padding: 6px;
  overflow: auto;
  list-style: none;
}

.search-result {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  transition: background 0.12s;
}

.search-result.active,
.search-result:hover {
  background: var(--soft);
}

.result-type {
  flex: none;
  min-width: 38px;
  padding: 2px 6px;
  font-size: 10.5px;
  text-align: center;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 4px;
}

.result-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.result-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text);
}

.search-result.active .result-title {
  color: var(--accent);
}

.result-sub {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: var(--muted);
}

.search-empty {
  margin: 0;
  padding: 18px 16px;
  font-size: 13px;
  color: var(--muted);
}

.search-hint {
  margin: 0;
  padding: 8px 14px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--muted);
  border-top: 1px solid var(--border);
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.section-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.section-index {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.section-head a {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  font-size: 12.5px;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  transition: border-color 0.14s, color 0.14s;
}

.section-head a:hover {
  color: var(--accent);
  border-color: var(--accent-soft);
}

.section-sub {
  margin: 10px 0 18px;
  font-size: 13px;
  color: var(--muted);
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.project-more {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  min-height: 180px;
  padding: 22px;
  background: var(--soft);
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-card);
  transition: border-color 0.14s, background 0.14s;
}

.project-more:hover {
  background: var(--bg);
  border-color: var(--accent-soft);
}

.more-kicker {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.more-title {
  font-size: 16.5px;
  font-weight: 600;
  color: var(--text);
  transition: color 0.14s;
}

.project-more:hover .more-title {
  color: var(--accent);
}

.more-meta {
  font-size: 12.5px;
  color: var(--muted);
}

.home-tools {
  margin-top: 44px;
}

.tool-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.home-tool {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 14px 16px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s, background 0.14s;
}

.home-tool:hover {
  border-color: var(--accent-soft);
  background: var(--soft);
}

.home-tool .tool-name {
  font-size: 13.5px;
  font-weight: 600;
}

.home-tool .tool-desc {
  font-size: 11.5px;
  color: var(--muted);
}

.home-posts {
  margin-top: 44px;
}

.post-list {
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  overflow: hidden;
}

.post-list li + li {
  border-top: 1px solid var(--border);
}

.post-list a {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 20px;
  padding: 15px 18px;
  transition: background 0.14s;
}

.post-list a:hover {
  background: var(--soft);
}

.post-date {
  flex: none;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
}

.post-title {
  font-size: 14.5px;
  font-weight: 500;
}

.post-list a:hover .post-title {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.home-updates {
  margin-top: 44px;
}

@media (max-width: 1100px) {
  .home-layout {
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 36px;
  }
}

@media (max-width: 900px) {
  .home-layout {
    grid-template-columns: 1fr;
    gap: 32px;
    padding-top: 24px;
    padding-bottom: 48px;
  }

  .home-side {
    position: static;
  }
}

@media (max-width: 680px) {
  .project-grid {
    grid-template-columns: 1fr;
  }

  .search-kbd {
    display: none;
  }
}
</style>
