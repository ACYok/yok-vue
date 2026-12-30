import { describe, it, expect } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import { routes, createAppRouter } from '../../src/router/index.js'
import App from '../../src/App.vue'
import NotFoundView from '../../src/views/NotFoundView.vue'
import { projects } from '../../src/data/projects.js'

describe('应用外壳与路由', () => {
  it('路由表与设计一致', () => {
    expect(routes.map((r) => r.path)).toEqual([
      '/', '/about', '/moments', '/moments/:slug', '/updates', '/works', '/works/:slug', '/contact', '/sites', '/interests', '/:pathMatch(.*)*',
    ])
  })

  it('首页以外的页面按需加载', () => {
    expect(typeof routes.find((route) => route.name === 'home').component).not.toBe('function')
    for (const name of ['about', 'moments', 'moment', 'updates', 'works', 'project', 'contact', 'sites', 'interests', 'not-found']) {
      expect(typeof routes.find((route) => route.name === name).component).toBe('function')
    }
  })

  it('未知路径进入 not-found', async () => {
    const router = createAppRouter(createMemoryHistory())
    await router.push('/does-not-exist')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('not-found')
  })

  it('App 渲染 main 地标', async () => {
    const router = createRouter({ history: createMemoryHistory(), routes })
    await router.push('/')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })
    expect(wrapper.find('main').exists()).toBe(true)
  })

  it('切换路由时更新页面标题与描述', async () => {
    const router = createAppRouter(createMemoryHistory())
    await router.push('/about')
    await router.isReady()
    expect(document.title).toBe('关于 · YOK')

    const project = projects[0]
    await router.push(`/works/${project.slug}`)
    await router.isReady()
    expect(document.title).toBe(`${project.name} · YOK`)
    expect(document.querySelector('meta[name="description"]').getAttribute('content')).toBe(project.summary)

    await router.push('/does-not-exist')
    await router.isReady()
    expect(document.title).toBe('页面不存在 · YOK')
  })

  it('404 页面有提示和返回首页链接', () => {
    const wrapper = mount(NotFoundView, { global: { stubs: { RouterLink: RouterLinkStub } } })
    expect(wrapper.text()).toContain('404')
    expect(wrapper.getComponent(RouterLinkStub).props('to')).toBe('/')
  })
})
