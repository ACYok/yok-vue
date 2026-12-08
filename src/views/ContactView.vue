<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { contact } from '../data/contact.js'
import { profile } from '../data/profile.js'

const copied = ref(false)
let timerId

async function copyEmail() {
  let copiedOk = false
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(profile.email)
      copiedOk = true
    } catch {
      copiedOk = false
    }
  }
  if (!copiedOk) copiedOk = fallbackCopy(profile.email)
  if (!copiedOk) return

  copied.value = true
  clearTimeout(timerId)
  timerId = setTimeout(() => {
    copied.value = false
  }, 2000)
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
    <h1>联系</h1>
    <p class="intro">{{ contact.intro }}</p>

    <div class="email-row">
      <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
      <button class="copy-email" type="button" @click="copyEmail">
        {{ copied ? '已复制' : '复制邮箱' }}
      </button>
    </div>

    <ul class="contact-links">
      <li>
        <span class="label">GitHub</span>
        <a :href="profile.github" target="_blank" rel="noopener noreferrer" :aria-label="`${profile.github}（在新标签页打开）`">{{ profile.github }} ↗</a>
      </li>
      <li>
        <span class="label">CSDN</span>
        <a :href="profile.csdn" target="_blank" rel="noopener noreferrer" :aria-label="`${profile.csdn}（在新标签页打开）`">{{ profile.csdn }} ↗</a>
      </li>
      <li>
        <span class="label">微信</span>
        <span>{{ contact.wechat }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.contact-page {
  max-width: 760px;
}

h1 {
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 700;
}

.intro {
  margin: 0 0 28px;
  font-size: 15px;
  line-height: 1.95;
  color: #374151;
}

.email-row {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 28px;
}

.email-row a {
  font-size: 18px;
  font-weight: 600;
}

.email-row a:hover {
  color: var(--accent);
}

.copy-email {
  padding: 5px 12px;
  min-height: 32px;
  font: inherit;
  font-size: 13px;
  color: var(--muted);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  cursor: pointer;
}

.copy-email:hover {
  border-color: var(--accent-soft);
  color: var(--accent);
}

.contact-links {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.contact-links li {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 16px;
  align-items: baseline;
  font-size: 14px;
  color: #374151;
}

.contact-links .label {
  font-size: 12.5px;
  color: var(--muted);
}

.contact-links a {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.contact-links a:hover {
  color: var(--accent);
}
</style>
