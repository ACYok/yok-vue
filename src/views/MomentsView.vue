<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { moments as momentList, getMomentParagraphs } from '../data/moments.js'

function compareDateDesc(a, b) {
  const left = String(a.date).split('.').map(Number)
  const right = String(b.date).split('.').map(Number)
  for (let index = 0; index < 3; index += 1) {
    const diff = (right[index] || 0) - (left[index] || 0)
    if (diff !== 0) return diff
  }
  return 0
}

const moments = computed(() =>
  momentList
    .filter((moment) => moment && moment.slug && moment.date)
    .sort(compareDateDesc),
)

const groups = computed(() => {
  const list = []
  for (const moment of moments.value) {
    const parts = String(moment.date).split('.')
    const key = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : String(moment.date)
    let group = list.find((item) => item.key === key)
    if (!group) {
      group = { key, items: [] }
      list.push(group)
    }
    group.items.push(moment)
  }
  return list
})

function formatDate(date) {
  const [year, month, day] = String(date || '').split('.')
  if (year && month && day) return `${year}年${Number(month)}月${Number(day)}日`
  return date || ''
}

function momentImages(moment) {
  return Array.isArray(moment.images) ? moment.images.filter(Boolean) : []
}

function excerpt(moment) {
  const text = getMomentParagraphs(moment).join(' ').replace(/\s+/g, ' ').trim()
  return text.length > 90 ? `${text.slice(0, 90)}…` : text
}

function countLabel(count) {
  return String(count).padStart(2, '0')
}
</script>

<template>
  <div class="container page moments-page">
    <header class="moments-head">
      <div class="head-text">
        <p class="eyebrow">MOMENTS</p>
        <h1>碎碎念</h1>
        <p class="head-sub">随手记下的一些小事。</p>
      </div>
      <p class="moments-count">
        <span class="count-value">{{ countLabel(moments.length) }}</span>
        <span class="count-label">条</span>
      </p>
    </header>

    <p v-if="!moments.length" class="moments-empty">还没有碎碎念，等第一条。</p>

    <div v-else class="moment-groups">
      <section v-for="group in groups" :key="group.key" class="moment-year-group">
        <h2 class="year-label">{{ group.key }}</h2>
        <ol class="moment-list">
          <li v-for="moment in group.items" :key="moment.slug" class="moment-entry">
            <RouterLink class="moment-row" :to="`/moments/${moment.slug}`">
              <div class="moment-main">
                <time class="moment-date" :datetime="moment.date.replaceAll('.', '-')">{{ formatDate(moment.date) }}</time>
                <h3 class="moment-title">{{ moment.title }}</h3>
                <p class="moment-excerpt">{{ excerpt(moment) }}</p>
              </div>
              <div v-if="momentImages(moment).length" class="moment-thumb">
                <img :src="momentImages(moment)[0]" alt="" loading="lazy" />
                <span v-if="momentImages(moment).length > 1" class="moment-image-count">
                  {{ momentImages(moment).length }} 张
                </span>
              </div>
            </RouterLink>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>

<style scoped>
.moments-head {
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

.moments-count {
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
  color: var(--text);
}

.count-label {
  font-size: 12.5px;
  color: var(--muted);
}

.moments-empty {
  margin: 28px 0 0;
  padding: 32px 20px;
  font-size: 14px;
  color: var(--muted);
  text-align: center;
  border: 1px dashed var(--border);
  border-radius: var(--radius-card);
}

.moment-groups {
  margin-top: 0;
}

.moment-year-group {
  display: grid;
  grid-template-columns: minmax(160px, 20%) minmax(0, 1fr);
  align-items: start;
  column-gap: 48px;
  padding: 28px 0;
}

.moment-year-group + .moment-year-group {
  border-top: 1px solid var(--line-strong);
}

.year-label {
  justify-self: center;
  margin: 0;
  padding: 0;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.15;
  text-align: center;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}

.moment-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.moment-entry + .moment-entry {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.moment-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 112px;
}

.moment-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  height: 100%;
  min-width: 0;
}

.moment-date {
  display: block;
  margin: 0;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.4;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.moment-title {
  margin: 4px 0 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: -0.01em;
  transition: color 0.14s;
}

.moment-row:hover .moment-title {
  color: var(--accent-fg);
}

.moment-excerpt {
  display: -webkit-box;
  max-width: 820px;
  margin: auto 0 0;
  overflow: hidden;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-secondary);
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.moment-thumb {
  position: relative;
  flex: none;
  height: 100%;
  aspect-ratio: 1.54;
  overflow: hidden;
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 6px;
}

.moment-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.moment-image-count {
  position: absolute;
  right: 5px;
  bottom: 5px;
  padding: 1px 5px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: #ffffff;
  background: rgba(31, 35, 40, 0.68);
  border-radius: 4px;
}

@media (max-width: 760px) {
  .moments-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 22px;
  }

  .moment-year-group {
    grid-template-columns: 1fr;
    gap: 10px;
    padding: 20px 0;
  }

  .year-label {
    justify-self: start;
    font-size: 24px;
    line-height: 1.2;
    text-align: left;
  }

  .moment-entry + .moment-entry {
    margin-top: 14px;
    padding-top: 14px;
  }

  .moment-row {
    height: auto;
    gap: 14px;
  }

  .moment-main {
    height: auto;
  }

  .moment-title {
    font-size: 17px;
  }

  .moment-excerpt {
    margin-top: 4px;
    font-size: 13.5px;
    line-height: 1.65;
  }

  .moment-thumb {
    width: 96px;
    height: auto;
    aspect-ratio: 1.54;
  }
}

@media (max-width: 520px) {
  h1 {
    font-size: 28px;
  }
}
</style>
