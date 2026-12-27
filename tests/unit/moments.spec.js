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
  try {
    return fn()
  } finally {
    moments.splice(0, moments.length, ...original)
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
  it('显示正文和全部配图', () => {
    withMoments(sample, () => {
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
      const link = wrapper.get('.moment-figure a')
      expect(link.attributes('target')).toBe('_blank')
      expect(link.attributes('aria-label')).toContain('在新标签页打开')
    })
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
