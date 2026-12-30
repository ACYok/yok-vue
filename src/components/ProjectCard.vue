<script setup>
defineProps({
  project: { type: Object, required: true },
  from: { type: String, default: '/' },
})
</script>

<template>
  <RouterLink class="repo" :to="{ path: `/works/${project.slug}`, query: { from } }">
    <div class="repo-meta">
      <span class="repo-category">{{ project.category }}</span>
      <span class="repo-year">{{ project.year }}</span>
    </div>
    <div class="repo-top">
      <span class="repo-name">{{ project.name }}</span>
      <span class="repo-slug">{{ project.slug }}</span>
    </div>
    <p class="repo-desc">{{ project.summary }}</p>
    <div class="repo-languages">
      <span v-for="lang in project.languages" :key="lang.name" class="repo-lang">
        <i class="lang-dot" :style="{ background: lang.color }"></i>
        {{ lang.name }}
      </span>
    </div>
    <div class="repo-tags">
      <span v-for="tag in project.tags" :key="tag" class="repo-tag">{{ tag }}</span>
    </div>
  </RouterLink>
</template>

<style scoped>
.repo {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 260px;
  overflow: hidden;
  padding: 22px;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  background: var(--bg);
  transition: border-color 0.15s, box-shadow 0.15s, background 0.15s;
}

.repo:hover {
  border-color: var(--accent-soft);
  background: linear-gradient(180deg, var(--bg) 55%, var(--tint-bg) 100%);
  box-shadow: var(--shadow-md);
}

.repo:hover .repo-name {
  color: var(--accent-fg);
}

.repo-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 2px;
}

.repo-category {
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 500;
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border: 1px solid var(--accent-muted);
  border-radius: 999px;
}

.repo-year {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.repo-top {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

.repo-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 16.5px;
  font-weight: 600;
  color: var(--text);
  transition: color 0.14s;
}

.repo-slug {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.repo-desc {
  display: -webkit-box;
  flex: 1;
  margin: 0;
  overflow: hidden;
  font-size: 14px;
  line-height: 1.7;
  color: var(--muted);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  text-overflow: ellipsis;
}

.repo-languages {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  padding-top: 2px;
}

.repo-lang {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: var(--muted);
}

.repo-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 2px;
}

.lang-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.repo-tag {
  padding: 2px 9px;
  font-size: 11.5px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}
</style>
