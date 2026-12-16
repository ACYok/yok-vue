<script setup>
import { sortedUpdates } from '../data/updates.js'
import UpdateList from '../components/UpdateList.vue'

function formatCount(count) {
  return String(count).padStart(2, '0')
}
</script>

<template>
  <div class="container page updates-page">
    <header class="updates-head">
      <div class="head-text">
        <p class="eyebrow">UPDATES</p>
        <h1>更新日志</h1>
        <p class="head-sub">站点迭代与项目进展的持续记录。</p>
      </div>
      <p class="updates-meta">
        <span class="meta-value">{{ formatCount(sortedUpdates.length) }}</span>
        <span class="meta-label">条动态</span>
      </p>
    </header>

    <div class="updates-body">
      <UpdateList :items="sortedUpdates" />
    </div>
  </div>
</template>

<style scoped>
.updates-head {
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

.updates-meta {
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

.updates-body {
  margin-top: 28px;
}

@media (max-width: 760px) {
  .updates-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 22px;
  }

  .updates-body {
    margin-top: 22px;
  }
}

@media (max-width: 520px) {
  h1 {
    font-size: 28px;
  }
}
</style>
