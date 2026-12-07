<script setup>
import { profile } from '../data/profile.js'
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer-inner">
      <span class="copyright">© 2026 YOK</span>
      <nav class="footer-links" aria-label="页脚导航">
        <a :href="profile.github" target="_blank" rel="noopener noreferrer" aria-label="GitHub（在新标签页打开）">GitHub</a>
        <a :href="profile.csdn" target="_blank" rel="noopener noreferrer" aria-label="CSDN（在新标签页打开）">CSDN</a>
        <a href="/about">关于本站</a>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--bg);
  border-top: 1px solid var(--border);
}

.site-footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: var(--content);
  margin: 0 auto;
  padding: 20px 32px;
  font-size: 12px;
  color: var(--muted);
}

.footer-links {
  display: flex;
  align-items: center;
  gap: 22px;
}

.footer-links a:hover {
  color: var(--accent);
}

@media (max-width: 820px) {
  .site-footer-inner {
    flex-wrap: wrap;
    padding: 16px 20px;
  }

  .footer-links {
    gap: 16px;
  }
}
</style>
