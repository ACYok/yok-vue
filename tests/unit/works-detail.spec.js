import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import WorksView from '../../src/views/WorksView.vue'
import ProjectDetailView from '../../src/views/ProjectDetailView.vue'
import { projects } from '../../src/data/projects.js'
import { routes } from '../../src/router/index.js'

const stubs = { RouterLink: RouterLinkStub }

async function mountDetail(slug, from) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  const query = from ? `?from=${encodeURIComponent(from)}` : ''
  await router.push(`/works/${slug}${query}`)
  await router.isReady()
  const wrapper = mount(ProjectDetailView, {
    props: { slug },
    global: { plugins: [router], stubs },
  })
  return wrapper
}

describe('作品列表', () => {
  it('列出全部项目并链接到详情页', () => {
    const wrapper = mount(WorksView, { global: { stubs } })
    const links = wrapper.findAllComponents(RouterLinkStub)
    expect(links).toHaveLength(projects.length)
    expect(links.map((link) => link.props('to'))).toEqual(
      projects.map((project) => ({
        path: `/works/${project.slug}`,
        query: { from: '/works' },
      })),
    )
    for (const project of projects) {
      expect(wrapper.text()).toContain(project.name)
    }
  })

  it('按分类筛选作品', async () => {
    const wrapper = mount(WorksView, { global: { stubs } })
    const category = projects[0].category
    const button = wrapper.findAll('.category-btn').find((item) => item.text() === category)
    await button.trigger('click')
    const expected = projects.filter((project) => project.category === category)
    expect(wrapper.findAllComponents(RouterLinkStub)).toHaveLength(expected.length)
  })
})

describe('项目详情', () => {
  it('渲染项目内容', async () => {
    const project = projects[0]
    const wrapper = await mountDetail(project.slug)
    expect(wrapper.text()).toContain(project.name)
    for (const language of project.languages) {
      expect(wrapper.text()).toContain(language.name)
    }
    expect(wrapper.text()).toContain(project.tags[0])
  })

  it('未知 slug 显示 404', async () => {
    const wrapper = await mountDetail('nope')
    expect(wrapper.text()).toContain('404')
  })

  it('单张项目图片显示为大图', async () => {
    const project = projects.find((item) => item.images?.length || item.cover)
    const original = project.images
    const firstImage = original?.[0] || project.cover
    project.images = [firstImage]
    try {
      const wrapper = await mountDetail(project.slug)
      const cover = wrapper.get('.cover-img')
      expect(cover.attributes('src')).toBe(firstImage)
      expect(cover.attributes('alt')).toContain(project.name)
    } finally {
      project.images = original
    }
  })

  it('多张项目图片以画廊展示并可打开大图预览', async () => {
    const project = projects[0]
    const original = project.images
    const firstImage = original?.[0] || project.cover
    project.images = [firstImage, '/projects/second.png']
    try {
      const wrapper = await mountDetail(project.slug)
      const items = wrapper.findAll('.gallery-item')
      expect(items).toHaveLength(2)
      expect(items[1].get('img').attributes('src')).toBe('/projects/second.png')
      expect(items[1].get('img').attributes('alt')).toContain('项目图片 2')

      await items[1].trigger('click')
      const lightbox = wrapper.get('.lightbox')
      expect(lightbox.get('.lightbox-img').attributes('src')).toBe('/projects/second.png')
      expect(lightbox.get('.lightbox-count').text()).toBe('2 / 2')

      await wrapper.get('.lightbox-nav').trigger('click')
      expect(wrapper.get('.lightbox-img').attributes('src')).toBe(firstImage)

      await wrapper.get('.lightbox-close').trigger('click')
      expect(wrapper.find('.lightbox').exists()).toBe(false)
    } finally {
      project.images = original
    }
  })

  it('上线作品在详情页提供在线演示外链', async () => {
    const wrapper = await mountDetail('pathwise')
    const demo = wrapper.get('a[href="http://pathwise.jiangyijiu.cn"]')
    expect(demo.attributes('target')).toBe('_blank')
    expect(demo.attributes('rel')).toBe('noopener noreferrer')
  })

  it('返回按钮跟随来源页面', async () => {
    const wrapper = await mountDetail('pathwise', '/about')
    const back = wrapper.findAllComponents(RouterLinkStub)[0]
    expect(back.props('to')).toBe('/about')
    expect(back.text()).toContain('返回关于')
  })

  it('无来源或非法来源时返回作品页', async () => {
    const wrapper = await mountDetail('pathwise', '//evil.com')
    const back = wrapper.findAllComponents(RouterLinkStub)[0]
    expect(back.props('to')).toBe('/works')
    expect(back.text()).toContain('返回作品')
  })
})
