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
    '/': '← 返回首页',
    '/about': '← 返回关于',
    '/works': '← 返回作品',
  }
  return labels[backTarget.value] || '← 返回'
})
</script>

<template>
  <NotFoundView v-if="!project" />

  <article v-else class="container page project-detail">
    <RouterLink class="back" :to="backTarget">{{ backLabel }}</RouterLink>

    <header class="detail-head">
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
      <section aria-labelledby="detail-description">
        <div class="section-head">
          <span class="section-index" aria-hidden="true">01</span>
          <h2 id="detail-description">项目简介</h2>
        </div>
        <div class="section-card">
          <p>{{ project.description }}</p>
        </div>
      </section>

      <section aria-labelledby="detail-role">
        <div class="section-head">
          <span class="section-index" aria-hidden="true">02</span>
          <h2 id="detail-role">个人职责</h2>
        </div>
        <div class="section-card">
          <p>{{ project.role }}</p>
        </div>
      </section>

      <section aria-labelledby="detail-highlights">
        <div class="section-head">
          <span class="section-index" aria-hidden="true">03</span>
          <h2 id="detail-highlights">技术要点</h2>
        </div>
        <div class="section-card">
          <ul class="highlights">
            <li v-for="highlight in project.highlights" :key="highlight">{{ highlight }}</li>
          </ul>
        </div>
      </section>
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
.back {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  margin-bottom: 20px;
  padding: 0 12px;
  font-size: 12.5px;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  transition: border-color 0.14s, color 0.14s;
}

.back:hover {
  color: var(--accent);
  border-color: var(--accent-soft);
}

.detail-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 40px;
  align-items: start;
  padding-bottom: 28px;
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
  color: #374151;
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
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.meta-list {
  display: grid;
  gap: 10px;
  margin: 0;
  font-size: 13px;
  color: #374151;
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
  color: var(--accent);
  border-color: var(--accent-soft);
}

.link-btn.primary {
  color: #ffffff;
  background: #111827;
  border-color: #111827;
}

.link-btn.primary:hover {
  color: #ffffff;
  background: #1f2937;
  border-color: #1f2937;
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
  background: var(--soft);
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
  background: rgba(17, 24, 39, 0.8);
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
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 28px;
}

.detail-body > section {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.detail-body > section:last-child {
  grid-column: 1 / -1;
}

.section-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.section-index {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--accent);
}

.section-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
}

.section-card {
  flex: 1;
  padding: 22px 24px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.section-card p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.85;
  color: #374151;
}

.highlights {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 10px 28px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.highlights li {
  position: relative;
  padding-left: 16px;
  font-size: 14.5px;
  line-height: 1.8;
  color: #374151;
}

.highlights li::before {
  content: '';
  position: absolute;
  top: 0.78em;
  left: 2px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
}

@media (max-width: 900px) {
  .detail-head {
    grid-template-columns: 1fr;
    gap: 22px;
    padding-bottom: 22px;
  }

  .detail-body {
    grid-template-columns: 1fr;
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

  .detail-body {
    grid-template-columns: 1fr;
    gap: 22px;
  }

  .section-card {
    padding: 18px;
  }
}
</style>
