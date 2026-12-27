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
    <RouterLink class="back" to="/moments">
      <span class="back-arrow" aria-hidden="true">←</span> 返回碎碎念
    </RouterLink>

    <header class="moment-head">
      <time class="moment-date" :datetime="moment.date.replaceAll('.', '-')">{{ moment.date }}</time>
      <h1 v-if="moment.title" class="moment-title">{{ moment.title }}</h1>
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
  </article>
</template>

<style scoped>
.moment-detail {
  max-width: 960px;
  margin: 0 auto;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  font-size: 13px;
  color: var(--muted);
  transition: color 0.14s;
}

.back:hover {
  color: var(--accent-fg);
}

.back-arrow {
  font-size: 14px;
  line-height: 1;
}

.moment-head {
  margin-top: 18px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border);
}

.moment-date {
  display: block;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--accent-fg);
}

.moment-title {
  margin: 10px 0 0;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: var(--text);
  text-wrap: balance;
}

.moment-body {
  margin-top: 26px;
}

.moment-text {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.85;
  color: var(--text-secondary);
  white-space: pre-line;
}

.moment-text + .moment-text {
  margin-top: 14px;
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

@media (max-width: 680px) {
  .moment-title {
    font-size: 26px;
  }

  .moment-text {
    font-size: 14.5px;
    line-height: 1.85;
  }

  .moment-figure img {
    max-height: 360px;
  }
}
</style>
