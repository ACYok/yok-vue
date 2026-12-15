import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import ProfileCard from '../../src/components/ProfileCard.vue'
import ProjectCard from '../../src/components/ProjectCard.vue'
import { projects } from '../../src/data/projects.js'

const fixture = {
  name: 'YOK（占位）', handle: 'yok', initials: 'YK', avatar: '',
  bio: '简介占位', location: '城市占位', website: 'https://yok.dev',
  phone: '13800000000',
  email: 'you@example.com', github: 'https://github.com/your-name',
  csdn: 'https://blog.csdn.net/your-id',
}

const stubs = { RouterLink: RouterLinkStub }

describe('个人信息卡', () => {
  it('渲染姓名、简介与元信息', () => {
    const wrapper = mount(ProfileCard, { props: { profile: fixture }, global: { stubs } })
    expect(wrapper.text()).toContain('YOK（占位）')
    expect(wrapper.text()).toContain('简介占位')
    expect(wrapper.text()).toContain('城市占位')
    expect(wrapper.get('a[href="mailto:you@example.com"]').exists()).toBe(true)
    expect(wrapper.get('a[href="tel:13800000000"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('138 0000 0000')
    expect(wrapper.get(`a[href="${fixture.github}"]`).attributes('target')).toBe('_blank')
    expect(wrapper.get(`a[href="${fixture.csdn}"]`).attributes('target')).toBe('_blank')
    expect(wrapper.text()).toContain('yok.dev')
    expect(wrapper.text()).not.toContain('https://yok.dev')
  })

  it('无头像时回退到首字母', () => {
    const wrapper = mount(ProfileCard, { props: { profile: fixture }, global: { stubs } })
    expect(wrapper.get('.avatar').text()).toBe('YK')
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('图片加载失败时回退到首字母', async () => {
    const wrapper = mount(ProfileCard, { props: { profile: { ...fixture, avatar: '/broken.png' } }, global: { stubs } })
    await wrapper.get('img').trigger('error')
    expect(wrapper.get('.avatar').text()).toBe('YK')
  })
})

describe('项目卡片', () => {
  it('渲染名称、短名、简介、语言与标签', () => {
    const project = projects[0]
    const wrapper = mount(ProjectCard, {
      props: { project },
      global: { stubs },
    })
    expect(wrapper.text()).toContain(project.name)
    expect(wrapper.text()).toContain(project.slug)
    for (const language of project.languages) {
      expect(wrapper.text()).toContain(language.name)
    }
    expect(wrapper.text()).toContain(project.tags[0])
  })

  it('链接到项目详情路由', () => {
    const project = projects[0]
    const wrapper = mount(ProjectCard, {
      props: { project },
      global: { stubs },
    })
    expect(wrapper.getComponent(RouterLinkStub).props('to')).toEqual({
      path: `/works/${project.slug}`,
      query: { from: '/' },
    })
  })
})
