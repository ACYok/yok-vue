<script setup>
defineProps({
  project: { type: Object, required: true },
})
</script>

<template>
  <RouterLink class="repo" :to="`/works/${project.slug}`">
    <div class="repo-top">
      <span class="repo-name">{{ project.name }}</span>
      <span class="repo-slug">{{ project.slug }}</span>
    </div>
    <p class="repo-desc">{{ project.summary }}</p>
    <div class="repo-foot">
      <span class="repo-lang">
        <i class="lang-dot" :style="{ background: project.languageColor }"></i>
        {{ project.language }}
      </span>
      <span v-for="tag in project.tags" :key="tag" class="repo-tag">{{ tag }}</span>
    </div>
  </RouterLink>
</template>

<style scoped>
.repo {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 22px;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  background: var(--bg);
  transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
}

.repo:hover {
  border-color: var(--accent-soft);
  box-shadow: 0 6px 20px rgba(37, 99, 235, 0.07);
  transform: translateY(-2px);
}

.repo-top {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  padding-right: 20px;
}

.repo-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 16.5px;
  font-weight: 600;
  color: var(--text);
}

.repo-slug {
  font-family: ui-monospace, Consolas, monospace;
  font-size: 11px;
  color: var(--muted);
}

.repo-desc {
  flex: 1;
  min-height: 48px;
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--muted);
}

.repo-foot {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  padding-top: 2px;
}

.repo-lang {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-right: 4px;
  font-size: 12px;
  color: var(--muted);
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
