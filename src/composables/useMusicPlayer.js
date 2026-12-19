import { computed, ref } from 'vue'
import { interests } from '../data/interests.js'

const EMPTY_TRACK = { title: '', artist: '', cover: '', src: '' }

function getDefaultTracks() {
  return interests.find((group) => group.type === 'music')?.items || []
}

const audio = new Audio()
audio.preload = 'metadata'

const tracks = ref(getDefaultTracks())
const currentIndex = ref(0)
const isPlaying = ref(false)
const hasStarted = ref(false)
const currentTime = ref(0)
const duration = ref(0)

const currentTrack = computed(
  () => tracks.value[currentIndex.value] || tracks.value[0] || EMPTY_TRACK,
)

function loadTrack(track) {
  if (track?.src) audio.setAttribute('src', track.src)
  else audio.removeAttribute('src')
}

audio.addEventListener('play', () => {
  isPlaying.value = true
  hasStarted.value = true
})
audio.addEventListener('pause', () => {
  isPlaying.value = false
})
audio.addEventListener('timeupdate', () => {
  currentTime.value = audio.currentTime || 0
})
audio.addEventListener('loadedmetadata', () => {
  duration.value = Number.isFinite(audio.duration) ? audio.duration : 0
})
audio.addEventListener('ended', () => {
  if (tracks.value.length > 1) {
    changeTrack(currentIndex.value + 1, true)
    return
  }
  isPlaying.value = false
  currentTime.value = 0
})

async function playCurrent() {
  const track = currentTrack.value
  if (!track.src) return
  if (audio.getAttribute('src') !== track.src) loadTrack(track)
  try {
    await audio.play()
    isPlaying.value = true
    hasStarted.value = true
  } catch {
    isPlaying.value = false
  }
}

function togglePlay() {
  if (!currentTrack.value.src) return
  if (isPlaying.value) audio.pause()
  else playCurrent()
}

function changeTrack(index, autoplay = false) {
  const length = tracks.value.length
  if (!length) return
  currentIndex.value = ((index % length) + length) % length
  currentTime.value = 0
  duration.value = 0
  isPlaying.value = false
  loadTrack(currentTrack.value)
  if (autoplay) playCurrent()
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

function seek(value) {
  const next = Number(value)
  currentTime.value = Number.isFinite(next) ? next : 0
  if (currentTrack.value.src) audio.currentTime = currentTime.value
}

function setTracks(list) {
  const next = Array.isArray(list) ? list : []
  const same =
    next.length === tracks.value.length &&
    next.every((track, index) => track === tracks.value[index])
  if (same) return

  tracks.value = next
  if (currentIndex.value >= next.length) {
    currentIndex.value = 0
    currentTime.value = 0
    duration.value = 0
    isPlaying.value = false
    audio.pause()
    loadTrack(currentTrack.value)
  } else if (!isPlaying.value) {
    loadTrack(currentTrack.value)
  }
}

loadTrack(currentTrack.value)

export function useMusicPlayer() {
  return {
    audio,
    tracks,
    currentIndex,
    isPlaying,
    hasStarted,
    currentTime,
    duration,
    currentTrack,
    setTracks,
    playCurrent,
    togglePlay,
    changeTrack,
    selectTrack,
    prevTrack,
    nextTrack,
    seek,
  }
}
