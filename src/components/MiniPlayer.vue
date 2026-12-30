<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useMusicPlayer } from '../composables/useMusicPlayer.js'

const CARD_WIDTH = 320
const CARD_HEIGHT = 110
const COMPACT_SIZE = 56
const EDGE_MARGIN = 8
const INITIAL_MARGIN = 40
const SNAP_THRESHOLD = 32
const DRAG_THRESHOLD = 5

const route = useRoute()
const {
  tracks,
  isPlaying,
  hasStarted,
  currentTime,
  duration,
  currentTrack,
  togglePlay,
  prevTrack,
  nextTrack,
  seek,
} = useMusicPlayer()

const visible = computed(
  () =>
    route.name !== 'interests' &&
    hasStarted.value &&
    Boolean(currentTrack.value.src),
)

const position = ref(initialPosition())
const compact = ref(false)
const snapEdge = ref(null)
const dragging = ref(false)

let dragState = null
let dragMoved = false

function viewport() {
  return {
    width: window.innerWidth || 1024,
    height: window.innerHeight || 768,
  }
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

function getTopLimit() {
  const header = document.querySelector('.site-header')
  const bottom = header?.getBoundingClientRect?.().bottom || 0
  return bottom + EDGE_MARGIN
}

function clampToViewport(point, width, height) {
  const { width: vw, height: vh } = viewport()
  return {
    x: clamp(point.x, 0, vw - width),
    y: clamp(point.y, getTopLimit(), vh - height),
  }
}

function initialPosition() {
  const { width, height } = viewport()
  return clampToViewport(
    {
      x: width - CARD_WIDTH - INITIAL_MARGIN,
      y: height - CARD_HEIGHT - INITIAL_MARGIN,
    },
    CARD_WIDTH,
    CARD_HEIGHT,
  )
}

const cardStyle = computed(() => ({
  left: `${position.value.x}px`,
  top: `${position.value.y}px`,
}))

function expandCard() {
  if (!compact.value) return
  const { width: vw } = viewport()
  const centerY = position.value.y + COMPACT_SIZE / 2
  const x =
    snapEdge.value === 'left'
      ? EDGE_MARGIN
      : vw - CARD_WIDTH - EDGE_MARGIN
  const y = centerY - CARD_HEIGHT / 2

  compact.value = false
  snapEdge.value = null
  position.value = clampToViewport({ x, y }, CARD_WIDTH, CARD_HEIGHT)
}

function snapToEdge(edge) {
  const { width: vw } = viewport()
  const centerY = position.value.y + CARD_HEIGHT / 2
  const x = edge === 'left' ? EDGE_MARGIN : vw - COMPACT_SIZE - EDGE_MARGIN
  const y = centerY - COMPACT_SIZE / 2

  compact.value = true
  snapEdge.value = edge
  position.value = clampToViewport({ x, y }, COMPACT_SIZE, COMPACT_SIZE)
}

function snapOrStay() {
  const { width: vw } = viewport()
  const { x } = position.value
  const distances = {
    left: x,
    right: vw - (x + CARD_WIDTH),
  }

  let nearest = null
  let min = SNAP_THRESHOLD
  for (const edge of ['left', 'right']) {
    if (distances[edge] < min) {
      min = distances[edge]
      nearest = edge
    }
  }

  if (!nearest) {
    compact.value = false
    snapEdge.value = null
    return
  }
  snapToEdge(nearest)
}

function onResize() {
  if (snapEdge.value) {
    const { width: vw } = viewport()
    let { x, y } = position.value
    x =
      snapEdge.value === 'left'
        ? EDGE_MARGIN
        : vw - COMPACT_SIZE - EDGE_MARGIN
    position.value = clampToViewport({ x, y }, COMPACT_SIZE, COMPACT_SIZE)
    return
  }
  position.value = clampToViewport(position.value, CARD_WIDTH, CARD_HEIGHT)
}

function isInteractive(target) {
  return Boolean(target?.closest?.('button:not(.compact-main), input'))
}

function stopDrag() {
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
  dragState = null
  dragging.value = false
}

function onPointerDown(event) {
  if (event.button !== 0 || isInteractive(event.target)) return
  dragState = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    originX: position.value.x,
    originY: position.value.y,
    moved: false,
  }
  dragMoved = false
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

function onPointerMove(event) {
  if (!dragState || event.pointerId !== dragState.pointerId) return
  const dx = event.clientX - dragState.startX
  const dy = event.clientY - dragState.startY

  if (!dragState.moved) {
    if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return
    dragState.moved = true
    dragging.value = true
    if (compact.value) {
      compact.value = false
      snapEdge.value = null
      const nextOrigin = clampToViewport(
        { x: dragState.originX, y: dragState.originY },
        CARD_WIDTH,
        CARD_HEIGHT,
      )
      dragState.originX = nextOrigin.x
      dragState.originY = nextOrigin.y
      dragState.startX = event.clientX
      dragState.startY = event.clientY
      position.value = nextOrigin
      return
    }
  }

  event.preventDefault()
  position.value = clampToViewport(
    { x: dragState.originX + dx, y: dragState.originY + dy },
    CARD_WIDTH,
    CARD_HEIGHT,
  )
}

function onPointerUp(event) {
  if (!dragState) return
  if (
    event.pointerId !== undefined &&
    dragState.pointerId !== undefined &&
    event.pointerId !== dragState.pointerId
  ) {
    return
  }
  const moved = dragState.moved
  stopDrag()
  if (!moved) return
  dragMoved = true
  setTimeout(() => {
    dragMoved = false
  }, 0)
  snapOrStay()
}

function onClickCapture(event) {
  if (!dragMoved) return
  event.preventDefault()
  event.stopPropagation()
  dragMoved = false
}

onMounted(() => {
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  stopDrag()
})

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00'
  const minutes = Math.floor(seconds / 60)
  const rest = Math.floor(seconds % 60)
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

function onSeek(event) {
  seek(event.target.value)
}
</script>

<template>
  <aside
    v-if="visible"
    class="mini-player"
    :class="{ compact, dragging }"
    :style="cardStyle"
    aria-label="音乐播放器"
    @pointerdown="onPointerDown"
    @click.capture="onClickCapture"
    @dragstart.prevent
  >
    <template v-if="compact">
      <div class="compact-face">
        <img v-if="currentTrack.cover" :src="currentTrack.cover" alt="" draggable="false" />
        <svg
          v-else
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path d="M9 18V6l10-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="16.5" cy="16" r="2.5" />
        </svg>
      </div>
      <button
        class="compact-main"
        type="button"
        :aria-label="`展开音乐播放器：${currentTrack.title}`"
        @click="expandCard"
      ></button>
      <button
        class="compact-toggle"
        type="button"
        :aria-label="isPlaying ? '暂停' : '播放'"
        @click="togglePlay"
      >
        <svg v-if="isPlaying" width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M4.5 3h2.2v10H4.5zM9.3 3h2.2v10H9.3z" />
        </svg>
        <svg v-else width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M5 3.2v9.6L12.8 8 5 3.2Z" />
        </svg>
      </button>
    </template>

    <template v-else>
      <div class="player-top">
        <RouterLink class="mini-track" to="/interests" aria-label="返回喜好页音乐播放器">
          <span class="mini-cover">
            <img v-if="currentTrack.cover" :src="currentTrack.cover" alt="" draggable="false" />
            <svg
              v-else
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <path d="M9 18V6l10-2v12" />
              <circle cx="6.5" cy="18" r="2.5" />
              <circle cx="16.5" cy="16" r="2.5" />
            </svg>
          </span>
          <span class="mini-meta">
            <span class="mini-title">{{ currentTrack.title }}</span>
            <span class="mini-artist">{{ currentTrack.artist }}</span>
          </span>
        </RouterLink>

        <div class="mini-controls">
          <button
            class="mini-btn"
            type="button"
            aria-label="上一首"
            :disabled="tracks.length < 2"
            @click="prevTrack"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4 3h1.5v10H4zM12 3v10L5.5 8 12 3z" />
            </svg>
          </button>
          <button
            class="mini-btn mini-play"
            type="button"
            :aria-label="isPlaying ? '暂停' : '播放'"
            @click="togglePlay"
          >
            <svg v-if="isPlaying" width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4.5 3h2.2v10H4.5zM9.3 3h2.2v10H9.3z" />
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M5 3.2v9.6L12.8 8 5 3.2Z" />
            </svg>
          </button>
          <button
            class="mini-btn"
            type="button"
            aria-label="下一首"
            :disabled="tracks.length < 2"
            @click="nextTrack"
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M10.5 3H12v10h-1.5zM4 3v10l6.5-5L4 3z" />
            </svg>
          </button>
        </div>
      </div>

      <div class="mini-progress">
        <span class="mini-time">{{ formatTime(currentTime) }}</span>
        <input
          class="mini-range"
          type="range"
          min="0"
          :max="duration > 0 ? duration : 1"
          step="0.1"
          :value="currentTime"
          aria-label="播放进度"
          @input="onSeek"
        />
        <span class="mini-time">{{ formatTime(duration) }}</span>
      </div>
    </template>
  </aside>
</template>

<style scoped>
.mini-player {
  position: fixed;
  z-index: 40;
  overflow: hidden;
  background: var(--bg-glass);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 12px 32px rgba(31, 35, 40, 0.14), var(--shadow-sm);
  cursor: grab;
  touch-action: none;
  user-select: none;
  transition: left 0.22s ease, top 0.22s ease, width 0.22s ease, height 0.22s ease,
    border-radius 0.22s ease;
}

.mini-player:not(.compact) {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  width: 320px;
  height: 110px;
  padding: 12px 14px;
}

.mini-player:not(.compact)::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 3px;
  background: linear-gradient(90deg, var(--accent) 0%, var(--done) 100%);
}

.mini-player.dragging {
  cursor: grabbing;
  transition: none;
  box-shadow: 0 16px 40px rgba(31, 35, 40, 0.2), var(--shadow-md);
}

.mini-player.compact {
  width: 56px;
  height: 56px;
  padding: 0;
  border-radius: 16px;
}

.player-top {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.mini-track {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  border-radius: 8px;
  cursor: pointer;
}

.mini-cover {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  overflow: hidden;
  color: var(--accent-fg);
  background: linear-gradient(160deg, var(--soft) 0%, var(--accent-subtle) 100%);
  border: 1px solid var(--accent-muted);
  border-radius: 8px;
}

.mini-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mini-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.mini-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  transition: color 0.12s;
}

.mini-track:hover .mini-title {
  color: var(--accent-fg);
}

.mini-artist {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  color: var(--muted);
}

.mini-controls {
  display: flex;
  flex: none;
  align-items: center;
  gap: 5px;
}

.mini-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  color: var(--text-secondary);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 50%;
  cursor: pointer;
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.mini-btn:hover:not(:disabled) {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-soft);
}

.mini-btn:disabled {
  cursor: default;
  opacity: 0.4;
}

.mini-play {
  width: 32px;
  height: 32px;
  color: #ffffff;
  background: var(--accent-emphasis);
  border-color: var(--accent-emphasis);
  box-shadow: var(--shadow-sm);
}

.mini-play:hover:not(:disabled) {
  color: #ffffff;
  background: var(--accent-button-hover);
  border-color: var(--accent-button-hover);
}

.mini-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.mini-time {
  flex: none;
  font-family: var(--font-mono);
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
}

.mini-range {
  flex: 1;
  min-width: 0;
  accent-color: var(--accent);
  cursor: pointer;
}

.compact-face {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: var(--accent-fg);
  background: linear-gradient(160deg, var(--soft) 0%, var(--accent-subtle) 100%);
}

.compact-face img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

.compact-main {
  position: absolute;
  inset: 0;
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 16px;
  cursor: pointer;
}

.compact-toggle {
  position: absolute;
  right: 4px;
  bottom: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  color: #ffffff;
  background: var(--accent-emphasis);
  border: 1px solid rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: background 0.14s;
}

.compact-toggle:hover {
  background: var(--accent-button-hover);
}
</style>
