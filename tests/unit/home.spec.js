import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import HomeView from '../../src/views/HomeView.vue'
import ProfileCard from '../../src/components/ProfileCard.vue'
import ProjectCard from '../../src/components/ProjectCard.vue'
import { projects } from '../../src/data/projects.js'

it('渲染个人信息与前四个项目', () => {
  const wrapper = mount(HomeView, { global: { stubs: { RouterLink: RouterLinkStub } } })
  expect(wrapper.findComponent(ProfileCard).exists()).toBe(true)
  expect(wrapper.findAllComponents(ProjectCard)).toHaveLength(Math.min(4, projects.length))
  const more = wrapper.findAllComponents(RouterLinkStub).find((link) => link.props('to') === '/works')
  expect(more.text()).toContain('查看全部')
})
