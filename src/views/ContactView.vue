<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { contact } from '../data/contact.js'
import { profile } from '../data/profile.js'

const copied = ref('')
let timerId

const topic = ref(contact.topics[0]?.title || '')
const sender = ref('')
const message = ref('')
const messageRef = ref(null)
const notice = ref('')
const noticeIsError = ref(false)

const githubDisplay = computed(() => (profile.github || '').replace(/^https?:\/\//, ''))
const csdnDisplay = computed(() => (profile.csdn || '').replace(/^https?:\/\//, ''))
const phoneDisplay = computed(() => {
  const phone = profile.phone || ''
  return /^\d{11}$/.test(phone)
    ? `${phone.slice(0, 3)} ${phone.slice(3, 7)} ${phone.slice(7)}`
    : phone
})

const canSend = computed(() => message.value.trim().length > 0)
const mailSubject = computed(() => {
  const name = sender.value.trim()
  return `${topic.value}｜来自${name || '网站访客'}的留言`
})
const mailBody = computed(() => {
  const name = sender.value.trim()
  const lines = []
  if (name) lines.push(`你好，我是${name}。`, '')
  lines.push(message.value.trim())
  lines.push('', '—— 来自个人主页联系页')
  return lines.join('\n')
})
const mailtoHref = computed(() => {
  const subject = encodeURIComponent(mailSubject.value)
  const body = encodeURIComponent(mailBody.value)
  return `mailto:${profile.email}?subject=${subject}&body=${body}`
})
const messageText = computed(() => `主题：${mailSubject.value}\n\n${mailBody.value}`)

watch(message, () => {
  if (notice.value) {
    notice.value = ''
    noticeIsError.value = false
  }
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

function copyMessage() {
  return copyValue(messageText.value, 'message')
}

function sendMessage() {
  if (!canSend.value) {
    noticeIsError.value = true
    notice.value = '请先填写留言内容，再打开邮件客户端。'
    messageRef.value?.focus()
    return
  }
  noticeIsError.value = false
  notice.value = `已尝试打开邮件客户端。如果没有弹出邮件应用，可以打开 163 邮箱或复制内容，手动发送至 ${profile.email}。`
  const link = document.createElement('a')
  link.href = mailtoHref.value
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function downloadContact() {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${profile.name}`,
    `NICKNAME:${profile.handle}`,
    `EMAIL;TYPE=INTERNET:${profile.email}`,
    `TEL;TYPE=CELL:${profile.phone}`,
    `URL:${profile.github}`,
    `URL:${profile.csdn}`,
    'END:VCARD',
  ]
  const blob = new Blob([`${lines.join('\r\n')}\r\n`], { type: 'text/vcard;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${profile.name}.vcf`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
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
      <div class="head-actions">
        <p class="head-status">
          <span class="status-dot" aria-hidden="true"></span>
          欢迎来信交流
        </p>
        <button class="save-contact" type="button" @click="downloadContact">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M8 2.5v7.5m0 0 2.8-2.8M8 10 5.2 7.2M2.5 13.5h11" />
          </svg>
          <span>保存联系人</span>
        </button>
      </div>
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
        class="contact-card channel-card channel-github"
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
        class="contact-card channel-card channel-csdn"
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

      <section class="contact-card message-card" aria-labelledby="contact-message">
        <div class="message-aside">
          <div class="card-head">
            <span class="card-icon" aria-hidden="true">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11.5 2.5a1.5 1.5 0 0 1 2.1 2.1L6 12.2l-3 .9.9-3Z" />
                <path d="m10 4 2 2" />
              </svg>
            </span>
            <h2 id="contact-message">快速留言</h2>
          </div>
          <p class="message-desc">在这里写好内容，会生成一封预填邮件发送到我的邮箱；也可以复制内容后手动发送。</p>
          <p class="message-recipient">发送至 <a :href="`mailto:${profile.email}`">{{ profile.email }}</a></p>
        </div>

        <form class="message-form" @submit.prevent="sendMessage">
          <label class="field">
            <span class="field-label">主题</span>
            <select v-model="topic" class="field-control">
              <option v-for="item in contact.topics" :key="item.title" :value="item.title">
                {{ item.title }}
              </option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">称呼（可选）</span>
            <input v-model="sender" class="field-control" type="text" placeholder="怎么称呼您" />
          </label>
          <label class="field field-wide">
            <span class="field-label">留言内容</span>
            <textarea
              ref="messageRef"
              v-model="message"
              class="field-control field-textarea"
              rows="4"
              placeholder="想聊的事情、项目背景或问题…"
            ></textarea>
          </label>
          <div class="message-actions field-wide">
            <button class="msg-send" type="button" @click="sendMessage">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M2 8 14 2l-4 12-2.5-4.5Z" />
                <path d="M7.5 9.5 14 2" />
              </svg>
              <span>打开邮件客户端</span>
            </button>
            <button
              class="msg-copy"
              :class="{ copied: copied === 'message' }"
              type="button"
              @click="copyMessage"
            >
              <svg v-if="copied === 'message'" class="copy-check" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
              <span aria-live="polite">{{ copied === 'message' ? '已复制' : '复制内容' }}</span>
            </button>
            <a
              v-if="profile.webmail"
              class="msg-webmail"
              :href="profile.webmail"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="打开 163 邮箱（在新标签页打开）"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
                <path d="m2.5 4.5 5.5 4 5.5-4" />
              </svg>
              <span>打开 163 邮箱</span>
            </a>
          </div>
          <p
            v-if="notice"
            class="message-notice"
            :class="{ error: noticeIsError }"
            role="status"
            aria-live="polite"
          >{{ notice }}</p>
        </form>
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
  color: var(--accent-fg);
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

.head-actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.head-status {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 6px 12px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--success-fg);
  background: var(--success-subtle);
  border: 1px solid var(--success-muted);
  border-radius: 999px;
}

.save-contact {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 12px;
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  cursor: pointer;
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.save-contact:hover {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-muted);
}

.save-contact svg {
  color: var(--muted);
  transition: color 0.14s;
}

.save-contact:hover svg {
  color: var(--accent-fg);
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--success-fg);
  box-shadow: 0 0 0 3px rgba(26, 127, 55, 0.16);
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
  transition: border-color 0.14s, background 0.14s, box-shadow 0.14s;
}

.email-card {
  grid-column: span 4;
  background: linear-gradient(160deg, var(--tint-bg) 0%, var(--accent-subtle) 100%);
  border-color: var(--accent-muted);
  border-left: 3px solid var(--accent);
}

.phone-card {
  grid-column: span 2;
  border-left: 3px solid var(--success-muted);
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
  box-shadow: var(--shadow-md);
}

.channel-github:hover {
  background: var(--soft);
  border-color: var(--line-strong);
}

.channel-github:hover h2 {
  color: var(--accent-fg);
}

.channel-csdn:hover {
  background: var(--danger-subtle);
  border-color: var(--danger-muted);
}

.channel-csdn:hover h2 {
  color: var(--danger-fg);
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
  color: var(--muted);
  background: var(--soft);
  border: 1px solid var(--border);
  border-radius: 7px;
}

.email-card .card-icon {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-muted);
}

.phone-card .card-icon {
  color: var(--success-fg);
  background: var(--success-subtle);
  border-color: var(--success-muted);
}

.channel-csdn .card-icon {
  color: var(--danger-fg);
  background: var(--danger-subtle);
  border-color: var(--danger-muted);
}

.topics-card .card-icon {
  color: var(--done-fg);
  background: var(--done-subtle);
  border-color: var(--done-muted);
}

.tips-card .card-icon {
  color: var(--attention-fg);
  background: var(--attention-subtle);
  border-color: var(--attention-muted);
}

.message-card .card-icon {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-muted);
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

.email-link:hover {
  color: var(--accent-fg);
}

.phone-link:hover {
  color: var(--success-fg);
}

.email-link:focus-visible,
.phone-link:focus-visible {
  border-radius: 4px;
  outline: 2px solid var(--accent-soft);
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
  color: var(--accent-fg);
  background: var(--accent-subtle);
}

.copy-email.copied,
.copy-phone.copied {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-muted);
}

.card-note {
  margin: auto 0 0;
  padding-top: 4px;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--muted);
}

.email-card .card-note {
  color: var(--text-secondary);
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
  color: var(--text-secondary);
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

.message-card {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: 24px 36px;
  align-items: start;
  background: linear-gradient(160deg, var(--bg) 0%, var(--tint-bg) 100%);
}

.message-card .card-head {
  margin-bottom: 12px;
}

.message-desc {
  max-width: 380px;
  margin: 0;
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--muted);
}

.message-recipient {
  margin: 14px 0 0;
  font-size: 12.5px;
  color: var(--muted);
  overflow-wrap: anywhere;
}

.message-recipient a {
  color: var(--accent-fg);
  font-weight: 500;
}

.message-recipient a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.message-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
  min-width: 0;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.field-wide {
  grid-column: 1 / -1;
}

.field-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
}

.field-control {
  width: 100%;
  min-height: 38px;
  padding: 8px 11px;
  font: inherit;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  transition: border-color 0.14s, box-shadow 0.14s;
}

.field-control::placeholder {
  color: var(--muted);
}

.field-control:focus {
  border-color: var(--accent-soft);
  outline: none;
  box-shadow: 0 0 0 3px var(--accent-ring);
}

select.field-control {
  cursor: pointer;
}

.field-textarea {
  min-height: 108px;
  resize: vertical;
}

.message-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.msg-send,
.msg-copy,
.msg-webmail {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 14px;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  border-radius: var(--radius-button);
  cursor: pointer;
  transition: border-color 0.14s, color 0.14s, background 0.14s;
}

.msg-send {
  color: #ffffff;
  background: var(--accent-emphasis);
  border: 1px solid var(--accent-emphasis);
  box-shadow: var(--shadow-sm);
}

.msg-send:hover {
  background: var(--accent-button-hover);
  border-color: var(--accent-button-hover);
}

.msg-copy,
.msg-webmail {
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
}

.msg-copy:hover,
.msg-webmail:hover {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-soft);
}

.msg-copy.copied {
  color: var(--accent-fg);
  background: var(--accent-subtle);
  border-color: var(--accent-muted);
}

.message-notice {
  grid-column: 1 / -1;
  margin: -2px 0 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--muted);
}

.message-notice.error {
  color: var(--danger-fg);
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

  .message-card {
    grid-template-columns: 1fr;
    gap: 18px;
  }
}

@media (max-width: 560px) {
  .contact-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
    padding-bottom: 22px;
  }

  .head-actions {
    justify-content: flex-start;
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

  .message-form {
    grid-template-columns: 1fr;
  }
}
</style>
