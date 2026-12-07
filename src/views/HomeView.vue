<script setup>
import { profile } from '../data/profile.js'
import { projects } from '../data/projects.js'
import ProfileCard from '../components/ProfileCard.vue'
import ProjectCard from '../components/ProjectCard.vue'

const featured = projects.slice(0, 4)
</script>

<template>
  <div class="container home-layout">
    <ProfileCard :profile="profile" />

    <section class="home-projects">
      <div class="section-head">
        <h2>项目</h2>
        <RouterLink to="/works">查看全部 →</RouterLink>
      </div>
      <p class="section-sub">点击卡片进入项目详情</p>
      <div class="project-grid">
        <ProjectCard v-for="project in featured" :key="project.slug" :project="project" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.home-layout {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 40px;
  padding-top: 30px;
  padding-bottom: 40px;
}

.home-projects {
  min-width: 0;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 4px;
}

.section-head h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
}

.section-head a {
  font-size: 12px;
  color: var(--accent);
}

.section-head a:hover {
  text-decoration: underline;
}

.section-sub {
  margin: 0 0 16px;
  font-size: 11.5px;
  color: var(--decorative);
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

@media (max-width: 820px) {
  .home-layout {
    grid-template-columns: 1fr;
    gap: 24px;
    padding-top: 20px;
  }

  .project-grid {
    grid-template-columns: 1fr;
  }
}
</style>
