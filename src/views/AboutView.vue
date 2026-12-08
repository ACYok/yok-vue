<script setup>
import { about } from '../data/about.js'
import { profile } from '../data/profile.js'
</script>

<template>
  <div class="container page about-page">
    <h1>关于</h1>

    <div class="intro">
      <p v-for="paragraph in about.intro" :key="paragraph">{{ paragraph }}</p>
    </div>

    <section>
      <h2>技能</h2>
      <div class="skill-groups">
        <div v-for="group in about.skills" :key="group.group" class="skill-group">
          <h3>{{ group.group }}</h3>
          <div class="chips">
            <span v-for="item in group.items" :key="item">{{ item }}</span>
          </div>
        </div>
      </div>
    </section>

    <section>
      <h2>经历</h2>
      <div class="timeline">
        <div v-for="item in about.timeline" :key="item.time" class="timeline-item">
          <span class="time">{{ item.time }}</span>
          <div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section>
      <h2>现在</h2>
      <p>{{ about.now }}</p>
    </section>

    <a class="download" :href="profile.resumeUrl" download>简介下载</a>
  </div>
</template>

<style scoped>
.about-page {
  max-width: 880px;
}

h1 {
  margin: 0 0 20px;
  font-size: 28px;
  font-weight: 700;
}

.intro p {
  margin: 0 0 14px;
  font-size: 15px;
  line-height: 1.95;
  color: #374151;
}

section {
  margin-top: 36px;
}

section h2 {
  margin: 0 0 14px;
  padding-bottom: 10px;
  font-size: 17px;
  font-weight: 650;
  border-bottom: 1px solid var(--border);
}

.skill-groups {
  display: grid;
  gap: 16px;
}

.skill-group h3 {
  margin: 0 0 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--muted);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.chips span {
  padding: 3px 10px;
  font-size: 12px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.timeline {
  display: grid;
  gap: 18px;
}

.timeline-item {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 16px;
}

.timeline-item .time {
  font-size: 13px;
  color: var(--muted);
}

.timeline-item h3 {
  margin: 0 0 5px;
  font-size: 15px;
  font-weight: 600;
}

.timeline-item p,
section > p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.85;
  color: #374151;
}

.download {
  display: inline-block;
  margin-top: 36px;
  padding: 8px 18px;
  font-size: 13.5px;
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
}

.download:hover {
  border-color: var(--accent-soft);
  color: var(--accent);
}

@media (max-width: 820px) {
  .timeline-item {
    grid-template-columns: 1fr;
    gap: 2px;
  }
}
</style>
