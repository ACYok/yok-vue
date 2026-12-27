<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { getMomentBySlug, getMomentParagraphs } from '../data/moments.js'
import NotFoundView from './NotFoundView.vue'

const props = defineProps({
  slug: { type: String, required: true },
})

const moment = computed(() => getMomentBySlug(props.slug))
const paragraphs = computed(() => getMomentParagraphs(moment.value))
const images = computed(() => {
  const current = moment.value
  if (!current || !Array.isArray(current.images)) return []
  return current.images.filter(Boolean)
})
</script>

<template>
  <NotFoundView v-if="!moment" />

  <article v-else class="container page moment-detail">
    <header class="moment-head">
      <h1 v-if="moment.title" class="moment-title">{{ moment.title }}</h1>
      <time class="moment-date" :datetime="moment.date.replaceAll('.', '-')">{{ moment.date }}</time>
    </header>

    <div class="moment-body">
      <div v-if="images.length" class="moment-images">
        <figure v-for="(image, index) in images" :key="image" class="moment-figure">
          <a
            :href="image"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`查看第 ${index + 1} 张配图（在新标签页打开）`"
          >
            <img :src="image" :alt="`${moment.title || moment.date} 配图 ${index + 1}`" loading="lazy" />
          </a>
        </figure>
      </div>
      <p v-for="(paragraph, index) in paragraphs" :key="index" class="moment-text">{{ paragraph }}</p>
    </div>

    <RouterLink class="end-link" to="/moments">
      <span class="end-arrow" aria-hidden="true">←</span> 全部碎碎念
    </RouterLink>
  </article>
</template>

<style scoped>
.moment-detail {
  max-width: 960px;
  margin: 0 auto;
}

.moment-head {
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border);
}

.moment-title {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: var(--text);
  text-wrap: balance;
}

.moment-date {
  display: block;
  margin-top: 12px;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--accent-fg);
}

.moment-body {
  margin-top: 26px;
}

.moment-text {
  margin: 0;
  font-size: 16px;
  line-height: 1.95;
  color: var(--text-secondary);
  white-space: pre-line;
}

.moment-text + .moment-text {
  margin-top: 18px;
}

.moment-images {
  display: grid;
  justify-items: center;
  gap: 18px;
  margin: 0 0 24px;
}

.moment-figure {
  max-width: 100%;
  margin: 0;
  overflow: hidden;
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.moment-figure a {
  display: block;
}

.moment-figure img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 420px;
}

.end-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 48px;
  font-size: 14px;
  color: var(--accent-fg);
  transition: color 0.14s;
}

.end-link:hover {
  color: var(--accent-emphasis);
}

@media (max-width: 680px) {
  .moment-title {
    font-size: 26px;
  }

  .moment-text {
    font-size: 15px;
    line-height: 1.85;
  }

  .moment-text + .moment-text {
    margin-top: 16px;
  }

  .moment-figure img {
    max-height: 360px;
  }
}
</style>
