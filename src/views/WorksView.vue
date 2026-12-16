<script setup>
import { computed, ref } from 'vue'
import { projects } from '../data/projects.js'

const activeCategory = ref('全部')
const categories = computed(() => [
  '全部',
  ...new Set(projects.map((project) => project.category).filter(Boolean)),
])
const visibleProjects = computed(() =>
  activeCategory.value === '全部'
    ? projects
    : projects.filter((project) => project.category === activeCategory.value),
)

function formatCount(count) {
  return String(count).padStart(2, '0')
}
</script>

<template>
  <div class="container page works-page">
    <header class="works-head">
      <div class="head-text">
        <p class="eyebrow">WORKS</p>
        <h1>作品</h1>
        <p class="head-sub">做过的一些项目。点击进入详情，代码和演示链接在详情页里。</p>
      </div>
      <p class="works-count">
        <span class="count-value">{{ formatCount(visibleProjects.length) }}</span>
        <span class="count-label">个项目</span>
      </p>
    </header>

    <div class="category-bar" role="group" aria-label="作品分类">
      <button
        v-for="category in categories"
        :key="category"
        type="button"
        class="category-btn"
        :class="{ active: activeCategory === category }"
        :aria-pressed="activeCategory === category"
        @click="activeCategory = category"
      >{{ category }}</button>
    </div>

    <ol class="work-list">
      <li v-for="project in visibleProjects" :key="project.slug" class="work-item">
        <RouterLink
          class="work-card"
          :to="{ path: `/works/${project.slug}`, query: { from: '/works' } }"
        >
          <div class="work-main">
            <div class="work-title-row">
              <h2 class="work-name">{{ project.name }}</h2>
              <span class="work-slug">{{ project.slug }}</span>
            </div>
            <p class="work-summary">{{ project.summary }}</p>
            <div class="work-langs">
              <span v-for="lang in project.languages" :key="lang.name" class="work-lang">
                <i class="lang-dot" :style="{ background: lang.color }"></i>
                {{ lang.name }}
              </span>
            </div>
            <ul class="work-tags">
              <li v-for="tag in project.tags" :key="tag">{{ tag }}</li>
            </ul>
          </div>
          <div class="work-side">
            <span class="work-category">{{ project.category }}</span>
            <span class="work-year">{{ project.year }}</span>
          </div>
        </RouterLink>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.works-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 26px;
  border-bottom: 1px solid var(--border);
}

.eyebrow {
  margin: 0 0 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--accent-fg);
}

h1 {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.head-sub {
  margin: 10px 0 0;
  font-size: 14px;
  color: var(--muted);
}

.works-count {
  display: flex;
  flex: none;
  align-items: baseline;
  gap: 6px;
  margin: 0;
}

.count-value {
  font-family: var(--font-mono);
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--accent-fg);
}

.count-label {
  font-size: 12.5px;
  color: var(--muted);
}

.category-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 22px;
}

.category-btn {
  min-height: 32px;
  padding: 0 14px;
  font: inherit;
  font-size: 13px;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 999px;
  cursor: pointer;
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.category-btn:hover {
  color: var(--accent-fg);
  border-color: var(--accent-soft);
  background: var(--accent-subtle);
}

.category-btn.active {
  font-weight: 500;
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-muted);
  box-shadow: inset 0 0 0 1px var(--accent-muted);
}

.work-list {
  display: grid;
  gap: 14px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
}

.work-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  grid-template-areas: 'main side';
  gap: 20px;
  align-items: start;
  padding: 22px 24px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s, box-shadow 0.14s, background 0.14s;
}

.work-card:hover {
  border-color: var(--accent-soft);
  background: linear-gradient(180deg, var(--bg) 60%, #f4fafe 100%);
  box-shadow: var(--shadow-md);
}

.work-main {
  grid-area: main;
  min-width: 0;
}

.work-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
}

.work-name {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.01em;
  transition: color 0.14s;
}

.work-slug {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.work-summary {
  max-width: 820px;
  margin: 8px 0 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--muted);
}

.work-langs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  margin-top: 10px;
}

.work-lang {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
}

.work-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}

.work-tags li {
  padding: 2px 9px;
  font-size: 11.5px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.work-side {
  display: flex;
  grid-area: side;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  min-width: 84px;
  padding-top: 2px;
}

.work-category {
  padding: 2px 8px;
  font-size: 11.5px;
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border: 1px solid var(--accent-muted);
  border-radius: 999px;
}

.work-year {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
}

.lang-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.work-card:hover .work-name {
  color: var(--accent-fg);
}

@media (max-width: 760px) {
  .works-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 22px;
  }
}

@media (max-width: 640px) {
  h1 {
    font-size: 28px;
  }

  .work-list {
    margin-top: 16px;
  }

  .work-card {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      'main'
      'side';
    gap: 12px;
    padding: 18px;
  }

  .work-name {
    font-size: 16px;
  }

  .work-summary {
    font-size: 13.5px;
  }

  .work-side {
    flex-flow: row wrap;
    align-items: center;
    gap: 12px;
    padding-top: 0;
  }
}
</style>
