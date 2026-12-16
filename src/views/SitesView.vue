<script setup>
import { computed, ref } from 'vue'
import { siteGroups } from '../data/sites.js'

const props = defineProps({
  groups: { type: Array, default: () => siteGroups },
})

const visibleGroups = computed(() => props.groups.filter((group) => group.items.length > 0))
const totalSites = computed(() =>
  visibleGroups.value.reduce((sum, group) => sum + group.items.length, 0),
)
const brokenIcons = ref({})

function formatCount(count) {
  return String(count).padStart(2, '0')
}

function siteKey(item) {
  return item.url || item.name
}

function faviconUrl(item) {
  if (item.icon) return item.icon
  try {
    return `${new URL(item.url).origin}/favicon.ico`
  } catch {
    return ''
  }
}

function siteHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return (url || '').replace(/^https?:\/\//, '').split('/')[0]
  }
}

function markIconFailed(key) {
  brokenIcons.value = { ...brokenIcons.value, [key]: true }
}
</script>

<template>
  <div class="container page sites-page">
    <header class="sites-head">
      <div class="head-text">
        <p class="eyebrow">SITES</p>
        <h1>常用站点</h1>
        <p class="head-sub">平时经常打开的网站，放在这里方便随手点开。</p>
      </div>
      <p class="sites-meta">
        <span class="meta-value">{{ formatCount(totalSites) }}</span>
        <span class="meta-label">个站点 · {{ visibleGroups.length }} 个分组</span>
      </p>
    </header>

    <div class="site-list">
      <section
        v-for="(group, index) in visibleGroups"
        :key="group.name"
        class="site-group"
        :aria-labelledby="`site-group-${index}`"
      >
        <div class="group-head">
          <span class="group-folder" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">
              <path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.5h5A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5Z" />
            </svg>
          </span>
          <h2 :id="`site-group-${index}`">{{ group.name }}</h2>
          <span class="group-count">{{ formatCount(group.items.length) }} 个站点</span>
        </div>

        <ul class="site-grid">
          <li v-for="item in group.items" :key="item.name">
            <a
              class="site-card"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`${item.name}（在新标签页打开）`"
            >
              <img
                v-if="faviconUrl(item) && !brokenIcons[siteKey(item)]"
                class="site-favicon"
                :src="faviconUrl(item)"
                alt=""
                width="24"
                height="24"
                loading="lazy"
                @error="markIconFailed(siteKey(item))"
              />
              <svg
                v-else
                class="site-favicon site-favicon-fallback"
                width="24"
                height="24"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                stroke-width="1.3"
                aria-hidden="true"
              >
                <circle cx="8" cy="8" r="5.5" />
                <path d="M2.5 8h11M8 2.5c1.8 1.5 2.8 3.3 2.8 5.5S9.8 12 8 13.5C6.2 12 5.2 10.2 5.2 8S6.2 4 8 2.5Z" />
              </svg>
              <span class="site-info">
                <span class="site-name">{{ item.name }}</span>
                <span class="site-host">{{ siteHost(item.url) }}</span>
              </span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.sites-head {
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

.sites-meta {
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
  color: var(--accent-fg);
}

.meta-label {
  font-size: 12.5px;
  color: var(--muted);
}

.site-list {
  display: grid;
  gap: 16px;
  margin-top: 28px;
}

.site-group {
  min-width: 0;
  padding: 20px 24px 22px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.group-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.group-folder {
  display: inline-flex;
  flex: none;
  color: var(--accent);
}

.site-group:nth-child(4n + 2) .group-folder {
  color: var(--done-fg);
}

.site-group:nth-child(4n + 3) .group-folder {
  color: var(--attention-fg);
}

.site-group:nth-child(4n + 4) .group-folder {
  color: var(--success-fg);
}

.group-head h2 {
  min-width: 0;
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.group-count {
  flex: none;
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
}

.site-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.site-grid li {
  min-width: 0;
}

.site-card {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 64px;
  padding: 12px 16px;
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 8px;
  transition: background 0.14s, border-color 0.14s, box-shadow 0.14s;
}

.site-card:hover {
  background: var(--bg);
  border-color: var(--accent-soft);
  box-shadow: var(--shadow-sm);
}

.site-favicon {
  display: block;
  flex: none;
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.site-favicon-fallback {
  color: var(--muted);
  transition: color 0.14s;
}

.site-card:hover .site-favicon-fallback {
  color: var(--accent);
}

.site-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.site-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text);
  transition: color 0.14s;
}

.site-card:hover .site-name {
  color: var(--accent-fg);
}

.site-host {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

@media (max-width: 760px) {
  .sites-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 22px;
  }

  .site-list {
    gap: 14px;
    margin-top: 22px;
  }

  .site-group {
    padding: 18px 18px 20px;
  }
}

@media (max-width: 560px) {
  .site-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  h1 {
    font-size: 28px;
  }

  .site-group {
    padding: 16px;
  }
}
</style>
