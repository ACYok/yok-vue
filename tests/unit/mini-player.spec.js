import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createMemoryHistory } from 'vue-router'
import MiniPlayer from '../../src/components/MiniPlayer.vue'
import { createAppRouter } from '../../src/router/index.js'
import { useMusicPlayer } from '../../src/composables/useMusicPlayer.js'

afterEach(() => {
  vi.restoreAllMocks()
  setViewport(1024, 768)
})

function setViewport(width, height) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
}

function dispatchPointer(target, type, { clientX, clientY }) {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    button: 0,
    clientX,
    clientY,
  })
  Object.defineProperty(event, 'pointerId', { value: 1 })
  target.dispatchEvent(event)
}

async function startPlaying() {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  useMusicPlayer().playCurrent()
  await flushPromises()
}

function resetPlayer() {
  const player = useMusicPlayer()
  player.hasStarted.value = false
  player.changeTrack(0, false)
}

async function mountAt(path) {
  const router = createAppRouter(createMemoryHistory())
  await router.push(path)
  await router.isReady()
  return mount(MiniPlayer, { global: { plugins: [router] } })
}

describe('全局迷你播放条', () => {
  beforeEach(resetPlayer)

  it('未开始播放时不显示', async () => {
    const wrapper = await mountAt('/about')
    expect(wrapper.find('.mini-player').exists()).toBe(false)
  })

  it('离开喜好页后显示并可控制播放与切歌', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    useMusicPlayer().playCurrent()
    await flushPromises()

    const wrapper = await mountAt('/about')
    expect(wrapper.find('.mini-player').exists()).toBe(true)
    expect(wrapper.get('.mini-title').text()).toBe('予你')

    play.mockClear()
    await wrapper.get('[aria-label="下一首"]').trigger('click')
    await flushPromises()
    expect(play).toHaveBeenCalled()
    expect(wrapper.get('.mini-title').text()).toBe('落了白')

    await wrapper.get('[aria-label="暂停"]').trigger('click')
    expect(pause).toHaveBeenCalled()
  })

  it('在喜好页隐藏', async () => {
    await startPlaying()

    const wrapper = await mountAt('/interests')
    expect(wrapper.find('.mini-player').exists()).toBe(false)
  })

  it('拖到屏幕边缘自动吸附缩小，点击可重新展开', async () => {
    await startPlaying()
    const wrapper = await mountAt('/about')
    const card = wrapper.get('.mini-player')

    expect(card.classes()).not.toContain('compact')
    expect(parseFloat(card.element.style.left)).toBe(664)
    expect(parseFloat(card.element.style.top)).toBe(618)

    dispatchPointer(card.element, 'pointerdown', { clientX: 700, clientY: 650 })
    dispatchPointer(window, 'pointermove', { clientX: 20, clientY: 650 })
    await flushPromises()
    expect(card.classes()).toContain('dragging')

    dispatchPointer(window, 'pointerup', { clientX: 20, clientY: 650 })
    await flushPromises()
    expect(card.classes()).toContain('compact')
    expect(card.element.style.left).toBe('8px')
    expect(wrapper.get('.compact-toggle').attributes('aria-label')).toBe('暂停')

    await wrapper.get('.compact-main').trigger('click')
    await flushPromises()
    expect(card.classes()).not.toContain('compact')
    expect(card.element.style.left).toBe('8px')
  })

  it('拖到屏幕中间保持完整卡片', async () => {
    await startPlaying()
    const wrapper = await mountAt('/about')
    const card = wrapper.get('.mini-player')

    dispatchPointer(card.element, 'pointerdown', { clientX: 700, clientY: 650 })
    dispatchPointer(window, 'pointermove', { clientX: 500, clientY: 400 })
    dispatchPointer(window, 'pointerup', { clientX: 500, clientY: 400 })
    await flushPromises()

    expect(card.classes()).not.toContain('compact')
    expect(parseFloat(card.element.style.left)).toBe(464)
    expect(parseFloat(card.element.style.top)).toBe(368)
  })

  it('靠近上下边缘不吸附缩小', async () => {
    await startPlaying()
    const wrapper = await mountAt('/about')
    const card = wrapper.get('.mini-player')

    dispatchPointer(card.element, 'pointerdown', { clientX: 700, clientY: 650 })
    dispatchPointer(window, 'pointermove', { clientX: 700, clientY: 32 })
    dispatchPointer(window, 'pointerup', { clientX: 700, clientY: 32 })
    await flushPromises()
    expect(card.classes()).not.toContain('compact')
    expect(parseFloat(card.element.style.top)).toBe(8)

    dispatchPointer(card.element, 'pointerdown', { clientX: 700, clientY: 100 })
    dispatchPointer(window, 'pointermove', { clientX: 700, clientY: 758 })
    dispatchPointer(window, 'pointerup', { clientX: 700, clientY: 758 })
    await flushPromises()
    expect(card.classes()).not.toContain('compact')
    expect(parseFloat(card.element.style.top)).toBe(658)
  })

  it('拖到顶部时不会进入顶部导航栏区域', async () => {
    await startPlaying()
    const header = document.createElement('header')
    header.className = 'site-header'
    header.getBoundingClientRect = () => ({ bottom: 68, top: 0, height: 68 })
    document.body.appendChild(header)
    try {
      const wrapper = await mountAt('/about')
      const card = wrapper.get('.mini-player')

      dispatchPointer(card.element, 'pointerdown', { clientX: 700, clientY: 650 })
      dispatchPointer(window, 'pointermove', { clientX: 700, clientY: 32 })
      dispatchPointer(window, 'pointerup', { clientX: 700, clientY: 32 })
      await flushPromises()

      expect(card.classes()).not.toContain('compact')
      expect(parseFloat(card.element.style.top)).toBe(76)
    } finally {
      header.remove()
    }
  })

  it('从缩小卡片拖出后恢复完整卡片', async () => {
    await startPlaying()
    const wrapper = await mountAt('/about')
    const card = wrapper.get('.mini-player')

    dispatchPointer(card.element, 'pointerdown', { clientX: 700, clientY: 650 })
    dispatchPointer(window, 'pointermove', { clientX: 20, clientY: 650 })
    dispatchPointer(window, 'pointerup', { clientX: 20, clientY: 650 })
    await flushPromises()
    expect(card.classes()).toContain('compact')

    dispatchPointer(wrapper.get('.compact-main').element, 'pointerdown', {
      clientX: 40,
      clientY: 670,
    })
    dispatchPointer(window, 'pointermove', { clientX: 60, clientY: 670 })
    await flushPromises()
    expect(card.classes()).not.toContain('compact')
    dispatchPointer(window, 'pointermove', { clientX: 340, clientY: 370 })
    dispatchPointer(window, 'pointerup', { clientX: 340, clientY: 370 })
    await flushPromises()

    expect(card.classes()).not.toContain('compact')
    expect(parseFloat(card.element.style.left)).toBe(288)
    expect(parseFloat(card.element.style.top)).toBe(345)
  })
})
