import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import AppHeader from '../../src/components/AppHeader.vue'
import AppFooter from '../../src/components/AppFooter.vue'
import { routes } from '../../src/router/index.js'
import { profile } from '../../src/data/profile.js'

describe('顶部导航', () => {
  it('导航项顺序正确', () => {
    const wrapper = mount(AppHeader, { global: { stubs: { RouterLink: RouterLinkStub } } })
    const labels = wrapper.findAll('.site-nav a').map((a) => a.text().replace('↗', '').trim())
    expect(labels).toEqual(['首页', '关于', '博客', '作品', '联系', '站点', '喜好', '动态'])
  })

  it('博客外链新标签页打开', () => {
    const wrapper = mount(AppHeader, { global: { stubs: { RouterLink: RouterLinkStub } } })
    const blog = wrapper.findAll('.site-nav a').find((a) => a.text().includes('博客'))
    expect(blog.attributes('href')).toBe(profile.csdn)
    expect(blog.attributes('target')).toBe('_blank')
    expect(blog.attributes('rel')).toBe('noopener noreferrer')
  })

  it('简介下载指向 resume.pdf', () => {
    const wrapper = mount(AppHeader, { global: { stubs: { RouterLink: RouterLinkStub } } })
    const download = wrapper.get('.gh-download')
    expect(download.attributes('href')).toBe('/files/resume.pdf')
    expect(download.attributes('download')).toBeDefined()
  })

  it('当前路由带 aria-current', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/about')
    await router.isReady()
    const wrapper = mount(AppHeader, { global: { plugins: [router] } })
    expect(wrapper.get('a[href="/about"]').attributes('aria-current')).toBe('page')
  })
})

describe('页脚', () => {
  it('包含版权和三个链接', () => {
    const wrapper = mount(AppFooter)
    expect(wrapper.text()).toContain('2026')
    expect(wrapper.findAll('a')).toHaveLength(3)
  })
})
