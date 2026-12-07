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
const featuredSkills = about.skills.flatMap((group) => group.items).slice(0, 6)
</script>

<template>
  <div class="container home-layout">
    <aside class="home-side">
      <ProfileCard :profile="profile" />
      <div class="side-skills">
        <h2>技能</h2>
        <div class="chips">
          <span v-for="item in featuredSkills" :key="item">{{ item }}</span>
        </div>
      </div>
    </aside>

    <div class="home-main">
      <section class="home-projects">
        <div class="section-head">
          <h2>项目</h2>
          <RouterLink to="/works">查看全部</RouterLink>
        </div>
        <p class="section-sub">点击卡片进入项目详情</p>
        <div class="project-grid">
          <ProjectCard v-for="project in featured" :key="project.slug" :project="project" />
        </div>
      </section>

      <section class="home-tools">
        <div class="section-head">
          <h2>常用工具</h2>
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
            <span class="tool-name">{{ item.name }}<span class="arrow" aria-hidden="true">↗</span></span>
            <span class="tool-desc">{{ item.desc }}</span>
          </a>
        </div>
      </section>

      <section class="home-posts">
        <div class="section-head">
          <h2>最近在写</h2>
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
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 48px;
  padding-top: 32px;
  padding-bottom: 56px;
}

.home-side {
  position: sticky;
  top: calc(var(--header-h) + 16px);
  align-self: start;
  padding: 20px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.side-skills {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.side-skills h2 {
  margin: 0 0 9px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chips span {
  padding: 2px 9px;
  font-size: 11px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.home-main {
  min-width: 0;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.section-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
}

.section-head a {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 32px;
  padding: 0 12px;
  font-size: 12.5px;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  transition: border-color 0.12s, color 0.12s;
}

.section-head a:hover {
  color: var(--accent);
  border-color: var(--accent-soft);
}

.section-sub {
  margin: 0 0 16px;
  font-size: 12px;
  color: var(--muted);
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.home-tools {
  margin-top: 32px;
}

.tool-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
}

.home-tool {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px 14px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.12s, background 0.12s;
}

.home-tool:hover {
  border-color: var(--accent-soft);
  background: var(--soft);
}

.home-tool .tool-name {
  font-size: 12.5px;
  font-weight: 600;
}

.home-tool .arrow {
  margin-left: 4px;
  font-size: 10px;
  color: var(--accent);
}

.home-tool .tool-desc {
  font-size: 11px;
  color: var(--muted);
}

.home-posts {
  margin-top: 32px;
}

.post-list {
  margin: 14px 0 0;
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
  gap: 16px;
  padding: 14px 16px;
  transition: background 0.12s;
}

.post-list a:hover {
  background: var(--soft);
}

.post-title {
  font-size: 13.5px;
  font-weight: 500;
}

.post-date {
  flex: none;
  font-size: 11.5px;
  color: var(--muted);
}

@media (max-width: 1024px) {
  .tool-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .home-layout {
    grid-template-columns: 1fr;
    gap: 28px;
    padding-top: 20px;
    padding-bottom: 40px;
  }

  .home-side {
    position: static;
  }

  .project-grid {
    grid-template-columns: 1fr;
  }
}
</style>
