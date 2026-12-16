import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import HomeView from '../../src/views/HomeView.vue'
import UpdatesView from '../../src/views/UpdatesView.vue'
import ProfileCard from '../../src/components/ProfileCard.vue'
import ProjectCard from '../../src/components/ProjectCard.vue'
import { projects } from '../../src/data/projects.js'
import { updates } from '../../src/data/updates.js'

const stubs = { RouterLink: RouterLinkStub }

it('渲染个人信息与精选项目', () => {
  const wrapper = mount(HomeView, { global: { stubs } })
  expect(wrapper.findComponent(ProfileCard).exists()).toBe(true)
  expect(wrapper.findAllComponents(ProjectCard)).toHaveLength(Math.min(4, projects.length))
  const more = wrapper.findAllComponents(RouterLinkStub).find((link) => link.props('to') === '/works')
  expect(more.text()).toContain('查看全部')
  if (Math.min(4, projects.length) % 2 === 1) {
    expect(wrapper.find('.project-more').text()).toContain('查看全部作品')
  }
})

describe('更新日志页', () => {
  it('展示全部更新动态', () => {
    const wrapper = mount(UpdatesView, { global: { stubs } })
    expect(wrapper.text()).toContain('更新日志')
    expect(wrapper.findAll('.update-item')).toHaveLength(updates.length)
    for (const item of updates) {
      expect(wrapper.text()).toContain(item.title)
    }
  })
})

describe('首页快捷搜索', () => {
  it('渲染最近动态区块并链接到更新日志页', () => {
    const wrapper = mount(HomeView, { global: { stubs } })
    expect(wrapper.text()).toContain('最近动态')
    expect(wrapper.text()).toContain(updates[0].title)
    expect(wrapper.findAll('.update-item')).toHaveLength(Math.min(3, updates.length))
    const more = wrapper
      .findAllComponents(RouterLinkStub)
      .find((link) => link.props('to') === '/updates')
    expect(more.text()).toContain('查看全部')
  })

  it('按关键词过滤项目、工具、文章与页面', async () => {
    const wrapper = mount(HomeView, { global: { stubs } })
    const input = wrapper.get('.search-input')
    await input.trigger('focus')

    await input.setValue(projects[0].name)
    expect(wrapper.findAll('.search-result').length).toBeGreaterThan(0)
    expect(wrapper.text()).toContain(projects[0].name)

    await input.setValue('GitHub')
    expect(wrapper.text()).toContain('站点')

    await input.setValue('关于')
    expect(wrapper.text()).toContain('页面')

    await input.setValue('不存在的关键词xyz')
    expect(wrapper.text()).toContain('没有找到')
  })

  it('Esc 清空搜索并关闭结果', async () => {
    const wrapper = mount(HomeView, { global: { stubs } })
    const input = wrapper.get('.search-input')
    await input.trigger('focus')
    await input.setValue('GitHub')
    expect(wrapper.find('.search-panel').exists()).toBe(true)
    await input.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('.search-panel').exists()).toBe(false)
    expect(input.element.value).toBe('')
  })
})
