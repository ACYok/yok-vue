import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ToolsView from '../../src/views/ToolsView.vue'
import InterestsView from '../../src/views/InterestsView.vue'
import { toolGroups } from '../../src/data/tools.js'

describe('工具页', () => {
  it('渲染分组与外链，外链安全属性正确', () => {
    const wrapper = mount(ToolsView)
    expect(wrapper.text()).toContain(toolGroups[0].name)
    const links = wrapper.findAll('a[target="_blank"]')
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link.attributes('rel')).toBe('noopener noreferrer')
    }
  })

  it('跳过空分组', () => {
    const wrapper = mount(ToolsView, {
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
})

describe('喜好页', () => {
  it('渲染分组，跳过空分组', () => {
    const wrapper = mount(InterestsView, {
      props: {
        groups: [
          { group: '空', items: [] },
          { group: '书', items: [{ title: '书名', note: '一句话' }] },
        ],
      },
    })
    expect(wrapper.text()).not.toContain('空')
    expect(wrapper.text()).toContain('书名')
  })
})
