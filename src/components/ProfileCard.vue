<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  profile: { type: Object, required: true },
})

const imgFailed = ref(false)
const displayWebsite = computed(() => (props.profile.website || '').replace(/^https?:\/\//, ''))
</script>

<template>
  <aside class="profile-card">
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

    <h1 class="profile-name">{{ profile.name }}</h1>
    <p class="profile-handle">@{{ profile.handle }}</p>
    <p class="profile-bio">{{ profile.bio }}</p>

    <ul class="profile-meta">
      <li>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0ZM1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0Zm4.75-2.5a1.25 1.25 0 1 1 2.5 0 1.25 1.25 0 0 1-2.5 0ZM5 11.25C5 10.56 5.56 10 6.25 10h3.5c.69 0 1.25.56 1.25 1.25v.5a.75.75 0 0 1-1.5 0v-.25h-3v.25a.75.75 0 0 1-1.5 0v-.5Z" />
        </svg>
        <span>{{ profile.location }}</span>
      </li>
      <li v-if="profile.github">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
        </svg>
        <a :href="profile.github" target="_blank" rel="noopener noreferrer" aria-label="GitHub（在新标签页打开）">GitHub</a>
      </li>
      <li v-if="profile.website">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M7.775 3.275a.75.75 0 0 0 1.06 1.06l1.25-1.25a2 2 0 1 1 2.83 2.83l-2.5 2.5a2 2 0 0 1-2.83 0 .75.75 0 0 0-1.06 1.06 3.5 3.5 0 0 0 4.95 0l2.5-2.5a3.5 3.5 0 0 0-4.95-4.95l-1.25 1.25Zm-4.69 9.64a2 2 0 0 1 0-2.83l2.5-2.5a2 2 0 0 1 2.83 0 .75.75 0 0 0 1.06-1.06 3.5 3.5 0 0 0-4.95 0l-2.5 2.5a3.5 3.5 0 0 0 4.95 4.95l1.25-1.25a.75.75 0 0 0-1.06-1.06l-1.25 1.25a2 2 0 0 1-2.83 0Z" />
        </svg>
        <a :href="profile.website" target="_blank" rel="noopener noreferrer" :aria-label="`${profile.website}（在新标签页打开）`">{{ displayWebsite }}</a>
      </li>
      <li>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M1.75 2h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25v-8.5C0 2.784.784 2 1.75 2ZM1.5 12.251c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V5.809L8.38 9.397a.75.75 0 0 1-.76 0L1.5 5.809v6.442Zm13-8.181v-.32a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25v.32L8 7.88Z" />
        </svg>
        <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
      </li>
      <li>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M3.75 2h8.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 12.25 14h-8.5A1.75 1.75 0 0 1 2 12.25v-8.5C2 2.784 2.784 2 3.75 2ZM3.5 12.25c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-8.5a.25.25 0 0 0-.25-.25h-8.5a.25.25 0 0 0-.25.25v8.5Z" />
          <path d="M6 4.75A.75.75 0 0 1 6.75 4h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 6 4.75ZM6 8a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 6 8Zm-1.25 3.25a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75Zm3.25 0a.75.75 0 0 1 .75-.75h.5a.75.75 0 0 1 0 1.5h-.5a.75.75 0 0 1-.75-.75Z" />
        </svg>
        <a :href="profile.csdn" target="_blank" rel="noopener noreferrer" aria-label="CSDN 主页（在新标签页打开）">CSDN 主页 ↗</a>
      </li>
    </ul>

    <RouterLink class="profile-contact" to="/contact">联系我</RouterLink>
  </aside>
</template>

<style scoped>
.profile-card {
  min-width: 0;
}

.avatar-wrap {
  margin-bottom: 14px;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 128px;
  height: 128px;
  border-radius: 50%;
  background: #f3f4f6;
  border: 1px solid var(--border);
  color: var(--muted);
  font-size: 32px;
  font-weight: 600;
  letter-spacing: 0.04em;
  object-fit: cover;
}

.profile-name {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  line-height: 1.3;
}

.profile-handle {
  margin: 4px 0 14px;
  font-size: 13px;
  color: var(--muted);
}

.profile-bio {
  margin: 0 0 16px;
  padding-bottom: 16px;
  font-size: 14.5px;
  line-height: 1.85;
  color: #374151;
  border-bottom: 1px solid var(--border);
}

.profile-meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0 0 18px;
  padding: 0;
  list-style: none;
  font-size: 13.5px;
  color: #374151;
}

.profile-meta li {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.profile-meta svg {
  flex: none;
  color: var(--decorative);
}

.profile-meta a {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-meta a:hover {
  color: var(--accent);
}

.profile-contact {
  display: block;
  width: 100%;
  padding: 9px 16px;
  text-align: center;
  font-size: 13.5px;
  color: var(--text);
  background: var(--bg);
  border: 1px solid #d1d5db;
  border-radius: var(--radius-button);
  transition: background 0.12s, border-color 0.12s;
}

.profile-contact:hover {
  background: var(--soft);
  border-color: var(--decorative);
}

@media (max-width: 820px) {
  .avatar {
    width: 96px;
    height: 96px;
    font-size: 24px;
  }
}
</style>
