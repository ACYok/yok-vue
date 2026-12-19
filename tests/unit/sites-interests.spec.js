import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import SitesView from '../../src/views/SitesView.vue'
import InterestsView from '../../src/views/InterestsView.vue'
import { siteGroups } from '../../src/data/sites.js'
import { useMusicPlayer } from '../../src/composables/useMusicPlayer.js'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('站点页', () => {
  it('渲染分组与外链，外链安全属性正确', () => {
    const wrapper = mount(SitesView)
    expect(wrapper.text()).toContain(siteGroups[0].name)
    const links = wrapper.findAll('a[target="_blank"]')
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link.attributes('rel')).toBe('noopener noreferrer')
    }
  })

  it('跳过空分组', () => {
    const wrapper = mount(SitesView, {
      props: {
        groups: [
          { name: '空分组', items: [] },
          { name: '有内容', items: [{ name: 'A', desc: '说明', url: 'https://a.dev' }] },
        ],
      },
    })
    expect(wrapper.text()).not.toContain('空分组')
    expect(wrapper.text()).toContain('有内容')
  })

  it('按分组展示站点卡片并使用站点 favicon', async () => {
    const wrapper = mount(SitesView)
    const groups = siteGroups.filter((group) => group.items.length > 0)
    expect(wrapper.findAll('.site-group')).toHaveLength(groups.length)
    expect(wrapper.get('.group-head h2').text()).toBe(groups[0].name)

    const total = groups.reduce((sum, group) => sum + group.items.length, 0)
    expect(wrapper.findAll('img.site-favicon')).toHaveLength(total)
    expect(wrapper.get('img.site-favicon').attributes('src')).toBe('https://github.com/favicon.ico')
    expect(wrapper.text()).not.toContain(groups[0].items[0].desc)

    await wrapper.get('img.site-favicon').trigger('error')
    expect(wrapper.find('.site-favicon-fallback').exists()).toBe(true)
  })
})

describe('喜好页', () => {
  const groups = [
    {
      group: '音乐',
      type: 'music',
      items: [
        { title: '曲目 A', artist: '歌手 A', cover: '/music/a.jpg', src: '/music/a.mp3' },
        { title: '曲目 B', artist: '歌手 B', cover: '', src: '/music/b.mp3' },
      ],
    },
    {
      group: '游戏',
      type: 'cards',
      unit: '款',
      items: [
        { title: '游戏 A', tags: ['RPG'], cover: '/games/a.jpg', desc: '游戏介绍 A' },
      ],
    },
    {
      group: '动漫',
      type: 'cards',
      unit: '部',
      items: [{ title: '作品 A', tags: ['热血'], cover: '', desc: '作品说明 A' }],
    },
    {
      group: '运动',
      type: 'cards',
      unit: '项',
      items: [{ title: '运动 A', tags: ['户外'], cover: '', desc: '运动说明 A' }],
    },
  ]

  it('渲染音乐播放器与图文卡片分类', () => {
    const wrapper = mount(InterestsView, { props: { groups } })
    expect(wrapper.text()).toContain('音乐')
    expect(wrapper.text()).toContain('曲目 A')
    expect(wrapper.text()).toContain('歌手 A')
    expect(wrapper.text()).toContain('游戏 A')
    expect(wrapper.text()).toContain('游戏介绍 A')
    expect(wrapper.text()).toContain('动漫')
    expect(wrapper.text()).toContain('作品说明 A')
    expect(wrapper.text()).toContain('运动')
    expect(wrapper.text()).toContain('运动说明 A')
    expect(wrapper.findAll('.showcase-card')).toHaveLength(3)
    expect(wrapper.get('.showcase-cover img').attributes('src')).toBe('/games/a.jpg')
    expect(wrapper.get('.showcase-cover img').attributes('alt')).toContain('游戏 A')
  })

  beforeEach(() => {
    useMusicPlayer().changeTrack(0, false)
  })

  it('点击曲目切换并开始播放', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    const wrapper = mount(InterestsView, { props: { groups } })
    await wrapper.findAll('.track-btn')[1].trigger('click')
    await flushPromises()
    expect(useMusicPlayer().audio.getAttribute('src')).toBe('/music/b.mp3')
    expect(play).toHaveBeenCalled()
    expect(wrapper.find('.track-btn.active').text()).toContain('曲目 B')
  })

  it('切换页面卸载后不中断播放，返回时保留播放状态', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    const wrapper = mount(InterestsView, { props: { groups } })
    await wrapper.findAll('.track-btn')[1].trigger('click')
    await flushPromises()
    expect(useMusicPlayer().isPlaying.value).toBe(true)

    pause.mockClear()
    wrapper.unmount()
    expect(pause).not.toHaveBeenCalled()
    expect(useMusicPlayer().isPlaying.value).toBe(true)
    expect(useMusicPlayer().currentTrack.value.title).toBe('曲目 B')

    const remounted = mount(InterestsView, { props: { groups } })
    await flushPromises()
    expect(remounted.find('.track-btn.active').text()).toContain('曲目 B')
    expect(remounted.text()).toContain('NOW PLAYING')
  })
})
