<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { moments as momentList, getMomentParagraphs } from '../data/moments.js'

const moments = computed(() =>
  momentList.filter((moment) => moment && moment.slug && moment.date),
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
  margin-top: 28px;
}

.moment-year-group {
  display: grid;
  grid-template-columns: minmax(130px, 22%) minmax(0, 1fr);
  gap: 30px;
}

.moment-year-group + .moment-year-group {
  margin-top: 24px;
  border-top: 1px solid var(--line-strong);
}

.year-label {
  margin: 0;
  padding: 24px 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}

.moment-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.moment-entry + .moment-entry {
  border-top: 1px solid var(--border);
}

.moment-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 22px 0;
}

.moment-main {
  flex: 1;
  min-width: 0;
}

.moment-date {
  display: block;
  margin-bottom: 6px;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.moment-title {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: -0.01em;
  transition: color 0.14s;
}

.moment-row:hover .moment-title {
  color: var(--accent-fg);
}

.moment-excerpt {
  max-width: 820px;
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-secondary);
}

.moment-thumb {
  position: relative;
  flex: none;
  width: 22%;
  min-width: 160px;
  max-width: 240px;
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
    gap: 4px;
  }

  .year-label {
    padding: 18px 0 4px;
    font-size: 18px;
  }

  .moment-row {
    gap: 14px;
    padding: 16px 0;
  }

  .moment-thumb {
    width: 96px;
    min-width: 0;
  }
}

@media (max-width: 520px) {
  h1 {
    font-size: 28px;
  }
}
</style>
