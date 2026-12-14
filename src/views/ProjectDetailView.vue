<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { getProjectBySlug } from '../data/projects.js'
import NotFoundView from './NotFoundView.vue'

const props = defineProps({
  slug: { type: String, required: true },
})

const project = computed(() => getProjectBySlug(props.slug))
const route = useRoute()

const backTarget = computed(() => {
  const raw = route?.query?.from
  const from = Array.isArray(raw) ? raw[0] : raw
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//')) {
    return '/works'
  }
  if (from === route?.path) return '/works'
  return from
})

const backLabel = computed(() => {
  const labels = {
    '/': '← 返回首页',
    '/about': '← 返回关于',
    '/works': '← 返回作品',
  }
  return labels[backTarget.value] || '← 返回'
})
</script>

<template>
  <NotFoundView v-if="!project" />

  <article v-else class="container page project-detail">
    <RouterLink class="back" :to="backTarget">{{ backLabel }}</RouterLink>

    <header class="detail-head">
      <div class="head-main">
        <p class="eyebrow">PROJECT</p>
        <h1>
          {{ project.name }}
          <span class="slug">{{ project.slug }}</span>
        </h1>
        <p class="summary">{{ project.summary }}</p>
        <div class="tags">
          <span v-for="tag in project.tags" :key="tag">{{ tag }}</span>
        </div>
      </div>

      <aside class="head-meta" aria-label="项目信息">
        <dl class="meta-list">
          <div>
            <dt>year</dt>
            <dd>{{ project.year }}</dd>
          </div>
          <div>
            <dt>category</dt>
            <dd>{{ project.category || '—' }}</dd>
          </div>
          <div>
            <dt>language</dt>
            <dd class="meta-lang">
              <i class="lang-dot" :style="{ background: project.languageColor }"></i>
              {{ project.language }}
            </dd>
          </div>
        </dl>

        <div v-if="project.links.github || project.links.demo" class="links">
          <a
            v-if="project.links.github"
            class="link-btn"
            :href="project.links.github"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub（在新标签页打开）"
          >GitHub<span class="ext" aria-hidden="true">↗</span></a>
          <a
            v-if="project.links.demo"
            class="link-btn primary"
            :href="project.links.demo"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="在线演示（在新标签页打开）"
          >在线演示<span class="ext" aria-hidden="true">↗</span></a>
        </div>
      </aside>
    </header>

    <div class="cover" :style="project.cover ? { backgroundImage: `url(${project.cover})` } : undefined">
      <span v-if="!project.cover">（项目封面占位）</span>
    </div>

    <div class="detail-body">
      <section aria-labelledby="detail-description">
        <div class="section-head">
          <span class="section-index" aria-hidden="true">01</span>
          <h2 id="detail-description">项目简介</h2>
        </div>
        <div class="section-card">
          <p>{{ project.description }}</p>
        </div>
      </section>

      <section aria-labelledby="detail-role">
        <div class="section-head">
          <span class="section-index" aria-hidden="true">02</span>
          <h2 id="detail-role">个人职责</h2>
        </div>
        <div class="section-card">
          <p>{{ project.role }}</p>
        </div>
      </section>

      <section aria-labelledby="detail-highlights">
        <div class="section-head">
          <span class="section-index" aria-hidden="true">03</span>
          <h2 id="detail-highlights">技术要点</h2>
        </div>
        <div class="section-card">
          <ul class="highlights">
            <li v-for="highlight in project.highlights" :key="highlight">{{ highlight }}</li>
          </ul>
        </div>
      </section>
    </div>
  </article>
</template>

<style scoped>
.back {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  margin-bottom: 20px;
  padding: 0 12px;
  font-size: 12.5px;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  transition: border-color 0.14s, color 0.14s;
}

.back:hover {
  color: var(--accent);
  border-color: var(--accent-soft);
}

.detail-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 40px;
  align-items: start;
  padding-bottom: 28px;
  border-bottom: 1px solid var(--border);
}

.eyebrow {
  margin: 0 0 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--accent);
}

h1 {
  margin: 0 0 12px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
}

.slug {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--muted);
}

.summary {
  max-width: 720px;
  margin: 0 0 16px;
  font-size: 15px;
  line-height: 1.85;
  color: #374151;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.tags span {
  padding: 2px 9px;
  font-size: 11.5px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.head-meta {
  padding: 18px 20px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.meta-list {
  display: grid;
  gap: 10px;
  margin: 0;
  font-size: 13px;
  color: #374151;
}

.meta-list > div {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 10px;
  align-items: baseline;
  min-width: 0;
}

.meta-list dt {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.meta-list dd {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta-list .meta-lang {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.lang-dot {
  display: inline-block;
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.link-btn {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 36px;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  white-space: nowrap;
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.link-btn:hover {
  color: var(--accent);
  border-color: var(--accent-soft);
}

.link-btn.primary {
  color: #ffffff;
  background: #111827;
  border-color: #111827;
}

.link-btn.primary:hover {
  color: #ffffff;
  background: #1f2937;
  border-color: #1f2937;
}

.link-btn .ext {
  font-size: 10px;
  opacity: 0.85;
}

.cover {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 280px;
  margin: 24px 0 28px;
  background-color: var(--soft);
  background-size: cover;
  background-position: center;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  color: var(--muted);
  font-size: 13px;
}

.detail-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 28px;
}

.detail-body > section {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.detail-body > section:last-child {
  grid-column: 1 / -1;
}

.section-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.section-index {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--accent);
}

.section-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
}

.section-card {
  flex: 1;
  padding: 22px 24px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.section-card p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.85;
  color: #374151;
}

.highlights {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 10px 28px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.highlights li {
  position: relative;
  padding-left: 16px;
  font-size: 14.5px;
  line-height: 1.8;
  color: #374151;
}

.highlights li::before {
  content: '';
  position: absolute;
  top: 0.78em;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
}

@media (max-width: 900px) {
  .detail-head {
    grid-template-columns: 1fr;
    gap: 22px;
    padding-bottom: 22px;
  }

  .detail-body {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  h1 {
    font-size: 26px;
  }

  .summary {
    font-size: 14.5px;
  }

  .cover {
    height: 200px;
    margin: 20px 0 24px;
  }

  .detail-body {
    grid-template-columns: 1fr;
    gap: 22px;
  }

  .section-card {
    padding: 18px;
  }
}
</style>
