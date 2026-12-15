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
        <div class="card-head">
          <span class="card-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
              <path d="m2.5 4.5 5.5 4 5.5-4" />
            </svg>
          </span>
          <h2 id="contact-email">邮箱</h2>
        </div>
        <div class="value-row">
          <a class="email-link" :href="`mailto:${profile.email}`">{{ profile.email }}</a>
          <button
            class="copy-email"
            :class="{ copied: copied === 'email' }"
            type="button"
            @click="copyEmail"
          >
            <svg v-if="copied === 'email'" class="copy-check" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
            <span aria-live="polite">{{ copied === 'email' ? '已复制' : '复制邮箱' }}</span>
          </button>
        </div>
        <p class="card-note">项目合作、技术交流或日常闲聊，都欢迎来信。</p>
      </section>

      <section class="contact-card phone-card" aria-labelledby="contact-phone">
        <div class="card-head">
          <span class="card-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5.4 2.5H3.3a.8.8 0 0 0-.8.8c0 5.5 4.7 10.2 10.2 10.2a.8.8 0 0 0 .8-.8v-2.1a.8.8 0 0 0-.6-.8l-2.1-.5a.8.8 0 0 0-.8.3l-.7 1a8.6 8.6 0 0 1-4.2-4.2l1-.7a.8.8 0 0 0 .3-.8l-.5-2.1a.8.8 0 0 0-.7-.6Z" />
            </svg>
          </span>
          <h2 id="contact-phone">电话 / 微信</h2>
        </div>
        <div class="value-row">
          <a class="phone-link" :href="`tel:${profile.phone}`">{{ phoneDisplay }}</a>
          <button
            class="copy-phone"
            :class="{ copied: copied === 'phone' }"
            type="button"
            @click="copyPhone"
          >
            <svg v-if="copied === 'phone'" class="copy-check" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
            <span aria-live="polite">{{ copied === 'phone' ? '已复制' : '复制号码' }}</span>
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
        <div class="card-head">
          <span class="card-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1.25a6.75 6.75 0 0 0-2.13 13.15c.34.06.46-.15.46-.33v-1.16c-1.88.41-2.28-.8-2.28-.8-.31-.78-.75-.99-.75-.99-.61-.42.05-.41.05-.41.68.05 1.03.7 1.03.7.6 1.03 1.58.73 1.96.56.06-.44.23-.73.42-.9-1.5-.17-3.08-.75-3.08-3.34 0-.74.26-1.34.7-1.82-.07-.17-.3-.86.07-1.79 0 0 .57-.18 1.86.69a6.4 6.4 0 0 1 3.38 0c1.29-.87 1.86-.69 1.86-.69.37.93.14 1.62.07 1.79.44.48.7 1.08.7 1.82 0 2.6-1.59 3.17-3.09 3.33.24.21.46.62.46 1.26v1.87c0 .18.12.4.47.33A6.75 6.75 0 0 0 8 1.25Z" />
            </svg>
          </span>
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
        <div class="card-head">
          <span class="card-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <rect x="2.5" y="2.5" width="11" height="11" rx="1.5" />
              <path d="M5 5.5h6M5 8h6M5 10.5h4" />
            </svg>
          </span>
          <h2>CSDN</h2>
          <span class="channel-handle">{{ csdnDisplay }}</span>
        </div>
        <p class="channel-desc">技术文章与学习记录</p>
      </a>

      <section class="contact-card topics-card" aria-labelledby="contact-topics">
        <div class="card-head">
          <span class="card-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3.5 3h9A1.5 1.5 0 0 1 14 4.5v5a1.5 1.5 0 0 1-1.5 1.5H8l-2.8 2.2V11H3.5A1.5 1.5 0 0 1 2 9.5v-5A1.5 1.5 0 0 1 3.5 3Z" />
            </svg>
          </span>
          <h2 id="contact-topics">可以聊什么</h2>
        </div>
        <ul class="topic-list">
          <li v-for="topic in contact.topics" :key="topic.title">
            <span class="topic-title">{{ topic.title }}</span>
            <span class="topic-desc">{{ topic.desc }}</span>
          </li>
        </ul>
      </section>

      <section class="contact-card tips-card" aria-labelledby="contact-tips">
        <div class="card-head">
          <span class="card-icon" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="8" cy="8" r="6" />
              <path d="M8 7.4v3.1M8 5.2v.1" />
            </svg>
          </span>
          <h2 id="contact-tips">联系提示</h2>
        </div>
        <ul class="tip-list">
          <li v-for="tip in contact.tips" :key="tip">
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
  transition: border-color 0.14s, background 0.14s;
}

.email-card {
  grid-column: span 4;
  background: linear-gradient(160deg, #f8fbff 0%, #eff6ff 100%);
  border-color: #dbeafe;
  border-left: 3px solid var(--accent);
}

.phone-card {
  grid-column: span 2;
  border-left: 3px solid var(--accent-soft);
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
  background: var(--soft);
  border-color: var(--accent-soft);
}

a.channel-card:hover h2 {
  color: var(--accent);
}

.card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  margin-bottom: 14px;
}

.card-icon {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  color: #4b5563;
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 7px;
}

.email-card .card-icon,
.phone-card .card-icon {
  color: var(--accent);
  background: #eff6ff;
  border-color: #dbeafe;
}

.contact-card h2 {
  margin: 0;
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
  font-size: 22px;
  font-weight: 600;
  color: var(--text);
  overflow-wrap: anywhere;
  transition: color 0.14s;
}

.email-link:hover,
.phone-link:hover {
  color: var(--accent);
}

.email-link:focus-visible,
.phone-link:focus-visible {
  border-radius: 4px;
  outline: 2px solid var(--accent);
  outline-offset: 4px;
}

.copy-email {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 6px 12px;
  font: inherit;
  font-size: 13px;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  cursor: pointer;
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.copy-phone {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 6px 12px;
  font: inherit;
  font-size: 13px;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  cursor: pointer;
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.copy-check {
  flex: none;
}

.copy-email:hover,
.copy-phone:hover {
  border-color: var(--accent-soft);
  color: var(--accent);
}

.copy-email.copied,
.copy-phone.copied {
  color: var(--accent);
  background: #eff6ff;
  border-color: #bfdbfe;
}

.card-note {
  margin: auto 0 0;
  padding-top: 4px;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--muted);
}

.email-card .card-note {
  color: #4b5563;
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

.topic-list,
.tip-list {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}

.topic-list li,
.tip-list li {
  align-items: baseline;
  padding: 10px 0;
  font-size: 13.5px;
  line-height: 1.75;
}

.topic-list li {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  gap: 4px 12px;
}

.tip-list li {
  color: #374151;
}

.topic-list li:first-child,
.tip-list li:first-child {
  padding-top: 0;
}

.topic-list li:last-child,
.tip-list li:last-child {
  padding-bottom: 0;
}

.topic-list li + li,
.tip-list li + li {
  border-top: 1px solid var(--border);
}

.topic-title {
  font-size: 14px;
  font-weight: 600;
}

.topic-desc {
  min-width: 0;
  color: var(--muted);
}

@media (max-width: 1024px) {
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
    font-size: 18px;
  }

  .topic-list li {
    grid-template-columns: 1fr;
    gap: 3px;
  }
}
</style>
