import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import WorksView from '../../src/views/WorksView.vue'
import ProjectDetailView from '../../src/views/ProjectDetailView.vue'
import { projects } from '../../src/data/projects.js'

const stubs = { RouterLink: RouterLinkStub }

describe('作品列表', () => {
  it('列出全部项目并链接到详情页', () => {
    const wrapper = mount(WorksView, { global: { stubs } })
    const links = wrapper.findAllComponents(RouterLinkStub)
    expect(links).toHaveLength(projects.length)
    expect(links.map((link) => link.props('to'))).toEqual(
      projects.map((project) => `/works/${project.slug}`),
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
  it('渲染项目内容', () => {
    const wrapper = mount(ProjectDetailView, { props: { slug: 'ai-knowledge-base' }, global: { stubs } })
    expect(wrapper.text()).toContain('AI 知识库问答')
    expect(wrapper.text()).toContain('Vue3')
    expect(wrapper.text()).toContain('FastAPI')
  })

  it('未知 slug 显示 404', () => {
    const wrapper = mount(ProjectDetailView, { props: { slug: 'nope' }, global: { stubs } })
    expect(wrapper.text()).toContain('404')
  })

  it('空外链不渲染按钮', () => {
    const wrapper = mount(ProjectDetailView, { props: { slug: 'ai-knowledge-base' }, global: { stubs } })
    expect(wrapper.text()).toContain('AI 知识库问答')
    expect(wrapper.findAll('a[target="_blank"]')).toHaveLength(0)
  })

  it('上线作品在详情页提供在线演示外链', () => {
    const wrapper = mount(ProjectDetailView, { props: { slug: 'pathwise' }, global: { stubs } })
    const demo = wrapper.get('a[href="http://pathwise.jiangyijiu.cn"]')
    expect(demo.attributes('target')).toBe('_blank')
    expect(demo.attributes('rel')).toBe('noopener noreferrer')
  })
})
