import { describe, it, expect } from 'vitest'
import { profile } from '../../src/data/profile.js'
import { projects, getProjectBySlug } from '../../src/data/projects.js'
import { toolGroups } from '../../src/data/tools.js'
import { interests } from '../../src/data/interests.js'
import { about } from '../../src/data/about.js'
import { contact } from '../../src/data/contact.js'

describe('数据层', () => {
  it('profile 包含必要字段', () => {
    expect(profile.name).toContain('占位')
    expect(profile.email).toContain('@')
    expect(profile.csdn).toMatch(/^https:\/\//)
    expect(profile.resumeUrl).toBe('/resume.pdf')
  })

  it('projects 有 4 条、slug 唯一且字段完整', () => {
    expect(projects).toHaveLength(4)
    expect(new Set(projects.map((p) => p.slug)).size).toBe(4)
    for (const p of projects) {
      expect(p).toMatchObject({
        slug: expect.any(String),
        name: expect.any(String),
        summary: expect.any(String),
        description: expect.any(String),
        language: expect.any(String),
        tags: expect.any(Array),
        links: expect.any(Object),
      })
    }
  })

  it('getProjectBySlug 能命中，也能返回 undefined', () => {
    expect(getProjectBySlug('ai-knowledge-base')?.name).toBe('AI 知识库问答')
    expect(getProjectBySlug('nope')).toBeUndefined()
  })

  it('工具条目都有 https 地址', () => {
    for (const group of toolGroups) {
      for (const item of group.items) {
        expect(item.url).toMatch(/^https:\/\//)
      }
    }
  })

  it('关于与联系内容可替换', () => {
    expect(about.intro.length).toBeGreaterThan(0)
    expect(about.skills.length).toBeGreaterThan(0)
    expect(about.now).toContain('占位')
    expect(contact.intro).toContain('占位')
    expect(contact.wechat).toContain('占位')
  })

  it('喜好按分组组织', () => {
    expect(interests.map((g) => g.group)).toEqual(['书', '电影', '音乐', '游戏'])
  })
})
