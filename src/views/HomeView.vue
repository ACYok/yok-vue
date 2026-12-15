<script setup>
import { profile } from '../data/profile.js'
import { projects } from '../data/projects.js'
import { toolGroups } from '../data/tools.js'
import { about } from '../data/about.js'
import { posts } from '../data/posts.js'
import ProfileCard from '../components/ProfileCard.vue'
import ProjectCard from '../components/ProjectCard.vue'

const featured = projects.slice(0, 4)
const featuredTools = toolGroups.flatMap((group) => group.items).slice(0, 4)
const featuredSkills = about.skills
  .flatMap((group, column) => group.items.map((item, row) => ({ item, row, column })))
  .sort((a, b) => a.row - b.row || a.column - b.column)
  .slice(0, 6)
  .map((entry) => entry.item)
</script>

<template>
  <div class="container home-layout">
    <aside class="home-side">
      <ProfileCard :profile="profile" />
      <div class="side-skills">
        <h2>技能</h2>
        <ul class="skill-line">
          <li v-for="item in featuredSkills" :key="item">{{ item }}</li>
        </ul>
      </div>
    </aside>

    <div class="home-main">
      <section class="home-projects">
        <div class="section-head">
          <div class="section-title">
            <span class="section-index" aria-hidden="true">01</span>
            <h2>项目</h2>
          </div>
          <RouterLink to="/works">查看全部</RouterLink>
        </div>
        <p class="section-sub">点击卡片进入项目详情</p>
        <div class="project-grid">
          <ProjectCard
            v-for="project in featured"
            :key="project.slug"
            :project="project"
            from="/"
          />
        </div>
      </section>

      <section class="home-tools">
        <div class="section-head">
          <div class="section-title">
            <span class="section-index" aria-hidden="true">02</span>
            <h2>常用工具</h2>
          </div>
          <RouterLink to="/tools">全部工具</RouterLink>
        </div>
        <p class="section-sub">每天会打开的几个站点</p>
        <div class="tool-row">
          <a
            v-for="item in featuredTools"
            :key="item.name"
            class="home-tool"
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`${item.name}（在新标签页打开）`"
          >
            <span class="tool-name">{{ item.name }}</span>
            <span class="tool-desc">{{ item.desc }}</span>
          </a>
        </div>
      </section>

      <section class="home-posts">
        <div class="section-head">
          <div class="section-title">
            <span class="section-index" aria-hidden="true">03</span>
            <h2>最近在写</h2>
          </div>
          <a
            :href="profile.csdn"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="CSDN 主页（在新标签页打开）"
          >CSDN 主页</a>
        </div>
        <ul class="post-list">
          <li v-for="post in posts" :key="post.title + post.date">
            <a
              :href="post.url"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`${post.title}（在新标签页打开）`"
            >
              <span class="post-title">{{ post.title }}</span>
              <span class="post-date">{{ post.date }}</span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
.home-layout {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 48px;
  padding-top: 40px;
  padding-bottom: 80px;
}

.home-side {
  position: sticky;
  top: calc(var(--header-h) + 20px);
  align-self: start;
  padding: 24px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.side-skills {
  margin-top: 20px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
}

.side-skills h2 {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
}

.skill-line {
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.9;
  color: #4b5563;
}

.skill-line li:not(:last-child)::after {
  content: "/";
  margin: 0 7px;
  color: var(--line-strong);
}

.home-main {
  min-width: 0;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.section-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.section-index {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.section-head a {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  font-size: 12.5px;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  transition: border-color 0.14s, color 0.14s;
}

.section-head a:hover {
  color: var(--accent);
  border-color: var(--accent-soft);
}

.section-sub {
  margin: 10px 0 18px;
  font-size: 13px;
  color: var(--muted);
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.home-tools {
  margin-top: 44px;
}

.tool-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.home-tool {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 14px 16px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s, background 0.14s;
}

.home-tool:hover {
  border-color: var(--accent-soft);
  background: var(--soft);
}

.home-tool .tool-name {
  font-size: 13.5px;
  font-weight: 600;
}

.home-tool .tool-desc {
  font-size: 11.5px;
  color: var(--muted);
}

.home-posts {
  margin-top: 44px;
}

.post-list {
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  overflow: hidden;
}

.post-list li + li {
  border-top: 1px solid var(--border);
}

.post-list a {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 20px;
  padding: 15px 18px;
  transition: background 0.14s;
}

.post-list a:hover {
  background: var(--soft);
}

.post-date {
  flex: none;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
}

.post-title {
  font-size: 14.5px;
  font-weight: 500;
}

.post-list a:hover .post-title {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 1100px) {
  .home-layout {
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 36px;
  }
}

@media (max-width: 900px) {
  .home-layout {
    grid-template-columns: 1fr;
    gap: 32px;
    padding-top: 24px;
    padding-bottom: 48px;
  }

  .home-side {
    position: static;
  }
}

@media (max-width: 680px) {
  .project-grid {
    grid-template-columns: 1fr;
  }
}
</style>
