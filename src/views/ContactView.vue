<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { contact } from '../data/contact.js'
import { profile } from '../data/profile.js'

const copied = ref('')
let timerId

const githubDisplay = computed(() => (profile.github || '').replace(/^https?:\/\//, ''))
const csdnDisplay = computed(() => (profile.csdn || '').replace(/^https?:\/\//, ''))
const phoneDisplay = computed(() => {
  const phone = profile.phone || ''
  return /^\d{11}$/.test(phone)
    ? `${phone.slice(0, 3)} ${phone.slice(3, 7)} ${phone.slice(7)}`
    : phone
})

function formatCount(count) {
  return String(count).padStart(2, '0')
}

async function copyValue(text, field) {
  let copiedOk = false
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      copiedOk = true
    } catch {
      copiedOk = false
    }
  }
  if (!copiedOk) copiedOk = fallbackCopy(text)
  if (!copiedOk) return

  copied.value = field
  clearTimeout(timerId)
  timerId = setTimeout(() => {
    copied.value = ''
  }, 2000)
}

function copyEmail() {
  return copyValue(profile.email, 'email')
}

function copyPhone() {
  return copyValue(profile.phone, 'phone')
}

function fallbackCopy(text) {
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  document.body.removeChild(field)
  return ok
}

onBeforeUnmount(() => clearTimeout(timerId))
</script>

<template>
  <div class="container page contact-page">
    <header class="contact-head">
      <div class="head-text">
        <p class="eyebrow">CONTACT</p>
        <h1>联系</h1>
        <p class="head-sub">{{ contact.intro }}</p>
      </div>
      <p class="head-status">
        <span class="status-dot" aria-hidden="true"></span>
        欢迎来信交流
      </p>
    </header>

    <div class="contact-grid">
      <section class="contact-card email-card" aria-labelledby="contact-email">
        <div class="card-top">
          <span class="card-index" aria-hidden="true">01</span>
          <span class="card-label">email</span>
        </div>
        <h2 id="contact-email">邮箱</h2>
        <div class="value-row">
          <a class="email-link" :href="`mailto:${profile.email}`">{{ profile.email }}</a>
          <button class="copy-email" type="button" @click="copyEmail">
            {{ copied === 'email' ? '已复制' : '复制邮箱' }}
          </button>
        </div>
        <p class="card-note">项目合作、技术交流或日常闲聊，都欢迎来信。</p>
      </section>

      <section class="contact-card phone-card" aria-labelledby="contact-phone">
        <div class="card-top">
          <span class="card-index" aria-hidden="true">02</span>
          <span class="card-label">phone</span>
        </div>
        <h2 id="contact-phone">电话 / 微信</h2>
        <div class="value-row">
          <a class="phone-link" :href="`tel:${profile.phone}`">{{ phoneDisplay }}</a>
          <button class="copy-phone" type="button" @click="copyPhone">
            {{ copied === 'phone' ? '已复制' : '复制号码' }}
          </button>
        </div>
        <p class="card-note">微信同号，可通过手机号添加；添加时请简单备注来意。</p>
      </section>

      <a
        class="contact-card channel-card"
        :href="profile.github"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub（在新标签页打开）"
      >
        <div class="card-top">
          <span class="card-index" aria-hidden="true">03</span>
          <span class="card-label">github</span>
          <span class="channel-arrow" aria-hidden="true">↗</span>
        </div>
        <div class="channel-main">
          <h2>GitHub</h2>
          <span class="channel-handle">{{ githubDisplay }}</span>
        </div>
        <p class="channel-desc">代码仓库与开源项目</p>
      </a>

      <a
        class="contact-card channel-card"
        :href="profile.csdn"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="CSDN 主页（在新标签页打开）"
      >
        <div class="card-top">
          <span class="card-index" aria-hidden="true">04</span>
          <span class="card-label">csdn</span>
          <span class="channel-arrow" aria-hidden="true">↗</span>
        </div>
        <div class="channel-main">
          <h2>CSDN</h2>
          <span class="channel-handle">{{ csdnDisplay }}</span>
        </div>
        <p class="channel-desc">技术文章与学习记录</p>
      </a>

      <section class="contact-card topics-card" aria-labelledby="contact-topics">
        <div class="card-top">
          <span class="card-index" aria-hidden="true">05</span>
          <span class="card-label">topics</span>
        </div>
        <h2 id="contact-topics">可以聊什么</h2>
        <ul class="topic-list">
          <li v-for="topic in contact.topics" :key="topic.title">
            <span class="topic-title">{{ topic.title }}</span>
            <span class="topic-desc">{{ topic.desc }}</span>
          </li>
        </ul>
      </section>

      <section class="contact-card tips-card" aria-labelledby="contact-tips">
        <div class="card-top">
          <span class="card-index" aria-hidden="true">06</span>
          <span class="card-label">tips</span>
        </div>
        <h2 id="contact-tips">联系提示</h2>
        <ul class="tip-list">
          <li v-for="(tip, index) in contact.tips" :key="tip">
            <span class="tip-index" aria-hidden="true">{{ formatCount(index + 1) }}</span>
            <span>{{ tip }}</span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style scoped>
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

.contact-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 26px;
  border-bottom: 1px solid var(--border);
}

.head-status {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 6px 12px;
  font-size: 12.5px;
  color: var(--accent);
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 999px;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

.head-sub {
  margin: 10px 0 0;
  font-size: 14px;
  color: var(--muted);
}

.contact-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 20px;
  margin-top: 28px;
}

.contact-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 24px 26px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  transition: border-color 0.14s;
}

.email-card {
  grid-column: span 4;
  border-left: 3px solid var(--accent);
}

.phone-card {
  grid-column: span 2;
}

.channel-card {
  grid-column: span 3;
}

.topics-card {
  grid-column: span 4;
}

.tips-card {
  grid-column: span 2;
}

a.channel-card:hover {
  border-color: var(--accent-soft);
}

a.channel-card:hover h2 {
  color: var(--accent);
}

.card-top {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}

.card-index {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.card-label {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: var(--muted);
}

.channel-arrow {
  margin-left: auto;
  font-size: 11px;
  color: var(--accent);
}

.contact-card h2 {
  margin: 0 0 12px;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.01em;
  transition: color 0.14s;
}

.value-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.email-link,
.phone-link {
  font-size: 20px;
  font-weight: 600;
  color: var(--text);
  overflow-wrap: anywhere;
  transition: color 0.14s;
}

.email-link:hover,
.phone-link:hover {
  color: var(--accent);
}

.copy-email {
  min-height: 32px;
  padding: 5px 12px;
  font: inherit;
  font-size: 13px;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  cursor: pointer;
  transition: border-color 0.14s, color 0.14s;
}

.copy-phone {
  min-height: 32px;
  padding: 5px 12px;
  font: inherit;
  font-size: 13px;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  cursor: pointer;
  transition: border-color 0.14s, color 0.14s;
}

.copy-email:hover,
.copy-phone:hover {
  border-color: var(--accent-soft);
  color: var(--accent);
}

.card-note {
  margin: auto 0 0;
  padding-top: 4px;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--muted);
}

.channel-main {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 8px;
}

.channel-main h2 {
  margin: 0;
}

.channel-handle {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--muted);
  overflow-wrap: anywhere;
}

.channel-desc {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--muted);
}

.topic-list {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.topic-list li {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  gap: 12px;
  align-items: baseline;
}

.topic-title {
  font-size: 14px;
  font-weight: 600;
}

.topic-desc {
  min-width: 0;
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--muted);
}

.tip-list {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tip-list li {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  gap: 4px;
  font-size: 13.5px;
  line-height: 1.75;
  color: #374151;
}

.tip-index {
  padding-top: 2px;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--accent);
}

@media (max-width: 900px) {
  .contact-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
    margin-top: 24px;
  }

  .email-card,
  .phone-card,
  .topics-card,
  .tips-card {
    grid-column: 1 / -1;
  }

  .channel-card {
    grid-column: span 1;
  }
}

@media (max-width: 560px) {
  .contact-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
    padding-bottom: 22px;
  }

  h1 {
    font-size: 28px;
  }

  .contact-grid {
    grid-template-columns: 1fr;
  }

  .channel-card {
    grid-column: 1 / -1;
  }

  .contact-card {
    padding: 20px;
  }

  .email-link,
  .phone-link {
    font-size: 17px;
  }

  .topic-list li {
    grid-template-columns: 1fr;
    gap: 3px;
  }
}
</style>
