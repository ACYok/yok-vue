<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getProjectBySlug } from '../data/projects.js'
import NotFoundView from './NotFoundView.vue'

const props = defineProps({
  slug: { type: String, required: true },
})

const project = computed(() => getProjectBySlug(props.slug))
const images = computed(() => {
  const current = project.value
  if (!current) return []
  if (Array.isArray(current.images) && current.images.length) {
    return current.images.filter(Boolean)
  }
  return current.cover ? [current.cover] : []
})
const route = useRoute()

const galleryRef = ref(null)
const galleryWidth = ref(0)
const imageRatios = ref({})
const GALLERY_GAP = 16
const TARGET_ROW_HEIGHT = 220

function onGalleryImageLoad(index, event) {
  const { naturalWidth, naturalHeight } = event.target
  if (!naturalWidth || !naturalHeight) return
  imageRatios.value = {
    ...imageRatios.value,
    [index]: naturalWidth / naturalHeight,
  }
}

function updateGalleryWidth() {
  galleryWidth.value = galleryRef.value?.clientWidth || 0
}

const galleryItems = computed(() => {
  const list = images.value
  const width = galleryWidth.value
  if (!list.length) return []
  if (!width || width <= 760) {
    return list.map((_, index) => ({ index, style: null }))
  }

  const ratios = list.map((_, index) => imageRatios.value[index] || 4 / 3)
  const rows = []
  let row = []
  let rowSum = 0

  ratios.forEach((ratio, index) => {
    const nextSum = rowSum + ratio
    const nextWidth = nextSum * TARGET_ROW_HEIGHT + GALLERY_GAP * row.length
    if (row.length && nextWidth > width) {
      rows.push({ items: row, sum: rowSum })
      row = []
      rowSum = 0
    }
    row.push({ index, ratio })
    rowSum += ratio
  })
  if (row.length) rows.push({ items: row, sum: rowSum })

  const result = []
  let previousHeight = TARGET_ROW_HEIGHT

  rows.forEach((rowData, rowIndex) => {
    const count = rowData.items.length
    const gaps = GALLERY_GAP * (count - 1)
    const isLast = rowIndex === rows.length - 1
    const filledHeight = (width - gaps) / rowData.sum
    let height

    if (isLast && rowIndex > 0) {
      height =
        count === 1 || filledHeight > previousHeight * 1.25
          ? previousHeight
          : filledHeight
    } else {
      const maxStretch = TARGET_ROW_HEIGHT * (count === 1 ? 1.8 : 3.5)
      height = filledHeight <= maxStretch ? filledHeight : TARGET_ROW_HEIGHT
    }

    previousHeight = height
    rowData.items.forEach((item) => {
      result[item.index] = {
        index: item.index,
        style: {
          flex: '0 0 auto',
          width: `${item.ratio * height}px`,
          height: `${height}px`,
        },
      }
    })
  })
  return result
})

function galleryItemStyle(index) {
  const ratio = imageRatios.value[index] || 4 / 3
  const layoutStyle = galleryItems.value[index]?.style || {}
  return { '--ratio': ratio, ...layoutStyle }
}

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
    imageRatios.value = {}
  },
)

let galleryObserver

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', updateGalleryWidth)
  updateGalleryWidth()
  if (typeof ResizeObserver !== 'undefined' && galleryRef.value) {
    galleryObserver = new ResizeObserver(updateGalleryWidth)
    galleryObserver.observe(galleryRef.value)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', updateGalleryWidth)
  galleryObserver?.disconnect()
})

const backTarget = computed(() => {
  const raw = route?.query?.from
  const from = Array.isArray(raw) ? raw[0] : raw
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//')) {
    return '/works'
  }
  if (from === route?.path) return '/works'
  return from
})

const backLabel = computed(() => {
  const labels = {
    '/': '返回首页',
    '/about': '返回关于',
    '/works': '返回作品',
  }
  return labels[backTarget.value] || '返回'
})
</script>

<template>
  <NotFoundView v-if="!project" />

  <article v-else class="container page project-detail">
    <header class="detail-head">
      <div class="head-top">
        <RouterLink class="back" :to="backTarget">
          <span class="back-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6">
              <path d="M9.5 3.5 5 8l4.5 4.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="back-text">{{ backLabel }}</span>
        </RouterLink>
        <nav class="crumb" aria-label="面包屑">
          <RouterLink to="/works">作品</RouterLink>
          <span class="crumb-sep" aria-hidden="true">/</span>
          <span class="crumb-current" aria-current="page">{{ project.name }}</span>
        </nav>
      </div>

      <div class="head-main">
        <p class="eyebrow">PROJECT</p>
        <h1>
          {{ project.name }}
          <span class="slug">{{ project.slug }}</span>
        </h1>
        <p class="summary">{{ project.summary }}</p>
        <div class="tags">
          <span v-for="tag in project.tags" :key="tag">{{ tag }}</span>
        </div>
      </div>

      <aside class="head-meta" aria-label="项目信息">
        <dl class="meta-list">
          <div>
            <dt>year</dt>
            <dd>{{ project.year }}</dd>
          </div>
          <div>
            <dt>category</dt>
            <dd>{{ project.category || '—' }}</dd>
          </div>
          <div>
            <dt>languages</dt>
            <dd class="meta-langs">
              <span v-for="lang in project.languages" :key="lang.name" class="meta-lang">
                <i class="lang-dot" :style="{ background: lang.color }"></i>
                {{ lang.name }}
              </span>
            </dd>
          </div>
        </dl>

        <div v-if="project.links.github || project.links.demo" class="links">
          <a
            v-if="project.links.github"
            class="link-btn"
            :href="project.links.github"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub（在新标签页打开）"
          >GitHub<span class="ext" aria-hidden="true">↗</span></a>
          <a
            v-if="project.links.demo"
            class="link-btn primary"
            :href="project.links.demo"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="在线演示（在新标签页打开）"
          >在线演示<span class="ext" aria-hidden="true">↗</span></a>
        </div>
      </aside>
    </header>

    <div v-if="images.length === 1" class="cover">
      <img
        class="cover-img"
        :src="images[0]"
        :alt="`${project.name} 项目图片 1`"
      />
    </div>

    <div v-else-if="images.length > 1" ref="galleryRef" class="gallery">
      <button
        v-for="(image, index) in images"
        :key="image + index"
        type="button"
        class="gallery-item"
        :style="galleryItemStyle(index)"
        :aria-label="`查看 ${project.name} 项目图片 ${index + 1}`"
        @click="openViewer(index)"
      >
        <img
          :src="image"
          :alt="`${project.name} 项目图片 ${index + 1}`"
          loading="lazy"
          @load="onGalleryImageLoad(index, $event)"
        />
      </button>
    </div>

    <div v-else class="cover">
      <span class="cover-placeholder">（项目封面占位）</span>
    </div>

    <div class="detail-body">
      <div class="readme-bar">
        <span class="readme-tab">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm7.251 10.324.004-5.073-.002-2.253A2.25 2.25 0 0 0 5.003 2.5H1.5v9h3.757a3.75 3.75 0 0 1 1.994.574ZM8.755 4.75l-.004 7.322a3.752 3.752 0 0 1 1.992-.572H14.5v-9h-3.495a2.25 2.25 0 0 0-2.25 2.25Z" />
          </svg>
          README.md
        </span>
        <span class="readme-meta">{{ project.slug }}</span>
      </div>

      <div class="readme-body">
        <section class="md-section" aria-labelledby="detail-description">
          <h2 id="detail-description">
            <span class="md-index" aria-hidden="true">01</span>
            项目简介
          </h2>
          <p class="md-text">{{ project.description }}</p>
        </section>

        <section class="md-section" aria-labelledby="detail-role">
          <h2 id="detail-role">
            <span class="md-index" aria-hidden="true">02</span>
            个人职责
          </h2>
          <p class="md-text">{{ project.role }}</p>
        </section>

        <section class="md-section" aria-labelledby="detail-highlights">
          <h2 id="detail-highlights">
            <span class="md-index" aria-hidden="true">03</span>
            技术要点
          </h2>
          <ul class="md-list">
            <li v-for="highlight in project.highlights" :key="highlight">{{ highlight }}</li>
          </ul>
        </section>
      </div>
    </div>

    <div
      v-if="viewerIndex !== null"
      class="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="项目图片预览"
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
          :alt="`${project.name} 项目图片 ${viewerIndex + 1}`"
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
  </article>
</template>

<style scoped>
.project-detail {
  padding-top: 28px;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: 36px;
  padding: 4px 14px 4px 4px;
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  transition: color 0.14s, border-color 0.14s;
}

.back-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 26px;
  height: 26px;
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-radius: 4px;
  transition: color 0.14s, background 0.14s;
}

.back:hover {
  color: var(--accent-fg);
  border-color: var(--accent-soft);
}

.back:hover .back-icon {
  color: var(--accent-fg);
  background: var(--tint-strong);
}

.detail-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  column-gap: 40px;
  row-gap: 18px;
  align-items: start;
  padding-bottom: 28px;
  border-bottom: 1px solid var(--border);
}

.head-top {
  display: flex;
  grid-column: 1 / -1;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-width: 0;
}

.crumb {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 12.5px;
  color: var(--muted);
}

.crumb a {
  flex: none;
  transition: color 0.14s;
}

.crumb a:hover {
  color: var(--accent-fg);
}

.crumb-sep {
  flex: none;
  font-family: var(--font-mono);
  color: var(--line-strong);
}

.crumb-current {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
  color: var(--text);
}

.eyebrow {
  margin: 0 0 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--accent-fg);
}

h1 {
  margin: 0 0 12px;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
}

.slug {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--muted);
}

.summary {
  max-width: 720px;
  margin: 0 0 16px;
  font-size: 15px;
  line-height: 1.85;
  color: var(--text-secondary);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.tags span {
  padding: 2px 9px;
  font-size: 11.5px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.head-meta {
  padding: 18px 20px;
  background: linear-gradient(180deg, var(--bg) 0%, var(--tint-bg) 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow-sm);
}

.meta-list {
  display: grid;
  gap: 10px;
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
}

.meta-list > div {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 10px;
  align-items: baseline;
  min-width: 0;
}

.meta-list dt {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.meta-list dd {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta-list .meta-langs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  overflow: visible;
  white-space: normal;
}

.meta-list .meta-lang {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.lang-dot {
  display: inline-block;
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.link-btn {
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 36px;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  white-space: nowrap;
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.link-btn:hover {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-soft);
}

.link-btn.primary {
  color: #ffffff;
  background: var(--accent-emphasis);
  border-color: var(--accent-emphasis);
  box-shadow: var(--shadow-sm);
}

.link-btn.primary:hover {
  color: #ffffff;
  background: var(--accent-button-hover);
  border-color: var(--accent-button-hover);
}

.link-btn .ext {
  font-size: 10px;
  opacity: 0.85;
}

.cover {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 24px 0 28px;
  overflow: hidden;
  background: linear-gradient(160deg, var(--soft) 0%, var(--accent-subtle) 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.cover-img {
  display: block;
  width: auto;
  max-width: 100%;
  height: auto;
  max-height: 520px;
}

.cover-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 280px;
  font-size: 13px;
  color: var(--muted);
}

.gallery {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 16px;
  margin: 24px 0 28px;
}

.gallery-item {
  display: block;
  flex: 1 1 260px;
  aspect-ratio: var(--ratio, 4 / 3);
  max-width: 100%;
  padding: 0;
  overflow: hidden;
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  cursor: zoom-in;
  transition: border-color 0.14s;
}

.gallery-item:hover {
  border-color: var(--accent-soft);
}

.gallery-item img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}

.gallery-item:hover img {
  transform: scale(1.03);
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

.detail-body {
  overflow: hidden;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.readme-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 46px;
  padding: 0 20px;
  background: var(--soft);
  border-bottom: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
}

.readme-tab {
  display: inline-flex;
  align-items: center;
  align-self: stretch;
  gap: 7px;
  margin-bottom: -1px;
  padding: 0 4px;
  font-weight: 600;
  color: var(--accent-fg);
  border-bottom: 2px solid var(--accent-soft);
}

.readme-tab svg {
  color: var(--accent);
}

.readme-meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
}

.readme-body {
  display: grid;
  gap: 30px;
  padding: 30px 32px 34px;
}

.md-section {
  min-width: 0;
}

.md-index {
  flex: none;
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.08em;
  color: var(--accent-fg);
}

.md-section h2 {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin: 0 0 14px;
  padding-bottom: 10px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: -0.01em;
  border-bottom: 1px solid var(--border);
}

.md-text {
  max-width: 1400px;
  margin: 0;
  font-size: 15.5px;
  line-height: 1.85;
  color: var(--text-secondary);
}

.md-list {
  display: grid;
  gap: 10px;
  max-width: 1400px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.md-list li {
  position: relative;
  padding-left: 18px;
  font-size: 15px;
  line-height: 1.8;
  color: var(--text-secondary);
}

.md-list li::before {
  content: '';
  position: absolute;
  top: 0.8em;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
}

@media (max-width: 900px) {
  .detail-head {
    grid-template-columns: 1fr;
    row-gap: 18px;
    padding-bottom: 22px;
  }

  .readme-body {
    padding: 26px 24px 28px;
  }
}

@media (max-width: 760px) {
  .gallery {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
    margin: 20px 0 24px;
  }

  .gallery-item {
    flex: 0 0 auto;
    width: 100%;
    height: auto;
    aspect-ratio: var(--ratio, 4 / 3);
    margin-left: 0 !important;
  }

  .gallery-item img {
    height: auto;
    object-fit: contain;
  }

  .lightbox {
    padding: 16px;
  }

  .lightbox-close {
    top: -8px;
    right: -8px;
  }
}

@media (max-width: 640px) {
  .project-detail {
    padding-top: 20px;
  }

  .head-top {
    gap: 10px;
  }

  .crumb {
    font-size: 12px;
  }

  h1 {
    font-size: 26px;
  }

  .summary {
    font-size: 14.5px;
  }

  .cover {
    margin: 20px 0 24px;
  }

  .cover-img {
    max-height: 320px;
  }

  .cover-placeholder {
    height: 200px;
  }

  .readme-bar {
    padding: 0 14px;
  }

  .readme-body {
    gap: 24px;
    padding: 22px 18px 26px;
  }

  .md-section h2 {
    margin-bottom: 12px;
    padding-bottom: 8px;
    font-size: 16px;
  }

  .md-text {
    font-size: 14.5px;
    line-height: 1.85;
  }

  .md-list {
    gap: 9px;
  }

  .md-list li {
    font-size: 14.5px;
  }
}
</style>
