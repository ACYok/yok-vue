<script setup>
import { projects } from '../data/projects.js'
import ProjectCard from '../components/ProjectCard.vue'
</script>

<template>
  <div class="container page">
    <header class="page-head">
      <h1>作品</h1>
      <p>做过的一些项目。卡片可以点进详情，代码和演示链接在详情页里。</p>
    </header>
    <div class="project-grid">
      <ProjectCard v-for="project in projects" :key="project.slug" :project="project" />
    </div>
  </div>
</template>

<style scoped>
.page-head {
  margin-bottom: 28px;
}

.page-head h1 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 700;
}

.page-head p {
  margin: 0;
  font-size: 13.5px;
  color: var(--muted);
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
}

@media (max-width: 820px) {
  .project-grid {
    grid-template-columns: 1fr;
  }
}
</style>
