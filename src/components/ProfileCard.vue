<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  profile: { type: Object, required: true },
})

const imgFailed = ref(false)
const displayWebsite = computed(() => (props.profile.website || '').replace(/^https?:\/\//, ''))
const websiteHref = computed(() => {
  const website = (props.profile.website || '').trim()
  return /^https?:\/\//i.test(website) ? website : `https://${website}`
})

function accountName(url) {
  return (url || '').replace(/\/+$/, '').split('/').pop() || url
}

const githubName = computed(() => accountName(props.profile.github))
const csdnName = computed(() => accountName(props.profile.csdn))
const phoneDisplay = computed(() => {
  const phone = props.profile.phone || ''
  return /^\d{11}$/.test(phone)
    ? `${phone.slice(0, 3)} ${phone.slice(3, 7)} ${phone.slice(7)}`
    : phone
})
</script>

<template>
  <aside class="profile-card">
    <div class="profile-head">
      <div class="avatar-wrap">
        <img
          v-if="profile.avatar && !imgFailed"
          class="avatar"
          :src="profile.avatar"
          alt=""
          @error="imgFailed = true"
        />
        <span v-else class="avatar">{{ profile.initials }}</span>
      </div>
      <div class="identity">
        <h1 class="profile-name">{{ profile.name }}</h1>
        <p class="profile-handle">@{{ profile.handle }}</p>
      </div>
    </div>

    <p class="profile-bio">{{ profile.bio }}</p>

    <ul class="profile-meta">
      <li>
        <span class="key">location</span>
        <span class="value">{{ profile.location }}</span>
      </li>
      <li v-if="profile.github">
        <span class="key">github</span>
        <a
          class="value"
          :href="profile.github"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub（在新标签页打开）"
        >{{ githubName }}</a>
      </li>
      <li v-if="profile.website">
        <span class="key">website</span>
        <a
          class="value"
          :href="websiteHref"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`${websiteHref}（在新标签页打开）`"
        >{{ displayWebsite }}</a>
      </li>
      <li>
        <span class="key">email</span>
        <a class="value" :href="`mailto:${profile.email}`">{{ profile.email }}</a>
      </li>
      <li v-if="profile.phone">
        <span class="key">phone</span>
        <a class="value" :href="`tel:${profile.phone}`">{{ phoneDisplay }}</a>
      </li>
      <li>
        <span class="key">csdn</span>
        <a
          class="value"
          :href="profile.csdn"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="CSDN 主页（在新标签页打开）"
        >{{ csdnName }}</a>
      </li>
    </ul>

    <RouterLink class="profile-contact" to="/contact">联系我</RouterLink>
  </aside>
</template>

<style scoped>
.profile-card {
  min-width: 0;
}

.profile-head {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 18px;
}

.avatar-wrap {
  flex: none;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  border-radius: 10px;
  background: linear-gradient(160deg, var(--accent-subtle) 0%, var(--tint-strong) 100%);
  border: 1px solid var(--accent-muted);
  color: var(--accent-fg);
  font-size: 28px;
  font-weight: 600;
  letter-spacing: 0.04em;
  object-fit: cover;
}

.identity {
  min-width: 0;
}

.profile-name {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.25;
}

.profile-handle {
  margin: 4px 0 0;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--accent-fg);
}

.profile-bio {
  margin: 0 0 18px;
  padding-bottom: 18px;
  font-size: 14.5px;
  line-height: 1.8;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border);
}

.profile-meta {
  display: grid;
  gap: 8px;
  margin: 0 0 20px;
  padding: 0;
  list-style: none;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.profile-meta li {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  gap: 10px;
  align-items: baseline;
  min-width: 0;
}

.profile-meta .key {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}

.profile-meta .value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-meta a.value:hover {
  color: var(--accent-fg);
}

.profile-contact {
  display: block;
  width: 100%;
  padding: 9px 16px;
  text-align: center;
  font-size: 13.5px;
  font-weight: 500;
  color: #ffffff;
  background: var(--accent-emphasis);
  border: 1px solid var(--accent-emphasis);
  border-radius: var(--radius-button);
  box-shadow: var(--shadow-sm);
  transition: background 0.14s, border-color 0.14s;
}

.profile-contact:hover {
  background: var(--accent-button-hover);
  border-color: var(--accent-button-hover);
}

@media (max-width: 1100px) {
  .profile-head {
    gap: 14px;
  }

  .avatar {
    width: 88px;
    height: 88px;
    font-size: 26px;
  }
}

@media (max-width: 900px) {
  .profile-bio {
    max-width: 640px;
  }

  .profile-contact {
    display: inline-block;
    width: auto;
    min-width: 168px;
  }
}

@media (max-width: 820px) {
  .avatar {
    width: 80px;
    height: 80px;
    font-size: 24px;
  }
}
</style>
