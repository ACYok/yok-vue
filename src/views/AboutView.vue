<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { about } from '../data/about.js'
import { profile } from '../data/profile.js'

const skillCount = computed(() =>
  about.skills.reduce((sum, group) => sum + group.items.length, 0),
)

function formatCount(count) {
  return String(count).padStart(2, '0')
}

function isExternalLink(link) {
  return /^https?:\/\//i.test(link)
}

function awardCardTag(award) {
  if (!award.link) return 'div'
  return isExternalLink(award.link) ? 'a' : RouterLink
}

function awardCardAttrs(award) {
  if (!award.link) return {}
  if (isExternalLink(award.link)) {
    return {
      href: award.link,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `${award.title} · ${award.work}（在新标签页打开）`,
    }
  }
  return { to: { path: award.link, query: { from: '/about' } } }
}
</script>

<template>
  <div class="container page about-page">
    <header class="about-head">
      <div class="head-text">
        <p class="eyebrow">ABOUT</p>
        <h1>关于</h1>
        <p class="head-sub">关于我的技能、经历，以及最近在做的事。</p>
      </div>
      <a class="download" :href="profile.resumeUrl" download>
        <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14ZM7.25 7.689V2a.75.75 0 0 1 1.5 0v5.689l1.97-1.969a.749.749 0 1 1 1.06 1.06l-3.25 3.25a.749.749 0 0 1-1.06 0L4.22 6.78a.749.749 0 1 1 1.06-1.06l1.97 1.969Z" />
        </svg>
        简介下载
      </a>
    </header>

    <div class="about-body">
      <div class="bento-row">
        <section class="bento-col" aria-labelledby="about-intro">
          <div class="block-head">
            <div class="block-title">
              <span class="block-index" aria-hidden="true">01</span>
              <h2 id="about-intro">简介</h2>
            </div>
          </div>
          <div class="intro-card">
            <p
              v-for="(paragraph, index) in about.intro"
              :key="paragraph"
              :class="{ lead: index === 0 }"
            >{{ paragraph }}</p>
          </div>
        </section>

        <section class="bento-col" aria-labelledby="about-now">
          <div class="block-head">
            <div class="block-title">
              <span class="block-index" aria-hidden="true">02</span>
              <h2 id="about-now">现在</h2>
            </div>
          </div>
          <div class="now-card">
            <span class="now-badge">
              <span class="now-dot" aria-hidden="true"></span>
              NOW
            </span>
            <p>{{ about.now }}</p>
          </div>
        </section>
      </div>

      <section class="skills-block" aria-labelledby="about-skills">
        <div class="block-head">
          <div class="block-title">
            <span class="block-index" aria-hidden="true">03</span>
            <h2 id="about-skills">技能</h2>
          </div>
          <span class="block-meta">{{ about.skills.length }} 组 · {{ skillCount }} 项</span>
        </div>
        <div class="skill-grid">
          <div
            v-for="(group, index) in about.skills"
            :key="group.group"
            class="skill-card"
          >
            <div class="skill-top">
              <span class="skill-index" aria-hidden="true">{{ formatCount(index + 1) }}</span>
              <span class="skill-count">{{ formatCount(group.items.length) }}</span>
            </div>
            <h3>{{ group.group }}</h3>
            <ul class="chips">
              <li v-for="item in group.items" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </section>

      <section class="experience-block" aria-labelledby="about-experience">
        <div class="block-head">
          <div class="block-title">
            <span class="block-index" aria-hidden="true">04</span>
            <h2 id="about-experience">经历</h2>
          </div>
        </div>
        <ol class="timeline">
          <li v-for="item in about.timeline" :key="item.time" class="timeline-item">
            <p class="timeline-time">{{ item.time }}</p>
            <div class="timeline-rail" aria-hidden="true">
              <span class="timeline-dot"></span>
            </div>
            <div class="timeline-card">
              <h3>{{ item.title }}</h3>
              <p class="timeline-desc">{{ item.desc }}</p>
            </div>
          </li>
        </ol>
      </section>

      <section class="awards-block" aria-labelledby="about-awards">
        <div class="block-head">
          <div class="block-title">
            <span class="block-index" aria-hidden="true">05</span>
            <h2 id="about-awards">奖项</h2>
          </div>
          <span class="block-meta">{{ formatCount(about.awards.length) }} 项</span>
        </div>
        <ol class="award-list">
          <li
            v-for="award in about.awards"
            :key="award.time + award.title + (award.track || '')"
            class="award-item"
          >
            <p class="award-time">{{ award.time }}</p>
            <div class="award-rail" aria-hidden="true">
              <span class="award-dot"></span>
            </div>
            <component
              :is="awardCardTag(award)"
              class="award-card"
              :class="{ 'award-link': award.link }"
              v-bind="awardCardAttrs(award)"
            >
              <div class="award-head">
                <h3>{{ award.title }}</h3>
                <span class="award-level" :class="{ national: award.level.includes('国家') }">
                  {{ award.level }}
                </span>
              </div>
              <p class="award-work">
                <!-- <span class="award-work-label">作品</span> -->
                <span class="award-work-name">{{ award.work }}</span>
                <span v-if="award.link" class="award-arrow" aria-hidden="true">↗</span>
              </p>
              <p v-if="award.track" class="award-track">{{ award.track }}</p>
            </component>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>

<style scoped>
.about-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 26px;
  border-bottom: 1px solid var(--border);
}

.eyebrow {
  margin: 0 0 8px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--accent);
}

h1 {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.head-sub {
  margin: 10px 0 0;
  font-size: 14px;
  color: var(--muted);
}

.download {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 38px;
  padding: 0 16px;
  font-size: 13.5px;
  font-weight: 500;
  color: #ffffff;
  background: #111827;
  border: 1px solid #111827;
  border-radius: var(--radius-button);
  transition: background 0.14s, border-color 0.14s;
}

.download:hover {
  background: #1f2937;
  border-color: #1f2937;
}

.about-body {
  display: grid;
  gap: 32px;
  margin-top: 32px;
}

.bento-row {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 20px;
  align-items: stretch;
}

.bento-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.block-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.block-title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.block-index {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.block-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.block-meta {
  flex: none;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--muted);
}

.intro-card {
  flex: 1;
  padding: 26px 28px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.intro-card p {
  max-width: 760px;
  margin: 0;
  font-size: 15px;
  line-height: 1.95;
  color: #374151;
}

.intro-card p + p {
  margin-top: 14px;
}

.intro-card .lead {
  font-size: 16px;
  color: var(--text);
}

.now-card {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
  padding: 24px 26px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-left: 3px solid var(--accent);
  border-radius: var(--radius-card);
}

.now-badge {
  display: inline-flex;
  flex: none;
  align-items: center;
  align-self: flex-start;
  gap: 6px;
  padding: 3px 10px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--accent);
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 999px;
}

.now-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

.now-card p {
  margin: 0;
  font-size: 15px;
  line-height: 1.9;
  color: #374151;
}

/* 技能 */
.skill-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.skill-card {
  display: flex;
  flex-direction: column;
  padding: 18px 20px 20px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s;
}

.skill-card:hover {
  border-color: var(--line-strong);
}

.skill-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.skill-index {
  letter-spacing: 0.08em;
  color: var(--accent);
}

.skill-card h3 {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 650;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.chips li {
  padding: 3px 9px;
  font-size: 12px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

/* 经历 */
.timeline {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.timeline-item {
  display: grid;
  grid-template-columns: 150px 20px minmax(0, 1fr);
  grid-template-areas: 'time rail card';
  gap: 14px;
}

.timeline-time {
  grid-area: time;
  margin: 20px 0 0;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--muted);
  text-align: right;
  white-space: nowrap;
}

.timeline-rail {
  position: relative;
  display: flex;
  grid-area: rail;
  justify-content: center;
}

.timeline-dot {
  position: relative;
  z-index: 1;
  width: 10px;
  height: 10px;
  margin-top: 22px;
  border: 2px solid var(--accent);
  border-radius: 50%;
  background: var(--bg);
}

.timeline-item:not(:last-child) .timeline-rail::after {
  content: '';
  position: absolute;
  top: 32px;
  bottom: -30px;
  left: 50%;
  width: 1px;
  background: var(--border);
  transform: translateX(-50%);
}

.timeline-card {
  grid-area: card;
  padding: 18px 22px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
}

.timeline-card h3 {
  margin: 0 0 5px;
  font-size: 15.5px;
  font-weight: 600;
}

.timeline-desc {
  max-width: 780px;
  margin: 0;
  font-size: 14.5px;
  line-height: 1.85;
  color: #374151;
}

/* 奖项 */
.award-list {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.award-item {
  display: grid;
  grid-template-columns: 150px 20px minmax(0, 1fr);
  grid-template-areas: 'time rail card';
  gap: 14px;
}

.award-time {
  grid-area: time;
  margin: 20px 0 0;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--muted);
  text-align: right;
  white-space: nowrap;
}

.award-rail {
  position: relative;
  display: flex;
  grid-area: rail;
  justify-content: center;
}

.award-dot {
  position: relative;
  z-index: 1;
  width: 10px;
  height: 10px;
  margin-top: 22px;
  border: 2px solid var(--accent);
  border-radius: 50%;
  background: var(--bg);
}

.award-item:not(:last-child) .award-rail::after {
  content: '';
  position: absolute;
  top: 32px;
  bottom: -30px;
  left: 50%;
  width: 1px;
  background: var(--border);
  transform: translateX(-50%);
}

.award-card {
  display: block;
  grid-area: card;
  padding: 18px 22px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s, background 0.14s;
}

.award-link {
  cursor: pointer;
}

.award-link:hover {
  background: var(--soft);
  border-color: var(--accent-soft);
}

.award-link:hover .award-head h3 {
  color: var(--accent);
}

.award-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}

.award-head h3 {
  margin: 0;
  font-size: 15.5px;
  font-weight: 600;
  line-height: 1.5;
}

.award-level {
  flex: none;
  padding: 2px 9px;
  font-size: 11.5px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.award-level.national {
  font-weight: 500;
  color: var(--accent);
  background: #eff6ff;
  border-color: #bfdbfe;
}

.award-work {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: #374151;
}

/* .award-work-label {
  flex: none;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.06em;
  color: var(--muted);
} */

.award-work-name {
  min-width: 0;
}

.award-arrow {
  font-size: 11px;
  color: var(--accent);
}

.award-track {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--muted);
}

@media (max-width: 1024px) {
  .skill-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .bento-row {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}

@media (max-width: 760px) {
  .about-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
    padding-bottom: 22px;
  }

  .about-body {
    gap: 28px;
    margin-top: 26px;
  }
}

@media (max-width: 640px) {
  .timeline-item {
    grid-template-columns: 20px minmax(0, 1fr);
    grid-template-areas:
      'rail time'
      'rail card';
    gap: 8px 12px;
  }

  .timeline-time {
    margin-top: 16px;
    text-align: left;
  }

  .award-item {
    grid-template-columns: 20px minmax(0, 1fr);
    grid-template-areas:
      'rail time'
      'rail card';
    gap: 8px 12px;
  }

  .award-time {
    margin-top: 16px;
    text-align: left;
  }
}

@media (max-width: 520px) {
  h1 {
    font-size: 28px;
  }

  .download {
    width: 100%;
  }

  .skill-grid {
    grid-template-columns: 1fr;
  }

  .intro-card {
    padding: 20px;
  }

  .now-card {
    padding: 18px;
  }

  .timeline-card {
    padding: 15px 16px;
  }
}
</style>
