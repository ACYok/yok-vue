<script setup>
import { computed } from 'vue'
import { toolGroups } from '../data/tools.js'

const props = defineProps({
  groups: { type: Array, default: () => toolGroups },
})

const visibleGroups = computed(() => props.groups.filter((group) => group.items.length > 0))
const totalTools = computed(() =>
  visibleGroups.value.reduce((sum, group) => sum + group.items.length, 0),
)

function formatCount(count) {
  return String(count).padStart(2, '0')
}
</script>

<template>
  <div class="container page tools-page">
    <header class="tools-head">
      <div class="head-text">
        <p class="eyebrow">TOOLS</p>
        <h1>工具</h1>
        <p class="head-sub">每天会打开的网站和工具，放在这里方便随手点开。</p>
      </div>
      <p class="tools-meta">
        <span class="meta-value">{{ formatCount(totalTools) }}</span>
        <span class="meta-label">个站点 · {{ visibleGroups.length }} 个分组</span>
      </p>
    </header>

    <div class="group-grid">
      <section
        v-for="(group, index) in visibleGroups"
        :key="group.name"
        class="tool-group"
        :aria-labelledby="`tool-group-${index}`"
      >
        <div class="group-head">
          <div class="group-title">
            <span class="group-index" aria-hidden="true">{{ formatCount(index + 1) }}</span>
            <h2 :id="`tool-group-${index}`">{{ group.name }}</h2>
          </div>
          <span class="group-count">{{ formatCount(group.items.length) }} 项</span>
        </div>

        <ul class="group-tools">
          <li v-for="item in group.items" :key="item.name">
            <a
              class="tool-link"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`${item.name}（在新标签页打开）`"
            >
              <span class="tool-info">
                <span class="tool-name">{{ item.name }}</span>
                <span class="tool-desc">{{ item.desc }}</span>
              </span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tools-head {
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
  color: var(--accent);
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

.tools-meta {
  display: flex;
  flex: none;
  align-items: baseline;
  gap: 6px;
  margin: 0;
}

.meta-value {
  font-family: var(--font-mono);
  font-size: 24px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--text);
}

.meta-label {
  font-size: 12.5px;
  color: var(--muted);
}

.group-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-top: 28px;
}

.tool-group {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 22px 24px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.group-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.group-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.group-index {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.group-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.group-count {
  flex: none;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.group-tools {
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
}

.group-tools li + li {
  border-top: 1px solid var(--border);
}

.tool-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 0 -10px;
  padding: 13px 10px;
  border-radius: 6px;
  transition: background 0.14s;
}

.tool-link:hover {
  background: var(--soft);
}

.tool-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.tool-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  transition: color 0.14s;
}

.tool-link:hover .tool-name {
  color: var(--accent);
}

.tool-desc {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--muted);
}

@media (max-width: 760px) {
  .tools-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 22px;
  }

  .group-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    margin-top: 22px;
  }
}

@media (max-width: 520px) {
  h1 {
    font-size: 28px;
  }

  .tool-group {
    padding: 18px 20px;
  }
}
</style>
