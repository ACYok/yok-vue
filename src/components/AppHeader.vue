<script setup>
import { profile } from '../data/profile.js'

const nav = [
  { label: '首页', to: '/' },
  { label: '关于', to: '/about' },
  { label: '博客', href: profile.csdn, external: true },
  { label: '作品', to: '/works' },
  { label: '联系', to: '/contact' },
  { label: '站点', to: '/sites' },
  { label: '喜好', to: '/interests' },
  { label: '碎碎念', to: '/moments' },
  { label: '动态', to: '/updates' },
]
</script>

<template>
  <header class="site-header">
    <div class="site-header-inner">
      <nav class="site-nav" aria-label="主导航">
        <template v-for="item in nav" :key="item.label">
          <a
            v-if="item.external"
            :href="item.href"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`${item.label}（在新标签页打开）`"
          >
            {{ item.label }}<span class="ext" aria-hidden="true">↗</span>
          </a>
          <RouterLink v-else :to="item.to">{{ item.label }}</RouterLink>
        </template>
      </nav>
      <a class="gh-download" :href="profile.resumeUrl" download>
        <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M2.75 14A1.75 1.75 0 0 1 1 12.25v-2.5a.75.75 0 0 1 1.5 0v2.5c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25v-2.5a.75.75 0 0 1 1.5 0v2.5A1.75 1.75 0 0 1 13.25 14ZM7.25 7.689V2a.75.75 0 0 1 1.5 0v5.689l1.97-1.969a.749.749 0 1 1 1.06 1.06l-3.25 3.25a.749.749 0 0 1-1.06 0L4.22 6.78a.749.749 0 1 1 1.06-1.06l1.97 1.969Z" />
        </svg>
        简介下载
      </a>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--header-bg);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
}

.site-header-inner {
  display: flex;
  align-items: center;
  gap: 32px;
  width: 100%;
  max-width: var(--content);
  margin: 0 auto;
  padding: 0 40px;
  height: var(--header-h);
}

.site-nav {
  display: flex;
  align-items: stretch;
  gap: 4px;
  height: 100%;
}

.site-nav a {
  display: flex;
  align-items: center;
  min-height: 32px;
  padding: 0 16px;
  font-size: 14.5px;
  font-weight: 500;
  color: var(--muted);
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 0.12s, border-color 0.12s;
}

.site-nav a:hover {
  color: var(--accent-fg);
  border-bottom-color: var(--accent-muted);
}

.site-nav a.router-link-active {
  color: var(--accent-fg);
  border-bottom-color: var(--accent-soft);
}

.site-nav .ext {
  font-size: 10px;
  margin-left: 2px;
  opacity: 0.6;
}

.gh-download {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-button);
  padding: 7px 16px;
  transition: background 0.12s, border-color 0.12s;
}

.gh-download:hover {
  background: var(--soft);
  border-color: var(--line-strong);
}

.gh-download svg {
  color: var(--muted);
}

@media (max-width: 1024px) {
  .site-header-inner {
    padding: 0 28px;
  }
}

@media (max-width: 820px) {
  .site-header-inner {
    height: auto;
    flex-wrap: wrap;
    gap: 10px;
    padding: 12px 20px;
  }

  .site-nav {
    height: auto;
    flex-wrap: wrap;
    gap: 2px;
  }

  .site-nav a {
    padding: 6px 8px;
    font-size: 13px;
  }

  .gh-download {
    display: none;
  }
}
</style>
