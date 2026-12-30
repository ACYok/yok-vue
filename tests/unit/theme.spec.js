import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

function mockSystemDark(initial) {
  const listeners = []
  const mql = {
    matches: initial,
    media: '(prefers-color-scheme: dark)',
    addEventListener: (type, callback) => {
      if (type === 'change') listeners.push(callback)
    },
    removeEventListener: () => {},
  }
  window.matchMedia = vi.fn(() => mql)
  return {
    setMatches(next) {
      mql.matches = next
      listeners.forEach((callback) => callback({ matches: next }))
    },
  }
}

beforeEach(() => {
  vi.resetModules()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.head.innerHTML = ''
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('主题状态', () => {
  it('没有保存偏好时跟随系统主题并响应系统切换', async () => {
    const system = mockSystemDark(true)
    const { useTheme } = await import('../../src/composables/useTheme.js')
    const { theme } = useTheme()
    expect(theme.value).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    system.setMatches(false)
    expect(theme.value).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('手动切换后写入 localStorage 并更新 data-theme 与 theme-color', async () => {
    document.head.innerHTML = '<meta name="theme-color" content="#1296db" />'
    mockSystemDark(false)
    const { useTheme } = await import('../../src/composables/useTheme.js')
    const { theme, isDark, toggleTheme } = useTheme()
    expect(theme.value).toBe('light')
    expect(isDark.value).toBe(false)
    toggleTheme()
    expect(theme.value).toBe('dark')
    expect(isDark.value).toBe(true)
    expect(localStorage.getItem('yok-theme')).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(document.querySelector('meta[name="theme-color"]').getAttribute('content')).toBe('#0d1117')
  })

  it('已保存的偏好优先于系统，且之后系统变化不再覆盖', async () => {
    localStorage.setItem('yok-theme', 'dark')
    const system = mockSystemDark(false)
    const { useTheme } = await import('../../src/composables/useTheme.js')
    const { theme } = useTheme()
    expect(theme.value).toBe('dark')
    system.setMatches(true)
    system.setMatches(false)
    expect(theme.value).toBe('dark')
  })

  it('忽略 localStorage 中的非法值并跟随系统', async () => {
    localStorage.setItem('yok-theme', 'blue')
    mockSystemDark(true)
    const { useTheme } = await import('../../src/composables/useTheme.js')
    expect(useTheme().theme.value).toBe('dark')
  })

  it('localStorage 不可用时回退系统主题且切换仍生效', async () => {
    mockSystemDark(false)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    const { useTheme } = await import('../../src/composables/useTheme.js')
    const { theme, toggleTheme } = useTheme()
    expect(theme.value).toBe('light')
    expect(() => toggleTheme()).not.toThrow()
    expect(theme.value).toBe('dark')
  })

  it('没有 matchMedia 时默认浅色', async () => {
    const original = window.matchMedia
    window.matchMedia = undefined
    try {
      const { useTheme } = await import('../../src/composables/useTheme.js')
      expect(useTheme().theme.value).toBe('light')
    } finally {
      window.matchMedia = original
    }
  })
})
