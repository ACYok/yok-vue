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
    const detail = award.work ? `${award.title} · ${award.work}` : award.title
    return {
      href: award.link,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `${detail}（在新标签页打开）`,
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
        <ul class="head-meta">
          <li>{{ profile.location }}</li>
          <li v-for="item in about.meta" :key="item">{{ item }}</li>
        </ul>
      </div>
      <a class="download" :href="profile.resumeUrl" download>
        <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14ZM7.25 7.689V2a.75.75 0 0 1 1.5 0v5.689l1.97-1.969a.749.749 0 1 1 1.06 1.06l-3.25 3.25a.749.749 0 0 1-1.06 0L4.22 6.78a.749.749 0 1 1 1.06-1.06l1.97 1.969Z" />
        </svg>
        简介下载
      </a>
    </header>

    <div class="about-body">
      <div class="about-top">
        <section id="about-intro" class="about-section" aria-labelledby="about-intro-title">
          <div class="block-head">
            <div class="block-title">
              <h2 id="about-intro-title">简介</h2>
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

        <section id="about-now" class="about-section" aria-labelledby="about-now-title">
          <div class="block-head">
            <div class="block-title">
              <h2 id="about-now-title">现在</h2>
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

      <section id="about-skills" class="about-section" aria-labelledby="about-skills-title">
        <div class="block-head">
          <div class="block-title">
            <h2 id="about-skills-title">技能</h2>
          </div>
          <span class="block-meta">{{ about.skills.length }} 组 · {{ skillCount }} 项</span>
        </div>
        <div class="skill-grid">
          <div
            v-for="group in about.skills"
            :key="group.group"
            class="skill-group"
          >
            <h3>{{ group.group }}</h3>
            <ul class="skill-tags">
              <li v-for="item in group.items" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="about-experience" class="about-section" aria-labelledby="about-experience-title">
        <div class="block-head">
          <div class="block-title">
            <h2 id="about-experience-title">经历</h2>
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

      <section id="about-awards" class="about-section" aria-labelledby="about-awards-title">
        <div class="block-head">
          <div class="block-title">
            <h2 id="about-awards-title">奖项</h2>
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
              <p v-if="award.work || award.track" class="award-meta">
                <span v-if="award.work" class="award-work-name">{{ award.work }}</span>
                <span v-if="award.work && award.track" class="award-sep" aria-hidden="true">·</span>
                <span v-if="award.track" class="award-track">{{ award.track }}</span>
              </p>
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
  color: var(--accent-fg);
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

.head-meta {
  display: flex;
  flex-wrap: wrap;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--muted);
}

.head-meta li {
  display: inline-flex;
  align-items: center;
}

.head-meta li:not(:last-child)::after {
  content: '/';
  margin: 0 10px;
  font-family: var(--font-mono);
  color: var(--line-strong);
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
  background: var(--accent-emphasis);
  border: 1px solid var(--accent-emphasis);
  border-radius: var(--radius-button);
  box-shadow: var(--shadow-sm);
  transition: background 0.14s, border-color 0.14s;
}

.download:hover {
  background: var(--accent-button-hover);
  border-color: var(--accent-button-hover);
}

.about-body {
  display: grid;
  gap: 32px;
  margin-top: 28px;
}

.about-section {
  min-width: 0;
}

.about-top {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
  gap: 20px;
  align-items: stretch;
}

.about-top > .about-section {
  display: flex;
  flex-direction: column;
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

.block-head h2 {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.block-head h2::before {
  content: '';
  width: 4px;
  height: 14px;
  border-radius: 2px;
  background: linear-gradient(180deg, var(--accent), var(--accent-soft));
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
  max-width: 920px;
  margin: 0;
  font-size: 15px;
  line-height: 1.95;
  color: var(--text-secondary);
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
  gap: 16px;
  padding: 26px 28px;
  background: linear-gradient(160deg, var(--tint-bg) 0%, var(--accent-subtle) 70%, var(--tint-strong) 100%);
  border: 1px solid var(--accent-muted);
  border-radius: var(--radius-card);
}

.now-badge {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 6px;
  padding: 4px 11px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--accent-fg);
  background: var(--bg);
  border: 1px solid var(--accent-muted);
  border-radius: 999px;
  box-shadow: 0 1px 2px rgba(18, 150, 219, 0.1);
}

.now-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 3px rgba(18, 150, 219, 0.16);
}

.now-card p {
  margin: 0;
  font-size: 15.5px;
  font-weight: 500;
  line-height: 1.95;
  color: var(--accent-fg);
}

/* 技能 */
.skill-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.skill-group {
  --group-color: var(--accent);
  --group-fg: var(--accent-fg);
  --group-subtle: var(--accent-subtle);
  --group-muted: var(--accent-muted);
  padding: 18px 20px 20px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s, box-shadow 0.14s;
}

.skill-group:nth-child(4n + 2) {
  --group-color: var(--success-fg);
  --group-fg: var(--success-fg);
  --group-subtle: var(--success-subtle);
  --group-muted: var(--success-muted);
}

.skill-group:nth-child(4n + 3) {
  --group-color: var(--done-fg);
  --group-fg: var(--done-fg);
  --group-subtle: var(--done-subtle);
  --group-muted: var(--done-muted);
}

.skill-group:nth-child(4n + 4) {
  --group-color: var(--attention-fg);
  --group-fg: var(--attention-fg);
  --group-subtle: var(--attention-subtle);
  --group-muted: var(--attention-muted);
}

.skill-group:hover {
  border-color: var(--group-muted);
  box-shadow: var(--shadow-sm);
}

.skill-group h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  font-size: 14.5px;
  font-weight: 650;
  letter-spacing: 0.01em;
}

.skill-group h3::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: var(--group-color);
}

.skill-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.skill-tags li {
  padding: 4px 9px;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.5;
  color: var(--text-secondary);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 5px;
  transition: color 0.14s, border-color 0.14s, background 0.14s;
}

.skill-tags li:hover {
  color: var(--group-fg);
  background: var(--group-subtle);
  border-color: var(--group-muted);
}

/* 经历与奖项共用的时间线布局 */
.timeline,
.award-list {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.timeline {
  --rail-gap: 16px;
}

.award-list {
  --rail-gap: 12px;
}

.timeline-item,
.award-item {
  display: grid;
  grid-template-columns: 150px 20px minmax(0, 1fr);
  grid-template-areas: 'time rail card';
  gap: var(--rail-gap);
}

.timeline-item {
  --dot-top: 22px;
}

.award-item {
  --dot-top: 21px;
}

.timeline-time,
.award-time {
  grid-area: time;
  margin: calc(var(--dot-top) - 2px) 0 0;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--muted);
  text-align: right;
  white-space: nowrap;
}

.timeline-rail,
.award-rail {
  position: relative;
  display: flex;
  grid-area: rail;
  justify-content: center;
}

.timeline-dot,
.award-dot {
  position: relative;
  z-index: 1;
  width: 10px;
  height: 10px;
  margin-top: var(--dot-top);
  border: 2px solid var(--accent);
  border-radius: 50%;
  background: var(--bg);
  box-shadow: 0 0 0 3px var(--accent-subtle);
}

.timeline-item:not(:last-child) .timeline-rail::after,
.award-item:not(:last-child) .award-rail::after {
  content: '';
  position: absolute;
  top: calc(var(--dot-top) + 10px);
  bottom: calc(-1 * (var(--rail-gap) + var(--dot-top) - 7px));
  left: 50%;
  width: 1px;
  background: var(--border);
  transform: translateX(-50%);
}

/* 经历 */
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
  color: var(--text-secondary);
}

/* 奖项 */
.award-card {
  display: block;
  grid-area: card;
  padding: 15px 18px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s, background 0.14s;
}

.award-link {
  cursor: pointer;
}

.award-link:hover {
  background: var(--accent-subtle);
  border-color: var(--accent-soft);
  box-shadow: var(--shadow-sm);
}

.award-link:hover .award-head h3 {
  color: var(--accent-fg);
}

.award-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 12px;
}

.award-head h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.5;
}

.award-level {
  flex: none;
  padding: 1px 8px;
  font-size: 11px;
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.award-level.national {
  font-weight: 500;
  color: var(--attention-fg);
  background: var(--attention-subtle);
  border-color: var(--attention-muted);
}

.award-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-secondary);
}

.award-work-name {
  min-width: 0;
}

.award-sep {
  color: var(--line-strong);
}

.award-track {
  margin: 0;
  font-size: 12.5px;
  color: var(--muted);
}

@media (max-width: 900px) {
  .about-top {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .now-card p {
    max-width: 720px;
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
    margin-top: 22px;
  }

  .skill-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .timeline-item,
  .award-item {
    grid-template-columns: 20px minmax(0, 1fr);
    grid-template-areas:
      'rail time'
      'rail card';
    gap: 8px 12px;
    --dot-top: 7px;
  }

  .timeline-time,
  .award-time {
    margin-top: 5px;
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

  .intro-card {
    padding: 20px;
  }

  .now-card {
    padding: 22px 20px;
  }

  .skill-group {
    padding: 16px 16px 18px;
  }

  .timeline-card {
    padding: 15px 16px;
  }

  .award-card {
    padding: 13px 15px;
  }
}
</style>
