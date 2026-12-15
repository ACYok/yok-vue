<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { interests } from '../data/interests.js'

const props = defineProps({
  groups: { type: Array, default: () => interests },
})

const musicGroup = computed(() =>
  props.groups.find((group) => group.type === 'music' && group.items.length > 0),
)
const cardGroups = computed(() =>
  props.groups.filter((group) => group.type !== 'music' && group.items.length > 0),
)
const visibleGroups = computed(() =>
  props.groups.filter((group) => group.items.length > 0),
)
const totalItems = computed(() =>
  visibleGroups.value.reduce((sum, group) => sum + group.items.length, 0),
)
const cardStartIndex = computed(() => (musicGroup.value ? 2 : 1))
const tracks = computed(() => musicGroup.value?.items || [])

const audioRef = ref(null)
const currentIndex = ref(0)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)

const currentTrack = computed(
  () => tracks.value[currentIndex.value] || tracks.value[0] || { title: '', artist: '', cover: '', src: '' },
)
const playerStatus = computed(() => (isPlaying.value ? 'NOW PLAYING' : 'READY TO PLAY'))

watch(
  () => tracks.value.length,
  (length) => {
    if (currentIndex.value >= length) currentIndex.value = 0
  },
)

function formatCount(count) {
  return String(count).padStart(2, '0')
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00'
  const minutes = Math.floor(seconds / 60)
  const rest = Math.floor(seconds % 60)
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

async function playCurrent() {
  const audio = audioRef.value
  if (!audio || !currentTrack.value.src) return
  try {
    await audio.play()
  } catch {
    isPlaying.value = false
  }
}

function togglePlay() {
  const audio = audioRef.value
  if (!audio || !currentTrack.value.src) return
  if (isPlaying.value) audio.pause()
  else playCurrent()
}

function changeTrack(index, autoplay) {
  const length = tracks.value.length
  if (!length) return
  currentIndex.value = (index + length) % length
  currentTime.value = 0
  duration.value = 0
  isPlaying.value = false
  nextTick(() => {
    if (autoplay) playCurrent()
  })
}

function selectTrack(index) {
  if (index === currentIndex.value) {
    togglePlay()
    return
  }
  changeTrack(index, true)
}

function prevTrack() {
  changeTrack(currentIndex.value - 1, true)
}

function nextTrack() {
  changeTrack(currentIndex.value + 1, true)
}

function trackState(track, index) {
  if (!track.src) return '待添加'
  if (index !== currentIndex.value) return 'PLAY'
  return isPlaying.value ? 'PLAYING' : 'PAUSED'
}

function onTimeUpdate() {
  const audio = audioRef.value
  if (audio) currentTime.value = audio.currentTime || 0
}

function onLoadedMetadata() {
  const audio = audioRef.value
  duration.value = audio && Number.isFinite(audio.duration) ? audio.duration : 0
}

function onSeek(event) {
  const value = Number(event.target.value)
  currentTime.value = value
  const audio = audioRef.value
  if (audio && currentTrack.value.src) audio.currentTime = value
}

function onEnded() {
  if (tracks.value.length > 1) {
    changeTrack(currentIndex.value + 1, true)
    return
  }
  isPlaying.value = false
  currentTime.value = 0
}

onBeforeUnmount(() => {
  audioRef.value?.pause?.()
})
</script>

<template>
  <div class="container page interests-page">
    <header class="interests-head">
      <div class="head-text">
        <p class="eyebrow">INTERESTS</p>
        <h1>喜好</h1>
        <p class="head-sub">工作之外，会花时间在这些东西上。</p>
      </div>
      <p class="interests-meta">
        <span class="meta-value">{{ formatCount(visibleGroups.length) }}</span>
        <span class="meta-label">个分类</span>
        <span class="meta-sep" aria-hidden="true">/</span>
        <span class="meta-value">{{ formatCount(totalItems) }}</span>
        <span class="meta-label">条记录</span>
      </p>
    </header>

    <div class="interest-body">
      <section v-if="musicGroup" aria-labelledby="interest-music">
        <div class="section-head">
          <div class="section-title">
            <span class="section-index" aria-hidden="true">01</span>
            <h2 id="interest-music">{{ musicGroup.group }}</h2>
          </div>
          <span class="section-meta">{{ formatCount(tracks.length) }} {{ musicGroup.unit || '首' }}</span>
        </div>

        <div class="player">
          <audio
            ref="audioRef"
            class="player-audio"
            :src="currentTrack.src || undefined"
            preload="metadata"
            @play="isPlaying = true"
            @pause="isPlaying = false"
            @timeupdate="onTimeUpdate"
            @loadedmetadata="onLoadedMetadata"
            @ended="onEnded"
          ></audio>

          <div class="player-main">
            <div class="player-cover">
              <img v-if="currentTrack.cover" :src="currentTrack.cover" alt="" />
              <svg
                v-else
                width="44"
                height="44"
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

            <div class="player-info">
              <p class="player-kicker">{{ playerStatus }}</p>
              <h3 class="player-title">{{ currentTrack.title }}</h3>
              <p class="player-artist">{{ currentTrack.artist }}</p>

              <div class="player-controls">
                <button
                  class="ctrl-btn"
                  type="button"
                  aria-label="上一首"
                  :disabled="tracks.length < 2"
                  @click="prevTrack"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M4 3h1.5v10H4zM12 3v10L5.5 8 12 3z" />
                  </svg>
                </button>
                <button
                  class="ctrl-btn ctrl-play"
                  type="button"
                  :aria-label="isPlaying ? '暂停' : '播放'"
                  @click="togglePlay"
                >
                  <svg v-if="isPlaying" width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M4.5 3h2.2v10H4.5zM9.3 3h2.2v10H9.3z" />
                  </svg>
                  <svg v-else width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M5 3.2v9.6L12.8 8 5 3.2Z" />
                  </svg>
                </button>
                <button
                  class="ctrl-btn"
                  type="button"
                  aria-label="下一首"
                  :disabled="tracks.length < 2"
                  @click="nextTrack"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M10.5 3H12v10h-1.5zM4 3v10l6.5-5L4 3z" />
                  </svg>
                </button>
              </div>

              <div class="player-progress">
                <span class="time">{{ formatTime(currentTime) }}</span>
                <input
                  class="progress"
                  type="range"
                  min="0"
                  :max="duration > 0 ? duration : 1"
                  step="0.1"
                  :value="currentTime"
                  aria-label="播放进度"
                  @input="onSeek"
                />
                <span class="time">{{ formatTime(duration) }}</span>
              </div>
            </div>
          </div>

          <div class="playlist">
            <p class="playlist-label">PLAYLIST · 播放列表</p>
            <ul>
              <li v-for="(track, index) in tracks" :key="track.title + index">
                <button
                  class="track-btn"
                  :class="{ active: index === currentIndex }"
                  type="button"
                  @click="selectTrack(index)"
                >
                  <span class="track-index" aria-hidden="true">{{ formatCount(index + 1) }}</span>
                  <span class="track-info">
                    <span class="track-title">{{ track.title }}</span>
                    <span class="track-artist">{{ track.artist }}</span>
                  </span>
                  <span class="track-state" aria-hidden="true">{{ trackState(track, index) }}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section
        v-for="(group, index) in cardGroups"
        :key="group.group + index"
        :aria-labelledby="`interest-cards-${index}`"
      >
        <div class="section-head">
          <div class="section-title">
            <span class="section-index" aria-hidden="true">
              {{ formatCount(cardStartIndex + index) }}
            </span>
            <h2 :id="`interest-cards-${index}`">{{ group.group }}</h2>
          </div>
          <span class="section-meta">
            {{ formatCount(group.items.length) }} {{ group.unit || '项' }}
          </span>
        </div>

        <div class="card-grid">
          <article
            v-for="(item, itemIndex) in group.items"
            :key="item.title + itemIndex"
            class="showcase-card"
          >
            <div class="showcase-cover">
              <div class="cover-placeholder" aria-hidden="true">
                <svg
                  width="34"
                  height="34"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                >
                  <rect x="3" y="4.5" width="18" height="15" rx="2" />
                  <circle cx="8.5" cy="9.5" r="1.5" />
                  <path d="m4 17 4.5-4.5 3.5 3.5 2.5-2.5L20 18" />
                </svg>
                <span>（图片占位）</span>
              </div>
              <img
                v-if="item.cover"
                :src="item.cover"
                :alt="`${item.title} 图片`"
                loading="lazy"
                @error="(event) => (event.target.style.display = 'none')"
              />
            </div>

            <div class="showcase-body">
              <div class="showcase-top">
                <span class="showcase-index" aria-hidden="true">
                  {{ formatCount(itemIndex + 1) }}
                </span>
                <div v-if="item.tags?.length" class="showcase-tags">
                  <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
                </div>
              </div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.desc }}</p>
            </div>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.interests-head {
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
  color: var(--accent);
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

.interests-meta {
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
  color: var(--text);
}

.meta-label {
  font-size: 12.5px;
  color: var(--muted);
}

.meta-sep {
  margin: 0 4px;
  color: var(--line-strong);
}

.interest-body {
  display: grid;
  gap: 36px;
  margin-top: 28px;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.section-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.section-index {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.section-meta {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
}

/* 音乐播放器 */
.player {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 28px;
  align-items: center;
  padding: 26px 28px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.player-audio {
  display: none;
}

.player-main {
  display: flex;
  align-items: center;
  gap: 24px;
  min-width: 0;
}

.player-cover {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 150px;
  height: 150px;
  overflow: hidden;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.player-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.player-info {
  flex: 1;
  min-width: 0;
}

.player-kicker {
  margin: 0 0 6px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.1em;
  color: var(--accent);
}

.player-title {
  margin: 0 0 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 20px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.player-artist {
  margin: 0;
  font-size: 13.5px;
  color: var(--muted);
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 16px 0 14px;
}

.ctrl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  color: #374151;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 50%;
  cursor: pointer;
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.ctrl-btn:hover:not(:disabled) {
  color: var(--accent);
  border-color: var(--accent-soft);
}

.ctrl-btn:disabled {
  cursor: default;
  opacity: 0.4;
}

.ctrl-play {
  width: 42px;
  height: 42px;
  color: #ffffff;
  background: #111827;
  border-color: #111827;
}

.ctrl-play:hover:not(:disabled) {
  color: #ffffff;
  background: #1f2937;
  border-color: #1f2937;
}

.player-progress {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 460px;
}

.time {
  flex: none;
  font-family: var(--font-mono);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
}

.progress {
  flex: 1;
  min-width: 0;
  accent-color: var(--accent);
  cursor: pointer;
}

.playlist {
  min-width: 0;
  padding-left: 24px;
  border-left: 1px solid var(--border);
}

.playlist-label {
  margin: 0 0 10px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--muted);
}

.playlist ul {
  display: grid;
  gap: 4px;
  max-height: 220px;
  margin: 0;
  padding: 0;
  overflow: auto;
  list-style: none;
}

.track-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  font: inherit;
  color: var(--text);
  text-align: left;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.14s, border-color 0.14s;
}

.track-btn:hover {
  background: var(--soft);
}

.track-btn.active {
  background: #eff6ff;
  border-color: #bfdbfe;
}

.track-index {
  flex: none;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.track-btn.active .track-index {
  color: var(--accent);
}

.track-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.track-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13.5px;
  font-weight: 600;
}

.track-artist {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: var(--muted);
}

.track-state {
  flex: none;
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.06em;
  color: var(--muted);
}

.track-btn.active .track-title,
.track-btn.active .track-state {
  color: var(--accent);
}

/* 图文卡片分类 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.showcase-card {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
  min-width: 0;
  padding: 14px;
  overflow: hidden;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s;
}

.showcase-card:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}

.showcase-card:hover {
  border-color: var(--line-strong);
}

.showcase-cover {
  position: relative;
  width: 140px;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 8px;
}

.cover-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px;
  font-size: 11px;
  text-align: center;
  color: var(--muted);
}

.cover-placeholder svg {
  width: 26px;
  height: 26px;
}

.showcase-cover img {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  background: var(--soft);
  object-fit: contain;
}

.showcase-body {
  min-width: 0;
  padding: 2px 2px 2px 0;
}

.showcase-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.showcase-index {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.showcase-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.showcase-tags span {
  padding: 2px 8px;
  font-size: 11px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.showcase-body h3 {
  margin: 0 0 6px;
  font-size: 15.5px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.showcase-body p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.75;
  color: #374151;
}

@media (max-width: 1024px) {
  .player {
    grid-template-columns: 1fr;
    gap: 22px;
  }

  .playlist {
    padding-top: 18px;
    padding-left: 0;
    border-top: 1px solid var(--border);
    border-left: none;
  }
}

@media (max-width: 960px) {
  .card-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .interests-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 22px;
  }

  .interest-body {
    gap: 28px;
    margin-top: 22px;
  }
}

@media (max-width: 560px) {
  h1 {
    font-size: 28px;
  }

  .player {
    padding: 20px;
  }

  .player-main {
    gap: 16px;
  }

  .player-cover {
    width: 88px;
    height: 88px;
  }

  .player-title {
    font-size: 17px;
  }

  .player-progress {
    max-width: none;
  }

  .showcase-card {
    grid-template-columns: 104px minmax(0, 1fr);
    gap: 14px;
    padding: 12px;
  }

  .showcase-cover {
    width: 104px;
  }

  .showcase-body h3 {
    font-size: 15px;
  }

  .showcase-body p {
    font-size: 13px;
  }
}
</style>
