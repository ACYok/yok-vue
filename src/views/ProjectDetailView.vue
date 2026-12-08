<script setup>
import { computed } from 'vue'
import { getProjectBySlug } from '../data/projects.js'
import NotFoundView from './NotFoundView.vue'

const props = defineProps({
  slug: { type: String, required: true },
})

const project = computed(() => getProjectBySlug(props.slug))
</script>

<template>
  <NotFoundView v-if="!project" />

  <article v-else class="container page project-detail">
    <RouterLink class="back" to="/works">← 返回作品</RouterLink>

    <header class="detail-head">
      <h1>
        {{ project.name }}
        <span class="slug">{{ project.slug }}</span>
      </h1>
      <p class="meta">{{ project.year }} · {{ project.language }}</p>
      <p class="summary">{{ project.summary }}</p>
      <div class="tags">
        <span v-for="tag in project.tags" :key="tag">{{ tag }}</span>
      </div>
    </header>

    <div class="cover" :style="project.cover ? { backgroundImage: `url(${project.cover})` } : undefined">
      <span v-if="!project.cover">（项目封面占位）</span>
    </div>

    <section>
      <h2>项目简介</h2>
      <p>{{ project.description }}</p>
    </section>

    <section>
      <h2>我做了什么</h2>
      <p>{{ project.role }}</p>
    </section>

    <section>
      <h2>技术要点</h2>
      <ul>
        <li v-for="highlight in project.highlights" :key="highlight">{{ highlight }}</li>
      </ul>
    </section>

    <div v-if="project.links.github || project.links.demo" class="links">
      <a
        v-if="project.links.github"
        :href="project.links.github"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub（在新标签页打开）"
      >GitHub</a>
      <a
        v-if="project.links.demo"
        :href="project.links.demo"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="在线演示（在新标签页打开）"
      >在线演示</a>
    </div>
  </article>
</template>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 20px;
  font-size: 13px;
  color: var(--muted);
}

.back:hover {
  color: var(--accent);
}

.project-detail {
  max-width: 980px;
}

.detail-head h1 {
  margin: 0 0 6px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.3;
}

.detail-head .slug {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 12.5px;
  font-weight: 400;
  color: var(--muted);
}

.meta {
  margin: 0 0 14px;
  font-size: 12.5px;
  color: var(--muted);
}

.summary {
  max-width: 700px;
  margin: 0 0 14px;
  font-size: 15px;
  line-height: 1.8;
  color: #374151;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-bottom: 26px;
}

.tags span {
  padding: 2px 9px;
  font-size: 11.5px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.cover {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 260px;
  margin-bottom: 32px;
  background-color: var(--soft);
  background-size: cover;
  background-position: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  color: var(--muted);
  font-size: 13px;
}

section {
  margin-bottom: 28px;
}

section h2 {
  margin: 0 0 10px;
  font-size: 17px;
  font-weight: 650;
}

section p,
section li {
  font-size: 14.5px;
  line-height: 1.85;
  color: #374151;
}

section ul {
  margin: 0;
  padding-left: 20px;
}

.links {
  display: flex;
  gap: 12px;
  padding-top: 4px;
}

.links a {
  padding: 8px 16px;
  font-size: 13.5px;
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
}

.links a:hover {
  border-color: var(--accent-soft);
  color: var(--accent);
}
</style>
