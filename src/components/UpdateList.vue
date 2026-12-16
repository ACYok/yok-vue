<script setup>
defineProps({
  items: { type: Array, required: true },
})

const tagTones = {
  站点: 'site',
  项目: 'project',
  设计: 'design',
}

function tagTone(tag) {
  return tagTones[tag] || 'default'
}
</script>

<template>
  <ul class="update-list">
    <li
      v-for="item in items"
      :key="item.date + item.title"
      class="update-item"
    >
      <span class="update-date">{{ item.date }}</span>
      <div class="update-main">
        <div class="update-head">
          <span class="update-tag" :class="tagTone(item.tag)">{{ item.tag }}</span>
          <h3 class="update-title">{{ item.title }}</h3>
        </div>
        <p v-if="item.desc" class="update-desc">{{ item.desc }}</p>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.update-list {
  margin: 0;
  padding: 0;
  list-style: none;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  overflow: hidden;
}

.update-item {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr);
  gap: 18px;
  padding: 16px 18px;
  transition: background 0.14s;
}

.update-item + .update-item {
  border-top: 1px solid var(--border);
}

.update-item:hover {
  background: var(--soft);
}

.update-date {
  padding-top: 2px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
  white-space: nowrap;
}

.update-main {
  min-width: 0;
}

.update-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.update-tag {
  flex: none;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 500;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.update-tag.site {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-muted);
}

.update-tag.project {
  color: var(--success-fg);
  background: var(--success-subtle);
  border-color: var(--success-muted);
}

.update-tag.design {
  color: var(--done-fg);
  background: var(--done-subtle);
  border-color: var(--done-muted);
}

.update-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1.6;
  color: var(--text);
}

.update-desc {
  max-width: 900px;
  margin: 0;
  font-size: 13px;
  line-height: 1.75;
  color: var(--muted);
}

@media (max-width: 680px) {
  .update-item {
    grid-template-columns: 1fr;
    gap: 6px;
    padding: 14px 16px;
  }

  .update-date {
    padding-top: 0;
  }
}
</style>
