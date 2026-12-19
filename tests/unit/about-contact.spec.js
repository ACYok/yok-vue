import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount, flushPromises, RouterLinkStub } from '@vue/test-utils'
import AboutView from '../../src/views/AboutView.vue'
import ContactView from '../../src/views/ContactView.vue'
import { about } from '../../src/data/about.js'
import { contact } from '../../src/data/contact.js'
import { profile } from '../../src/data/profile.js'

const stubs = { RouterLink: RouterLinkStub }

afterEach(() => {
  vi.useRealTimers()
  delete document.execCommand
})

describe('关于页', () => {
  it('渲染简介、技能与现在', () => {
    const wrapper = mount(AboutView, { global: { stubs } })
    expect(wrapper.text()).toContain(about.now)
    expect(wrapper.text()).toContain(about.skills[0].group)
    expect(wrapper.text()).toContain(about.timeline[0].title)
  })

  it('提供简介下载入口', () => {
    const wrapper = mount(AboutView, { global: { stubs } })
    expect(wrapper.get('a[download]').attributes('href')).toBe('/files/resume.pdf')
  })

  it('展示页头身份信息', () => {
    const wrapper = mount(AboutView, { global: { stubs } })
    expect(wrapper.text()).toContain(profile.location)
    for (const item of about.meta) {
      expect(wrapper.text()).toContain(item)
    }
    expect(wrapper.find('.about-nav').exists()).toBe(false)
  })

  it('奖项不为空作品渲染空节点且不显示箭头', () => {
    const wrapper = mount(AboutView, { global: { stubs } })
    const withWork = about.awards.filter((award) => award.work)
    expect(wrapper.findAll('.award-work-name')).toHaveLength(withWork.length)
    expect(wrapper.find('.award-arrow').exists()).toBe(false)
  })

  it('奖项卡片跳转到站内作品详情', () => {
    const wrapper = mount(AboutView, { global: { stubs } })
    const link = wrapper
      .findAllComponents(RouterLinkStub)
      .find((item) => item.props('to')?.path === '/works/pathwise')
    expect(link.props('to')).toEqual({
      path: '/works/pathwise',
      query: { from: '/about' },
    })
  })
})

describe('联系页', () => {
  it('渲染联系方式', () => {
    const wrapper = mount(ContactView)
    expect(wrapper.get(`a[href="mailto:${profile.email}"]`).exists()).toBe(true)
    expect(wrapper.get(`a[href="${profile.github}"]`).attributes('target')).toBe('_blank')
    const webmail = wrapper.get(`a[href="${profile.webmail}"]`)
    expect(webmail.attributes('target')).toBe('_blank')
    expect(webmail.attributes('aria-label')).toContain('163 邮箱')
  })

  it('提供电话拨打与微信同号说明', () => {
    const wrapper = mount(ContactView)
    expect(wrapper.get(`a[href="tel:${profile.phone}"]`).exists()).toBe(true)
    expect(wrapper.text()).toContain('155 8071 9875')
    expect(wrapper.text()).toContain('微信同号')
  })

  it('复制邮箱后短暂显示已复制', async () => {
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    vi.useFakeTimers()
    const wrapper = mount(ContactView)
    await wrapper.get('.copy-email').trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith(profile.email)
    expect(wrapper.get('.copy-email').text()).toContain('已复制')
    vi.advanceTimersByTime(2000)
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.copy-email').text()).toContain('复制邮箱')
  })

  it('剪贴板被拒绝时使用回退复制', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    document.execCommand = vi.fn().mockReturnValue(true)
    vi.useFakeTimers()
    const wrapper = mount(ContactView)
    await wrapper.get('.copy-email').trigger('click')
    await flushPromises()
    expect(document.execCommand).toHaveBeenCalledWith('copy')
    expect(wrapper.get('.copy-email').text()).toContain('已复制')
  })

  it('快速留言生成预填邮件并支持复制内容', async () => {
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    vi.useFakeTimers()
    const wrapper = mount(ContactView)

    await wrapper.get('.msg-send').trigger('click')
    expect(wrapper.get('.message-notice').text()).toContain('请先填写留言内容')

    await wrapper.get('.message-form select').setValue(contact.topics[1].title)
    await wrapper.get('.message-form input').setValue('张三')
    await wrapper.get('.field-textarea').setValue('想聊聊 Agent 开发')

    let mailHref = ''
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function () {
        mailHref = this.href
      })
    try {
      await wrapper.get('.msg-send').trigger('click')
    } finally {
      clickSpy.mockRestore()
    }
    expect(mailHref.startsWith(`mailto:${profile.email}?subject=`)).toBe(true)
    const decoded = decodeURIComponent(mailHref)
    expect(decoded).toContain(contact.topics[1].title)
    expect(decoded).toContain('张三')
    expect(decoded).toContain('想聊聊 Agent 开发')
    expect(wrapper.get('.message-notice').text()).toContain('如果没有弹出邮件应用')

    await wrapper.get('.msg-copy').trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalled()
    expect(writeText.mock.calls[0][0]).toContain('想聊聊 Agent 开发')
    expect(wrapper.get('.msg-copy').text()).toContain('已复制')
  })

  it('保存联系人时生成 vCard 下载', async () => {
    const createObjectURL = vi.fn(() => 'blob:contact')
    const revokeObjectURL = vi.fn()
    const originalCreate = URL.createObjectURL
    const originalRevoke = URL.revokeObjectURL
    URL.createObjectURL = createObjectURL
    URL.revokeObjectURL = revokeObjectURL
    let downloadName = ''
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function () {
        downloadName = this.download
      })
    try {
      const wrapper = mount(ContactView)
      await wrapper.get('.save-contact').trigger('click')
      expect(createObjectURL).toHaveBeenCalledTimes(1)
      expect(createObjectURL.mock.calls[0][0]).toBeInstanceOf(Blob)
      expect(downloadName).toBe(`${profile.name}.vcf`)
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:contact')
    } finally {
      clickSpy.mockRestore()
      URL.createObjectURL = originalCreate
      URL.revokeObjectURL = originalRevoke
    }
  })
})
