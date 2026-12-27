<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { getMomentBySlug, getMomentParagraphs, getSortedMoments } from '../data/moments.js'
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

const sortedMoments = computed(() => getSortedMoments())
const currentIndex = computed(() =>
  sortedMoments.value.findIndex((item) => item.slug === props.slug),
)
const olderMoment = computed(() => sortedMoments.value[currentIndex.value + 1] || null)
const newerMoment = computed(() => sortedMoments.value[currentIndex.value - 1] || null)

const viewerIndex = ref(null)

function openViewer(index) {
  viewerIndex.value = index
}

function closeViewer() {
  viewerIndex.value = null
}

function prevImage() {
  if (viewerIndex.value === null) return
  viewerIndex.value = (viewerIndex.value - 1 + images.value.length) % images.value.length
}

function nextImage() {
  if (viewerIndex.value === null) return
  viewerIndex.value = (viewerIndex.value + 1) % images.value.length
}

function onKeydown(event) {
  if (viewerIndex.value === null) return
  if (event.key === 'Escape') closeViewer()
  else if (event.key === 'ArrowLeft') prevImage()
  else if (event.key === 'ArrowRight') nextImage()
}

watch(
  () => props.slug,
  () => {
    viewerIndex.value = null
  },
)

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <NotFoundView v-if="!moment" />

  <div v-else class="container page moment-detail">
    <article class="moment-main">
      <header class="moment-head">
        <h1 v-if="moment.title" class="moment-title">{{ moment.title }}</h1>
        <time class="moment-date" :datetime="moment.date.replaceAll('.', '-')">{{ moment.date }}</time>
      </header>

      <div class="moment-body">
        <div v-if="images.length" class="moment-images">
          <figure v-for="(image, index) in images" :key="`${image}-${index}`" class="moment-figure">
            <button
              type="button"
              class="moment-image-btn"
              :aria-label="`查看第 ${index + 1} 张配图`"
              @click="openViewer(index)"
            >
              <img :src="image" :alt="`${moment.title || moment.date} 配图 ${index + 1}`" loading="lazy" />
            </button>
          </figure>
        </div>
        <p v-for="(paragraph, index) in paragraphs" :key="index" class="moment-text">{{ paragraph }}</p>
      </div>

      <nav v-if="olderMoment || newerMoment" class="moment-nav" aria-label="上一篇与下一篇">
        <RouterLink
          v-if="olderMoment"
          class="moment-nav-item prev"
          :to="`/moments/${olderMoment.slug}`"
        >
          <span class="nav-label">上一篇</span>
          <span class="nav-title">{{ olderMoment.title }}</span>
        </RouterLink>
        <RouterLink
          v-if="newerMoment"
          class="moment-nav-item next"
          :to="`/moments/${newerMoment.slug}`"
        >
          <span class="nav-label">下一篇</span>
          <span class="nav-title">{{ newerMoment.title }}</span>
        </RouterLink>
      </nav>

      <RouterLink class="end-link" to="/moments">
        <span class="end-arrow" aria-hidden="true">←</span> 全部碎碎念
      </RouterLink>
    </article>

    <div
      v-if="viewerIndex !== null"
      class="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="图片预览"
      @click.self="closeViewer"
    >
      <div class="lightbox-inner">
        <button
          class="lightbox-close"
          type="button"
          aria-label="关闭图片预览"
          @click="closeViewer"
        >×</button>
        <img
          class="lightbox-img"
          :src="images[viewerIndex]"
          :alt="`${moment.title || moment.date} 配图 ${viewerIndex + 1}`"
        />
        <div class="lightbox-bar">
          <button
            v-if="images.length > 1"
            class="lightbox-nav"
            type="button"
            aria-label="上一张"
            @click="prevImage"
          >←</button>
          <span class="lightbox-count">{{ viewerIndex + 1 }} / {{ images.length }}</span>
          <button
            v-if="images.length > 1"
            class="lightbox-nav"
            type="button"
            aria-label="下一张"
            @click="nextImage"
          >→</button>
        </div>
      </div>
    </div>
  </div>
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

.moment-image-btn {
  display: block;
  padding: 0;
  background: none;
  border: 0;
  cursor: zoom-in;
}

.moment-image-btn img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 420px;
}

.moment-nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px;
  margin-top: 44px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}

.moment-nav-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 2px 0;
}

.moment-nav-item.next {
  grid-column: 2;
  text-align: right;
  align-items: flex-end;
}

.nav-label {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
  transition: color 0.14s;
}

.nav-title {
  max-width: 100%;
  overflow: hidden;
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.14s;
}

.moment-nav-item:hover .nav-label,
.moment-nav-item:hover .nav-title {
  color: var(--accent-fg);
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

.moment-nav + .end-link {
  margin-top: 28px;
}

.end-link:hover {
  color: var(--accent-emphasis);
}

.lightbox {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px;
  background: rgba(31, 35, 40, 0.82);
  backdrop-filter: blur(4px);
}

.lightbox-inner {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  max-width: min(1100px, 100%);
  max-height: 100%;
}

.lightbox-img {
  display: block;
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: calc(100vh - 130px);
  background: var(--bg);
  border-radius: 8px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
  object-fit: contain;
}

.lightbox-close {
  position: absolute;
  top: -12px;
  right: -12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  font-size: 20px;
  line-height: 1;
  color: #ffffff;
  background: rgba(17, 24, 39, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.14s;
}

.lightbox-close:hover {
  background: rgba(55, 65, 81, 0.95);
}

.lightbox-bar {
  display: flex;
  align-items: center;
  gap: 14px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: #ffffff;
}

.lightbox-nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  font-size: 14px;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.14s;
}

.lightbox-nav:hover {
  background: rgba(255, 255, 255, 0.24);
}

.lightbox-count {
  min-width: 52px;
  text-align: center;
  font-variant-numeric: tabular-nums;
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

  .moment-nav {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .moment-nav-item.next,
  .moment-nav-item.prev {
    grid-column: auto;
    text-align: left;
    align-items: flex-start;
  }

  .lightbox {
    padding: 16px;
  }

  .lightbox-close {
    top: -8px;
    right: -8px;
  }
}
</style>
