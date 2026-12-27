import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import MomentsView from '../../src/views/MomentsView.vue'
import MomentDetailView from '../../src/views/MomentDetailView.vue'
import { moments } from '../../src/data/moments.js'

const stubs = { RouterLink: RouterLinkStub }

const sample = [
  {
    slug: 'with-image',
    title: '带图的一条',
    date: '2026.12.26',
    text: ['第一条。', '带了两张图。'],
    images: ['/images/moments/a.jpg', '/images/moments/b.jpg'],
  },
  {
    slug: 'text-only',
    title: '没有配图的一条',
    date: '2026.12.25',
    text: '没有配图的一条。',
  },
]

function withMoments(list, fn) {
  const original = moments.splice(0, moments.length, ...list)
  const restore = () => moments.splice(0, moments.length, ...original)
  try {
    const result = fn()
    if (result && typeof result.then === 'function') return result.finally(restore)
    restore()
    return result
  } catch (error) {
    restore()
    throw error
  }
}

describe('碎碎念列表', () => {
  it('没有内容时显示空状态', () => {
    withMoments([], () => {
      const wrapper = mount(MomentsView, { global: { stubs } })
      expect(wrapper.text()).toContain('还没有碎碎念')
      expect(wrapper.findAll('.moment-row')).toHaveLength(0)
    })
  })

  it('只有空对象或字段不完整时也显示空状态', () => {
    withMoments([{}, { text: '缺日期的条目' }], () => {
      const wrapper = mount(MomentsView, { global: { stubs } })
      expect(wrapper.text()).toContain('还没有碎碎念')
      expect(wrapper.findAll('.moment-row')).toHaveLength(0)
    })
  })

  it('按日期自动倒序排列', () => {
    withMoments(
      [
        { slug: 'old', title: '旧的', date: '2026.10.05', text: ['旧的一条。'] },
        { slug: 'new', title: '新的', date: '2026.12.26', text: ['新的一条。'] },
        { slug: 'mid', title: '中间的', date: '2026.12.01', text: ['中间的一条。'] },
      ],
      () => {
        const wrapper = mount(MomentsView, { global: { stubs } })
        expect(wrapper.findAll('.moment-title').map((item) => item.text())).toEqual([
          '新的',
          '中间的',
          '旧的',
        ])
        expect(wrapper.findAll('.year-label').map((item) => item.text())).toEqual([
          '2026.12',
          '2026.10',
        ])
      },
    )
  })

  it('按年月分组展示', () => {
    withMoments(
      [
        { slug: 'dec-1', title: '十二月一条', date: '2026.12.26', text: ['十二月的一条。'] },
        { slug: 'dec-2', title: '十二月另一条', date: '2026.12.20', text: ['十二月的另一条。'] },
        { slug: 'nov', title: '十一月的', date: '2026.11.02', text: ['十一月的一条。'] },
        { slug: 'old', title: '去年的', date: '2025.12.31', text: ['去年的一条。'] },
      ],
      () => {
        const wrapper = mount(MomentsView, { global: { stubs } })
        const groups = wrapper.findAll('.moment-year-group')
        expect(groups.map((group) => group.get('.year-label').text())).toEqual([
          '2026.12',
          '2026.11',
          '2025.12',
        ])
        expect(groups[0].findAll('.moment-row')).toHaveLength(2)
        expect(groups[0].get('.moment-date').text()).toBe('2026年12月26日')
        expect(groups[1].text()).toContain('十一月的')
        expect(groups[2].text()).toContain('去年的')
      },
    )
  })

  it('没有配图时不显示右侧图片或箭头', () => {
    withMoments(
      [{ slug: 'plain', title: '纯文字', date: '2026.12.26', text: ['只有文字。'] }],
      () => {
        const wrapper = mount(MomentsView, { global: { stubs } })
        expect(wrapper.find('.moment-thumb').exists()).toBe(false)
        expect(wrapper.find('.moment-row svg').exists()).toBe(false)
      },
    )
  })

  it('列出全部记录并链接到详情页，有配图的显示缩略图', () => {
    withMoments(sample, () => {
      const wrapper = mount(MomentsView, { global: { stubs } })
      const cards = wrapper.findAllComponents(RouterLinkStub)
      expect(cards).toHaveLength(2)
      expect(cards.map((card) => card.props('to'))).toEqual([
        '/moments/with-image',
        '/moments/text-only',
      ])
      expect(wrapper.text()).toContain('没有配图的一条')
      expect(wrapper.findAll('.moment-title')[0].text()).toBe('带图的一条')
      expect(wrapper.findAll('.moment-date')[0].text()).toBe('2026年12月26日')
      const thumbs = wrapper.findAll('.moment-thumb')
      expect(thumbs).toHaveLength(1)
      expect(thumbs[0].get('img').attributes('src')).toBe('/images/moments/a.jpg')
      expect(thumbs[0].text()).toContain('2 张')
    })
  })
})

describe('碎碎念详情', () => {
  it('显示正文和全部配图，图片可打开灯箱切换', () =>
    withMoments(sample, async () => {
      const wrapper = mount(MomentDetailView, {
        props: { slug: 'with-image' },
        global: { stubs },
      })
      expect(wrapper.get('.moment-title').text()).toBe('带图的一条')
      const paragraphs = wrapper.findAll('.moment-text')
      expect(paragraphs).toHaveLength(2)
      expect(paragraphs[0].text()).toBe('第一条。')
      expect(paragraphs[1].text()).toBe('带了两张图。')
      const images = wrapper.findAll('.moment-figure img')
      expect(images).toHaveLength(2)
      expect(images[1].attributes('src')).toBe('/images/moments/b.jpg')
      const buttons = wrapper.findAll('.moment-image-btn')
      expect(buttons).toHaveLength(2)
      expect(buttons[0].attributes('aria-label')).toBe('查看第 1 张配图')
      await buttons[0].trigger('click')
      expect(wrapper.get('.lightbox-img').attributes('src')).toBe('/images/moments/a.jpg')
      expect(wrapper.get('.lightbox-count').text()).toBe('1 / 2')
      const navButtons = wrapper.findAll('.lightbox-nav')
      await navButtons[1].trigger('click')
      expect(wrapper.get('.lightbox-img').attributes('src')).toBe('/images/moments/b.jpg')
      expect(wrapper.get('.lightbox-count').text()).toBe('2 / 2')
      await wrapper.get('.lightbox-close').trigger('click')
      expect(wrapper.find('.lightbox').exists()).toBe(false)
    }))

  it('提供上一篇与下一篇导航', () => {
    withMoments(
      [
        { slug: 'new', title: '新文章', date: '2026.12.26', text: ['新'] },
        { slug: 'mid', title: '中间文章', date: '2026.12.20', text: ['中'] },
        { slug: 'old', title: '旧文章', date: '2026.11.30', text: ['旧'] },
      ],
      () => {
        const wrapper = mount(MomentDetailView, {
          props: { slug: 'mid' },
          global: { stubs },
        })
        const navLinks = wrapper
          .findAllComponents(RouterLinkStub)
          .filter((link) => link.classes('moment-nav-item'))
        expect(navLinks.map((link) => link.props('to'))).toEqual([
          '/moments/old',
          '/moments/new',
        ])
        expect(navLinks[0].text()).toContain('上一篇')
        expect(navLinks[0].text()).toContain('旧文章')
        expect(navLinks[1].text()).toContain('下一篇')
        expect(navLinks[1].text()).toContain('新文章')
      },
    )
  })

  it('没有配图时不显示图片区块', () => {
    withMoments(sample, () => {
      const wrapper = mount(MomentDetailView, {
        props: { slug: 'text-only' },
        global: { stubs },
      })
      expect(wrapper.find('.moment-images').exists()).toBe(false)
    })
  })

  it('未知 slug 显示 404', () => {
    const wrapper = mount(MomentDetailView, {
      props: { slug: 'nope' },
      global: { stubs },
    })
    expect(wrapper.text()).toContain('404')
  })
})
