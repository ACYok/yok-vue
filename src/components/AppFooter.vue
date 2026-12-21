<script setup>
import { RouterLink } from 'vue-router'
import { profile } from '../data/profile.js'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer-inner">
      <span class="copyright">© {{ year }} YOK</span>
      <nav class="footer-links" aria-label="页脚导航">
        <a :href="profile.github" target="_blank" rel="noopener noreferrer" aria-label="GitHub（在新标签页打开）">GitHub</a>
        <a :href="profile.csdn" target="_blank" rel="noopener noreferrer" aria-label="CSDN（在新标签页打开）">CSDN</a>
        <RouterLink to="/about">关于本站</RouterLink>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: linear-gradient(180deg, var(--bg) 0%, var(--canvas) 100%);
  border-top: 1px solid var(--border);
}

.site-footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: var(--content);
  margin: 0 auto;
  padding: 24px 40px;
  font-size: 13px;
  color: var(--muted);
}

.footer-links {
  display: flex;
  align-items: center;
  gap: 24px;
}

.footer-links a {
  transition: color 0.12s;
}

.footer-links a:hover {
  color: var(--accent-fg);
}

@media (max-width: 1024px) {
  .site-footer-inner {
    padding: 24px 28px;
  }
}

@media (max-width: 820px) {
  .site-footer-inner {
    flex-wrap: wrap;
    padding: 18px 20px;
  }

  .footer-links {
    gap: 16px;
  }
}
</style>
