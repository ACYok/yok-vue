<script setup>
import { profile } from '../data/profile.js'
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer-inner">
      <div class="footer-top">
        <div class="footer-brand">
          <span class="footer-name">YOK</span>
          <p class="footer-tagline">全栈开发 · AI 应用方向</p>
        </div>
        <nav class="footer-links" aria-label="页脚导航">
          <a :href="profile.github" target="_blank" rel="noopener noreferrer" aria-label="GitHub（在新标签页打开）">GitHub</a>
          <a :href="profile.csdn" target="_blank" rel="noopener noreferrer" aria-label="CSDN（在新标签页打开）">CSDN</a>
          <a href="/about">关于本站</a>
        </nav>
      </div>
      <div class="footer-bottom">
        <span>© 2026 YOK</span>
        <span>用 Vue3 搭建</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--bg);
  border-top: 1px solid var(--border);
}

.site-footer-inner {
  max-width: var(--content);
  margin: 0 auto;
  padding: 26px 32px 20px;
}

.footer-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
}

.footer-name {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.footer-tagline {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.footer-links {
  display: flex;
  gap: 20px;
  font-size: 12.5px;
  color: var(--muted);
}

.footer-links a:hover {
  color: var(--accent);
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
  font-size: 11.5px;
  color: var(--muted);
}

@media (max-width: 820px) {
  .site-footer-inner {
    padding: 22px 20px 16px;
  }

  .footer-top {
    flex-direction: column;
    gap: 14px;
  }

  .footer-bottom {
    flex-wrap: wrap;
  }
}
</style>
