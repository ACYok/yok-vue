import { describe, it, expect } from 'vitest'
import { profile } from '../../src/data/profile.js'
import { projects, getProjectBySlug } from '../../src/data/projects.js'
import { siteGroups } from '../../src/data/sites.js'
import { interests } from '../../src/data/interests.js'
import { about } from '../../src/data/about.js'
import { contact } from '../../src/data/contact.js'
import { updates } from '../../src/data/updates.js'

describe('数据层', () => {
  it('profile 包含必要字段', () => {
    expect(profile.name.trim().length).toBeGreaterThan(0)
    expect(profile.email).toContain('@')
    expect(profile.csdn).toMatch(/^https:\/\//)
    expect(profile.resumeUrl).toBe('/files/resume.pdf')
  })

  it('projects 有数据、slug 唯一且字段完整', () => {
    expect(projects.length).toBeGreaterThan(0)
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
    for (const p of projects) {
      expect(p).toMatchObject({
        slug: expect.any(String),
        name: expect.any(String),
        summary: expect.any(String),
        description: expect.any(String),
        languages: expect.any(Array),
        tags: expect.any(Array),
        links: expect.any(Object),
      })
      expect(p.languages.length).toBeGreaterThan(0)
      for (const language of p.languages) {
        expect(language).toMatchObject({
          name: expect.any(String),
          color: expect.any(String),
        })
      }
    }
  })

  it('getProjectBySlug 能命中，也能返回 undefined', () => {
    const sample = projects[0]
    expect(getProjectBySlug(sample.slug)).toBe(sample)
    expect(getProjectBySlug('nope')).toBeUndefined()
  })

  it('站点条目都有 https 地址', () => {
    for (const group of siteGroups) {
      for (const item of group.items) {
        expect(item.url).toMatch(/^https:\/\//)
      }
    }
  })

  it('关于与联系内容可替换', () => {
    expect(about.intro.length).toBeGreaterThan(0)
    expect(about.skills.length).toBeGreaterThan(0)
    expect(about.now.trim().length).toBeGreaterThan(0)
    expect(contact.intro.trim().length).toBeGreaterThan(0)
    expect(profile.phone).toMatch(/^\d{11}$/)
  })

  it('喜好按分组组织', () => {
    for (const group of interests) {
      expect(typeof group.group).toBe('string')
      expect(Array.isArray(group.items)).toBe(true)
    }
  })

  it('静态资源路径使用以 / 开头的绝对路径', () => {
    for (const project of projects) {
      for (const image of project.images || []) {
        expect(image.startsWith('/')).toBe(true)
      }
    }
    for (const group of interests) {
      for (const item of group.items) {
        if (item.cover) expect(item.cover.startsWith('/')).toBe(true)
        if (item.src) expect(item.src.startsWith('/')).toBe(true)
      }
    }
  })

  it('最近动态字段完整', () => {
    expect(updates.length).toBeGreaterThan(0)
    for (const item of updates) {
      expect(item).toMatchObject({
        date: expect.any(String),
        tag: expect.any(String),
        title: expect.any(String),
        desc: expect.any(String),
      })
    }
  })
})
