<script setup>
import { profile } from '../data/profile.js'
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer-inner">
      <span>© 2026 YOK</span>
      <span class="links">
        <a :href="profile.github" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a :href="profile.csdn" target="_blank" rel="noopener noreferrer">CSDN</a>
        <a href="/about">关于本站</a>
      </span>
      <span class="right">用 Vue3 搭建</span>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1px solid var(--border);
}

.site-footer-inner {
  display: flex;
  align-items: center;
  gap: 16px;
  max-width: var(--content);
  margin: 0 auto;
  padding: 16px 24px;
  font-size: 11px;
  color: var(--decorative);
}

.links {
  display: flex;
  gap: 14px;
}

.links a {
  color: var(--muted);
}

.links a:hover {
  color: var(--accent);
}

.right {
  margin-left: auto;
}

@media (max-width: 820px) {
  .site-footer-inner {
    flex-wrap: wrap;
    padding: 14px 16px;
  }

  .right {
    margin-left: 0;
  }
}
</style>
