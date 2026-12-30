import { computed, ref } from 'vue'

const STORAGE_KEY = 'yok-theme'
const THEME_COLORS = { light: '#1296db', dark: '#0d1117' }

function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

function readSystem() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const theme = ref(readStored() || readSystem())

function applyTheme(next) {
  theme.value = next
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = next
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', THEME_COLORS[next])
}

function setTheme(next) {
  if (next !== 'light' && next !== 'dark') return
  applyTheme(next)
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // 隐私模式等场景下存储不可用，仅本次会话生效
  }
}

function toggleTheme() {
  setTheme(theme.value === 'dark' ? 'light' : 'dark')
}

const isDark = computed(() => theme.value === 'dark')

applyTheme(theme.value)

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const onSystemChange = (event) => {
    if (readStored()) return
    applyTheme(event.matches ? 'dark' : 'light')
  }
  if (typeof media.addEventListener === 'function') media.addEventListener('change', onSystemChange)
  else if (typeof media.addListener === 'function') media.addListener(onSystemChange)
}

export function useTheme() {
  return { theme, isDark, toggleTheme, setTheme }
}
