<script setup>
import { ref } from 'vue'

defineProps({
  profile: { type: Object, required: true },
})

const imgFailed = ref(false)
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
      <li>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M7.775 3.275a.75.75 0 0 0 1.06 1.06l1.25-1.25a2 2 0 1 1 2.83 2.83l-2.5 2.5a2 2 0 0 1-2.83 0 .75.75 0 0 0-1.06 1.06 3.5 3.5 0 0 0 4.95 0l2.5-2.5a3.5 3.5 0 0 0-4.95-4.95l-1.25 1.25Zm-4.69 9.64a2 2 0 0 1 0-2.83l2.5-2.5a2 2 0 0 1 2.83 0 .75.75 0 0 0 1.06-1.06 3.5 3.5 0 0 0-4.95 0l-2.5 2.5a3.5 3.5 0 0 0 4.95 4.95l1.25-1.25a.75.75 0 0 0-1.06-1.06l-1.25 1.25a2 2 0 0 1-2.83 0Z" />
        </svg>
        <a :href="profile.website" target="_blank" rel="noopener noreferrer" :aria-label="`${profile.website}（在新标签页打开）`">{{ profile.website }}</a>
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
  width: 108px;
  height: 108px;
  border-radius: 50%;
  background: #f3f4f6;
  border: 1px solid var(--border);
  color: var(--muted);
  font-size: 26px;
  font-weight: 600;
  letter-spacing: 0.04em;
  object-fit: cover;
}

.profile-name {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
}

.profile-handle {
  margin: 3px 0 12px;
  font-size: 12px;
  color: var(--muted);
}

.profile-bio {
  margin: 0 0 14px;
  padding-bottom: 14px;
  font-size: 13.5px;
  line-height: 1.75;
  color: #374151;
  border-bottom: 1px solid var(--border);
}

.profile-meta {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin: 0 0 16px;
  padding: 0;
  list-style: none;
  font-size: 12.5px;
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
  padding: 7px 16px;
  text-align: center;
  font-size: 12.5px;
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
    width: 84px;
    height: 84px;
    font-size: 20px;
  }
}
</style>
