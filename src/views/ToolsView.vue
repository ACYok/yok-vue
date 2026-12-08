<script setup>
import { computed } from 'vue'
import { toolGroups } from '../data/tools.js'

const props = defineProps({
  groups: { type: Array, default: () => toolGroups },
})

const visibleGroups = computed(() => props.groups.filter((group) => group.items.length > 0))
</script>

<template>
  <div class="container page">
    <h1>工具</h1>
    <p class="intro">每天会打开的网站和工具，放在这里方便随手点开。</p>

    <section v-for="group in visibleGroups" :key="group.name">
      <h2>{{ group.name }}</h2>
      <div class="tool-grid">
        <a
          v-for="item in group.items"
          :key="item.name"
          class="tool"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`${item.name}（在新标签页打开）`"
        >
          <span class="tool-name">{{ item.name }}<span class="arrow" aria-hidden="true">↗</span></span>
          <span class="tool-desc">{{ item.desc }}</span>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
h1 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 700;
}

.intro {
  margin: 0 0 28px;
  font-size: 13.5px;
  color: var(--muted);
}

section {
  margin-bottom: 34px;
}

section h2 {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 650;
}

.tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 12px;
}

.tool {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  background: var(--bg);
  transition: border-color 0.12s, background 0.12s;
}

.tool:hover {
  border-color: var(--accent-soft);
  background: var(--soft);
}

.tool-name {
  font-size: 14px;
  font-weight: 600;
}

.tool-name .arrow {
  margin-left: 4px;
  font-size: 10px;
  color: var(--accent);
}

.tool-desc {
  font-size: 12px;
  color: var(--muted);
}
</style>
